import { Skeleton } from "@/components/ui/skeleton";

export type AdminPageSkeletonType =
  | "dashboard"
  | "jobs"
  | "job-form"
  | "blog"
  | "blog-form"
  | "candidates"
  | "analytics"
  | "notifications"
  | "team"
  | "seo"
  | "documents"
  | "faq"
  | "guides";

function SkeletonRows({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="flex items-center gap-4 rounded-xl border border-border/50 bg-card p-4 shadow-sm"
        >
          <Skeleton className="size-11 shrink-0 rounded-xl" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-3 w-1/3" />
          </div>
          <Skeleton className="h-8 w-20 shrink-0 rounded-lg" />
        </div>
      ))}
    </div>
  );
}

function AdminPageContentSkeleton({ page }: { page: AdminPageSkeletonType }) {
  if (page === "dashboard") {
    return (
      <div className="space-y-7">
        <div className="flex flex-col justify-between gap-4 border-b border-border/60 pb-6 sm:flex-row sm:items-end">
          <div className="space-y-3">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-8 w-56" />
            <Skeleton className="h-4 w-80 max-w-full" />
          </div>
          <div className="flex gap-3">
            <Skeleton className="h-11 w-52 rounded-xl" />
            <Skeleton className="h-11 w-32 rounded-xl" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="rounded-2xl border border-border/50 bg-card p-6 shadow-sm">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="mt-6 h-9 w-20" />
              <Skeleton className="mt-3 h-3 w-28" />
            </div>
          ))}
        </div>
        <div className="rounded-2xl border border-border/50 bg-card p-6 shadow-sm">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="mt-6 h-64 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (page === "job-form" || page === "blog-form") {
    return (
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="space-y-3">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="space-y-5 rounded-2xl border border-border/50 bg-card p-6 shadow-sm">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton
                  className={index === 3 ? "h-32 w-full rounded-xl" : "h-11 w-full rounded-xl"}
                />
              </div>
            ))}
          </div>
          <div className="space-y-4 rounded-2xl border border-border/50 bg-card p-5 shadow-sm">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-11 w-full rounded-xl" />
            <Skeleton className="h-11 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (page === "analytics") {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-3">
            <Skeleton className="h-8 w-60" />
            <Skeleton className="h-4 w-80 max-w-full" />
          </div>
          <Skeleton className="h-10 w-48 rounded-xl" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="rounded-2xl border border-border/50 bg-card p-5 shadow-sm">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="mt-5 h-8 w-20" />
            </div>
          ))}
        </div>
        <div className="grid gap-5 xl:grid-cols-2">
          {Array.from({ length: 2 }, (_, index) => (
            <div key={index} className="rounded-2xl border border-border/50 bg-card p-5 shadow-sm">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="mt-5 h-64 w-full rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (page === "seo" || page === "documents") {
    return (
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="space-y-3">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="space-y-4 rounded-2xl border border-border/50 bg-card p-6 shadow-sm"
          >
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-11 w-full rounded-xl" />
            {index === 1 && <Skeleton className="h-32 w-full rounded-xl" />}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-3">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        {page !== "candidates" && <Skeleton className="h-10 w-36 rounded-xl" />}
      </div>
      {page === "candidates" && (
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-8 w-24 rounded-full" />
          ))}
        </div>
      )}
      {(page === "jobs" || page === "blog" || page === "candidates" || page === "guides") && (
        <div className="flex flex-wrap gap-3 rounded-xl border border-border/50 bg-card p-4">
          <Skeleton className="h-10 min-w-48 flex-1 rounded-lg" />
          <Skeleton className="h-10 w-36 rounded-lg" />
          <Skeleton className="h-10 w-32 rounded-lg" />
        </div>
      )}
      {page === "faq" ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="rounded-xl border border-border/50 bg-card p-5 shadow-sm">
              <Skeleton className="h-5 w-3/5" />
              <Skeleton className="mt-4 h-3 w-full" />
            </div>
          ))}
        </div>
      ) : (
        <SkeletonRows count={page === "notifications" ? 5 : 6} />
      )}
    </div>
  );
}

export function AdminPageSkeleton({ page }: { page: AdminPageSkeletonType }) {
  return (
    <div
      className="min-h-full animate-pulse"
      aria-busy="true"
      aria-label="Chargement de la page admin"
    >
      <AdminPageContentSkeleton page={page} />
    </div>
  );
}

export function AdminShellSkeleton() {
  return (
    <div className="admin-account-shell flex h-dvh min-h-0 flex-col overflow-hidden bg-background text-foreground">
      <header className="relative z-40 flex h-14 shrink-0 items-center justify-between border-b border-border bg-card px-4 lg:hidden">
        <Skeleton className="size-9 rounded-lg" />
        <Skeleton className="h-4 w-32" />
        <Skeleton className="size-9 rounded-lg" />
      </header>
      <div className="relative flex min-h-0 flex-1">
        <aside className="hidden h-full w-60 shrink-0 flex-col border-r border-border/70 bg-card p-3 lg:flex">
          <div className="flex h-12 items-center gap-3 border-b border-border/70 px-2 pb-3">
            <Skeleton className="size-9 shrink-0 rounded-lg" />
            <div className="space-y-1.5">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-2.5 w-12" />
            </div>
          </div>
          <div className="flex-1 space-y-2 py-4">
            {Array.from({ length: 13 }, (_, index) => (
              <Skeleton key={index} className="h-10 w-full rounded-xl" />
            ))}
          </div>
          <Skeleton className="mb-2 h-10 w-full rounded-xl" />
          <Skeleton className="h-8 w-full border-t border-border/70 pt-3" />
        </aside>
        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto bg-slate-100 px-2 py-2 dark:bg-slate-900">
          <div className="min-h-full rounded-xl bg-background px-3 py-4 sm:px-5 sm:py-6">
            <AdminPageSkeleton page="dashboard" />
          </div>
        </main>
      </div>
    </div>
  );
}
