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
import { usePathname, useRouter } from "next/navigation";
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
const REFRESH_DEBOUNCE_MS = 1_500;

function isRefreshablePath(pathname: string | null): boolean {
  return pathname === "/overview" || pathname === "/inquiries";
}

interface Props {
  children: ReactNode;
  currentUserId: string;
}

export function RealtimeProvider({ children, currentUserId }: Props) {
  const { dict } = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;

  const [newCount, setNewCount] = useState(0);
  const channelRef = useRef<ReturnType<ReturnType<typeof createClient>["channel"]> | null>(null);
  const retryRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isPollingRef = useRef(false);
  const pendingWhileHiddenRef = useRef(false);
  const backoffRef = useRef(BASE_BACKOFF_MS);
  const isMounted = useRef(true);

  const clearCount = useCallback(() => setNewCount(0), []);

  const scheduleRefresh = useCallback(() => {
    if (!isMounted.current) return;
    if (!isRefreshablePath(pathnameRef.current)) return;
    if (typeof document !== "undefined" && document.visibilityState === "hidden") {
      pendingWhileHiddenRef.current = true;
      return;
    }
    if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
    refreshTimerRef.current = setTimeout(() => {
      refreshTimerRef.current = null;
      if (isMounted.current && isRefreshablePath(pathnameRef.current)) {
        router.refresh();
      }
    }, REFRESH_DEBOUNCE_MS);
  }, [router]);

  const startPolling = useCallback(() => {
    isPollingRef.current = true;
    if (pollRef.current) return;
    pollRef.current = setInterval(() => {
      if (!isMounted.current) return;
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      scheduleRefresh();
    }, POLL_INTERVAL_MS);
  }, [scheduleRefresh]);

  const stopPolling = useCallback(() => {
    isPollingRef.current = false;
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
          const row = payload.new as { reference_code?: string; created_by?: string | null };
          const ref = row.reference_code ?? "";
          const isOwnAction = Boolean(row.created_by && row.created_by === currentUserId);
          if (!isOwnAction) {
            toast.info(interpolate(dict.realtime.newInquiry, { ref }), {
              duration: 6_000,
            });
            setNewCount((n) => n + 1);
            scheduleRefresh();
          }
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "inquiries" },
        (payload) => {
          if (!isMounted.current) return;
          const row = payload.new as { updated_by?: string | null };
          if (row.updated_by && row.updated_by === currentUserId) return;
          scheduleRefresh();
        },
      )
      .subscribe((status) => {
        if (!isMounted.current) return;
        if (status === "SUBSCRIBED") {
          backoffRef.current = BASE_BACKOFF_MS;
          stopPolling();
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          startPolling();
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
  }, [currentUserId, dict.realtime, scheduleRefresh, startPolling, stopPolling]);

  useEffect(() => {
    isMounted.current = true;

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        if (isPollingRef.current || pendingWhileHiddenRef.current) {
          pendingWhileHiddenRef.current = false;
          scheduleRefresh();
        }
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    let idleHandle: number | null = null;
    let fallbackTimer: ReturnType<typeof setTimeout> | null = null;
    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      idleHandle = window.requestIdleCallback(() => subscribe(), { timeout: 1_000 });
    } else {
      fallbackTimer = setTimeout(() => subscribe(), 200);
    }

    return () => {
      isMounted.current = false;
      document.removeEventListener("visibilitychange", handleVisibility);
      if (idleHandle !== null && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleHandle);
      }
      if (fallbackTimer) clearTimeout(fallbackTimer);
      if (retryRef.current) clearTimeout(retryRef.current);
      if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
      stopPolling();
      if (channelRef.current) {
        const supabase = createClient();
        supabase.removeChannel(channelRef.current);
      }
    };
  }, [scheduleRefresh, subscribe, stopPolling]);

  return <Ctx.Provider value={{ newCount, clearCount }}>{children}</Ctx.Provider>;
}

export function useRealtime() {
  return useContext(Ctx);
}
