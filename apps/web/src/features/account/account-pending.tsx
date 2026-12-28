import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Container } from "@/features/hotel-site/components/container";
import { useSiteCopy } from "@/features/hotel-site/site-context-hooks";
import { pageSpacing } from "@/lib/surfaces";
import { cn } from "@/lib/utils";

/** Two columns on wide screens: who is signed in beside the open section. */
export const accountLayout = "grid grid-cols-1 items-start gap-6 lg:grid-cols-[18rem_1fr] lg:gap-8";

/** The account's own shape, shown while its data loads. */
export function AccountPending() {
  const { t } = useSiteCopy("account");
  return (
    <Container className={cn(pageSpacing, accountLayout)} aria-busy="true">
      <p role="status" className="sr-only">
        {t("loading")}
      </p>
      <Card className="grid gap-5 p-4 lg:p-5" aria-hidden="true">
        <div className="flex items-center gap-3">
          <Skeleton className="size-14 rounded-full lg:size-16" />
          <div className="grid flex-1 gap-2">
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-4" />
          </div>
        </div>
        <Skeleton className="h-14 rounded-xl lg:h-48" />
      </Card>
      <div className="grid gap-6" aria-hidden="true">
        <Skeleton className="h-80 rounded-2xl" />
        <Skeleton className="h-28 rounded-2xl" />
      </div>
    </Container>
  );
}
