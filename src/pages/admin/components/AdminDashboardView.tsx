import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowClockwiseIcon,
  ArrowRightIcon,
  BriefcaseIcon,
  CalendarBlankIcon,
  EnvelopeSimpleIcon,
  NewspaperClippingIcon,
  StarIcon,
  UsersThreeIcon,
  type Icon as PhosphorIcon,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useAdminDashboard,
  type AdminDashboardPeriod,
  type AdminDashboardSnapshot,
} from "@/features/admin/hooks/useAdminDashboard";
import { useI18n } from "@/i18n";
import { AdminDashboardCharts } from "./AdminDashboardCharts";

const cardMotion = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

function DashboardSkeleton() {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {Array.from({ length: 5 }, (_, index) => (
          <Card key={index} className="dashboard-surface dashboard-elevated rounded-2xl p-5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="mt-6 h-9 w-20" />
            <Skeleton className="mt-4 h-3 w-36" />
          </Card>
        ))}
      </div>
      <Card className="dashboard-surface dashboard-soft rounded-2xl p-5">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="mt-6 h-64 w-full" />
      </Card>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="dashboard-surface dashboard-soft rounded-2xl p-5">
          <Skeleton className="h-5 w-44" />
          <Skeleton className="mt-6 h-36 w-full" />
        </Card>
        <Card className="dashboard-surface dashboard-soft rounded-2xl p-5">
          <Skeleton className="h-5 w-44" />
          <Skeleton className="mt-6 h-36 w-full" />
        </Card>
      </div>
    </>
  );
}

function MetricCard({
  href,
  icon: Icon,
  label,
  value,
  detail,
  index,
}: {
  href: string | null;
  icon: PhosphorIcon;
  label: string;
  value: number;
  detail: string;
  index: number;
}) {
  const { locale } = useI18n();
  const numberLocale = locale === "en" ? "en-US" : "fr-FR";
  const card = (
    <Card className="dashboard-surface dashboard-elevated h-full rounded-2xl border-border/50 p-5 transition-[transform,box-shadow,border-color] duration-200 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <Icon className="size-5 shrink-0 text-primary/75" aria-hidden="true" />
      </div>
      <p className="mt-6 text-3xl font-semibold tracking-tight text-foreground">
        {value.toLocaleString(numberLocale)}
      </p>
      <p className="mt-2 text-sm text-muted-foreground">{detail}</p>
    </Card>
  );

  return (
    <motion.div
      variants={cardMotion}
      initial="hidden"
      animate="visible"
      transition={{ duration: 0.24, delay: index * 0.045, ease: "easeOut" }}
      whileHover={{ y: -2 }}
    >
      {href ? (
        <Link
          to={href}
          className="group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&:hover_.dashboard-elevated]:border-primary/25"
        >
          {card}
        </Link>
      ) : (
        card
      )}
    </motion.div>
  );
}

function CandidateDistribution({ snapshot }: { snapshot: AdminDashboardSnapshot }) {
  const { locale, t } = useI18n();
  const numberLocale = locale === "en" ? "en-US" : "fr-FR";
  const statuses = [
    {
      key: "active",
      label: t("admin.dashboard.candidates.active"),
      value: snapshot.activeCandidates,
    },
    {
      key: "inactive",
      label: t("admin.dashboard.candidates.inactive"),
      value: snapshot.inactiveCandidates,
    },
    {
      key: "archived",
      label: t("admin.dashboard.candidates.archived"),
      value: snapshot.archivedCandidates,
    },
  ];
  const denominator = Math.max(snapshot.totalCandidates, 1);

  return (
    <Card className="dashboard-surface dashboard-soft rounded-2xl border-border/50 p-5 sm:p-6">
      <div className="flex min-w-0 items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            {t("admin.dashboard.candidates.title")}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("admin.dashboard.candidates.caption")}
          </p>
        </div>
        <UsersThreeIcon className="size-5 text-primary/75" aria-hidden="true" />
      </div>
      <div className="mt-6 space-y-4">
        {statuses.map((status) => (
          <div key={status.key} className="space-y-2">
            <div className="flex justify-between gap-3 text-sm">
              <span className="text-muted-foreground">{status.label}</span>
              <span className="font-medium tabular-nums text-foreground">
                {status.value.toLocaleString(numberLocale)}
              </span>
            </div>
            <div
              className="h-1.5 overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-label={status.label}
              aria-valuenow={status.value}
              aria-valuemin={0}
              aria-valuemax={denominator}
            >
              <div
                className="h-full rounded-full bg-primary/75 transition-[width] duration-300"
                style={{ width: `${Math.min(100, (status.value / denominator) * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
      <Link
        to="/admin/candidates"
        className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
      >
        {t("admin.dashboard.candidates.view")}
        <ArrowRightIcon className="size-4" aria-hidden="true" />
      </Link>
    </Card>
  );
}

function RecentJobs({ snapshot }: { snapshot: AdminDashboardSnapshot }) {
  const { locale, t } = useI18n();
  const dateLocale = locale === "en" ? "en-US" : locale === "ln" ? "fr-FR" : "fr-FR";

  return (
    <Card className="dashboard-surface dashboard-soft rounded-2xl border-border/50 p-5 sm:p-6">
      <div className="flex min-w-0 items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            {t("admin.dashboard.recent.title")}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("admin.dashboard.recent.description")}
          </p>
        </div>
        <BriefcaseIcon className="size-5 text-primary/75" aria-hidden="true" />
      </div>
      {snapshot.recentJobs.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
          {t("admin.dashboard.recent.empty")}
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-border/70">
          {snapshot.recentJobs.map((job) => (
            <li key={job.id} className="py-3 first:pt-1 last:pb-1">
              <Link
                to="/admin/jobs"
                className="flex items-start justify-between gap-4 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-foreground">
                    {job.title}
                  </span>
                  <span className="mt-1 block truncate text-xs text-muted-foreground">
                    {job.company}
                  </span>
                </span>
                <time
                  className="shrink-0 pt-0.5 text-xs tabular-nums text-muted-foreground"
                  dateTime={job.publishedAt ?? job.createdAt}
                >
                  {new Intl.DateTimeFormat(dateLocale, {
                    day: "numeric",
                    month: "short",
                  }).format(new Date(job.publishedAt ?? job.createdAt))}
                </time>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Link
        to="/admin/jobs"
        className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
      >
        {t("admin.dashboard.recent.view")}
        <ArrowRightIcon className="size-4" aria-hidden="true" />
      </Link>
    </Card>
  );
}

export function AdminDashboardView() {
  const { locale, t } = useI18n();
  const [period, setPeriod] = useState<AdminDashboardPeriod>("30days");
  const { snapshot, loading, error, refresh } = useAdminDashboard(period);
  const periodLabel =
    period === "all"
      ? t("admin.dashboard.period.all")
      : period === "90days"
        ? t("admin.dashboard.period.90days")
        : t("admin.dashboard.period.30days");

  const updatedAt = snapshot
    ? new Intl.DateTimeFormat(locale === "en" ? "en-US" : "fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(snapshot.updatedAt))
    : null;

  const metrics = snapshot
    ? [
        {
          href: "/admin/jobs",
          icon: BriefcaseIcon,
          label: t("admin.dashboard.metric.totalJobs"),
          value: snapshot.totalJobs,
          detail: t("admin.dashboard.metric.currentTotal"),
        },
        {
          href: "/admin/blog",
          icon: NewspaperClippingIcon,
          label: t("admin.dashboard.metric.totalPosts"),
          value: snapshot.totalPosts,
          detail: t("admin.dashboard.metric.currentTotal"),
        },
        {
          href: "/admin/blog",
          icon: StarIcon,
          label: t("admin.dashboard.metric.featuredPosts"),
          value: snapshot.featuredPosts,
          detail: t("admin.dashboard.metric.currentTotal"),
        },
        {
          href: null,
          icon: EnvelopeSimpleIcon,
          label: t("admin.dashboard.metric.pendingMessages"),
          value: snapshot.newMessages,
          detail: t("admin.dashboard.metric.pending"),
        },
        {
          href: "/admin/candidates",
          icon: UsersThreeIcon,
          label: t("admin.dashboard.metric.newCandidates"),
          value: snapshot.totalCandidates,
          detail: t("admin.dashboard.metric.currentTotal"),
        },
      ]
    : [];

  return (
    <div className="admin-dashboard space-y-8 pb-6 sm:space-y-10">
      <header className="flex flex-col gap-6 border-b border-border/70 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            {t("admin.dashboard.overview")}
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {t("admin.dashboard.title")}
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {t("admin.dashboard.description")}
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <CalendarBlankIcon
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <Select
              value={period}
              onValueChange={(value) => {
                if (value === "30days" || value === "90days" || value === "all") {
                  setPeriod(value);
                }
              }}
            >
              <SelectTrigger
                className="w-full min-w-40 rounded-lg border-border/70 bg-card sm:w-44"
                aria-label={t("admin.dashboard.period.label")}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30days">{t("admin.dashboard.period.30days")}</SelectItem>
                <SelectItem value="90days">{t("admin.dashboard.period.90days")}</SelectItem>
                <SelectItem value="all">{t("admin.dashboard.period.all")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button
            variant="outline"
            onClick={refresh}
            disabled={loading}
            className="rounded-lg border-border/70 bg-card px-4"
          >
            <ArrowClockwiseIcon className={loading ? "animate-spin" : ""} aria-hidden="true" />
            {loading ? t("admin.dashboard.refreshing") : t("admin.dashboard.refresh")}
          </Button>
          <p className="text-xs tabular-nums text-muted-foreground sm:text-right">
            {updatedAt
              ? `${t("admin.dashboard.updated")} · ${updatedAt}`
              : t("admin.dashboard.updatedPending")}
          </p>
        </div>
      </header>

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          <p className="font-medium">{t("admin.dashboard.error.title")}</p>
          <p className="mt-1">{error}</p>
          {snapshot ? <p className="mt-1 text-xs">{t("admin.dashboard.error.stale")}</p> : null}
        </div>
      ) : null}

      {snapshot ? (
        <motion.section
          aria-label={t("admin.dashboard.metrics.title")}
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
          initial="hidden"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.045 } } }}
        >
          {metrics.map((metric, index) => (
            <MetricCard key={metric.label} {...metric} index={index} />
          ))}
        </motion.section>
      ) : loading ? (
        <DashboardSkeleton />
      ) : (
        <Card className="dashboard-surface dashboard-soft rounded-2xl p-6 text-sm text-muted-foreground">
          {t("admin.dashboard.error.empty")}
        </Card>
      )}

      {snapshot ? (
        <>
          <AdminDashboardCharts
            period={periodLabel}
            publishedJobs={snapshot.activity.publishedJobs}
            publishedPosts={snapshot.activity.publishedPosts}
            featuredPosts={snapshot.activity.featuredPosts}
            newMessages={snapshot.activity.newMessages}
            newCandidates={snapshot.activity.newCandidates}
          />
          <section className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-2">
            <CandidateDistribution snapshot={snapshot} />
            <RecentJobs snapshot={snapshot} />
          </section>
        </>
      ) : null}
    </div>
  );
}
