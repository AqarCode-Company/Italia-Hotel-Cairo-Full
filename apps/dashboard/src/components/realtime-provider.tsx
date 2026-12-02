"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { interpolate } from "@/i18n";
import { useLocale } from "./locale-provider";

interface RealtimeCtx {
  newCount: number;
  clearCount: () => void;
}

const Ctx = createContext<RealtimeCtx>({ newCount: 0, clearCount: () => {} });

/** How long to wait before retrying a failed channel (doubles each attempt, max 30s). */
const BASE_BACKOFF_MS = 2_000;
const MAX_BACKOFF_MS = 30_000;
const POLL_INTERVAL_MS = 30_000;

interface Props {
  children: ReactNode;
  currentUserId: string;
}

export function RealtimeProvider({ children, currentUserId }: Props) {
  const { dict } = useLocale();
  const router = useRouter();
  const [newCount, setNewCount] = useState(0);
  const channelRef = useRef<ReturnType<ReturnType<typeof createClient>["channel"]> | null>(null);
  const retryRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const backoffRef = useRef(BASE_BACKOFF_MS);
  const isMounted = useRef(true);

  const clearCount = useCallback(() => setNewCount(0), []);

  const startPolling = useCallback(() => {
    if (pollRef.current) return;
    pollRef.current = setInterval(() => {
      if (isMounted.current) router.refresh();
    }, POLL_INTERVAL_MS);
  }, [router]);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  const subscribe = useCallback(() => {
    if (!isMounted.current) return;
    const supabase = createClient();

    const channel = supabase
      .channel("inquiries-changes")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "inquiries" },
        (payload) => {
          if (!isMounted.current) return;
          const ref = (payload.new as { reference_code?: string }).reference_code ?? "";
          // Only toast if we can tell it wasn't this user's own action
          // (INSERT from manual form sets created_by; check it)
          const createdBy = (payload.new as { created_by?: string }).created_by ?? null;
          if (!createdBy || createdBy !== currentUserId) {
            toast.info(interpolate(dict.realtime.newInquiry, { ref }), {
              duration: 6_000,
            });
          }
          setNewCount((n) => n + 1);
          router.refresh();
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "inquiries" },
        () => {
          if (!isMounted.current) return;
          router.refresh();
        },
      )
      .subscribe((status) => {
        if (!isMounted.current) return;
        if (status === "SUBSCRIBED") {
          backoffRef.current = BASE_BACKOFF_MS;
          stopPolling();
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          startPolling();
          // Retry with backoff
          if (retryRef.current) clearTimeout(retryRef.current);
          retryRef.current = setTimeout(() => {
            if (!isMounted.current) return;
            supabase.removeChannel(channel);
            backoffRef.current = Math.min(backoffRef.current * 2, MAX_BACKOFF_MS);
            subscribe();
          }, backoffRef.current);
        } else if (status === "CLOSED") {
          startPolling();
        }
      });

    channelRef.current = channel;
  }, [currentUserId, dict.realtime, router, startPolling, stopPolling]);

  useEffect(() => {
    isMounted.current = true;
    subscribe();
    return () => {
      isMounted.current = false;
      if (retryRef.current) clearTimeout(retryRef.current);
      stopPolling();
      if (channelRef.current) {
        const supabase = createClient();
        supabase.removeChannel(channelRef.current);
      }
    };
  }, [subscribe, stopPolling]);

  return <Ctx.Provider value={{ newCount, clearCount }}>{children}</Ctx.Provider>;
}

export function useRealtime() {
  return useContext(Ctx);
}
