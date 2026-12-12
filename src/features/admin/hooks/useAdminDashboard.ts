import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getAdminBlogCounts } from "@/features/admin/api/adminBlogApi";
import { getAdminCandidateCounts } from "@/features/admin/api/adminCandidatesApi";
import { jobService } from "@/features/jobs/api";

export type AdminDashboardPeriod = "30days" | "90days" | "all";

export interface AdminDashboardSnapshot {
  period: AdminDashboardPeriod;
  updatedAt: string;
  totalJobs: number;
  totalPosts: number;
  publishedJobs: number;
  publishedPosts: number;
  featuredPosts: number;
  newMessages: number;
  totalCandidates: number;
  activeCandidates: number;
  inactiveCandidates: number;
  archivedCandidates: number;
  activity: {
    publishedJobs: number;
    publishedPosts: number;
    featuredPosts: number;
    newMessages: number;
    newCandidates: number;
  };
  recentJobs: Array<{
    id: string;
    title: string;
    company: string;
    publishedAt: string | null;
    createdAt: string;
  }>;
}

function requireCount(count: number | null, label: string): number {
  if (count === null) {
    throw new Error(`Le décompte « ${label} » est indisponible.`);
  }
  return count;
}

function requireData<T>(data: T[] | null, label: string): T[] {
  if (data === null) {
    throw new Error(`Les données « ${label} » sont indisponibles.`);
  }
  return data;
}

function ensureNoQueryError(results: Array<{ error: { message: string } | null }>) {
  const failedResult = results.find((result) => result.error);
  if (failedResult?.error) {
    throw new Error(failedResult.error.message);
  }
}

function visibleJobsFilter(now: string): string {
  return `and(or(publish_at.is.null,publish_at.lte.${now}),or(expires_at.is.null,expires_at.gte.${now}))`;
}

function jobsInPeriodFilter(from: string, now: string): string {
  return `and(or(and(publish_at.gte.${from},publish_at.lte.${now}),and(publish_at.is.null,created_at.gte.${from})),or(expires_at.is.null,expires_at.gte.${now}))`;
}

export async function fetchAdminDashboard(
  period: AdminDashboardPeriod,
): Promise<AdminDashboardSnapshot> {
  const now = new Date().toISOString();
  const from =
    period === "all"
      ? null
      : new Date(Date.now() - (period === "30days" ? 30 : 90) * 24 * 60 * 60 * 1000).toISOString();

  const [
    totalJobs,
    blogCounts,
    candidateCounts,
    publishedJobsResult,
    messagesResult,
    totalMessagesResult,
  ] = await Promise.all([
    jobService.getOffersCount(),
    getAdminBlogCounts(),
    getAdminCandidateCounts(),
    supabase
      .from("job_offers")
      .select("id", { count: "exact", head: true })
      .eq("status", "published")
      .or(visibleJobsFilter(now)),
    supabase
      .from("blog_posts")
      .select("id", { count: "exact", head: true })
      .eq("status", "published")
      .or(`publish_at.is.null,publish_at.lte.${now}`),
    supabase
      .from("blog_posts")
      .select("id", { count: "exact", head: true })
      .eq("status", "published")
      .eq("is_featured", true)
      .or(`publish_at.is.null,publish_at.lte.${now}`),
    supabase
      .from("contacts_messages")
      .select("id", { count: "exact", head: true })
      .eq("status", "new"),
    supabase.from("contacts_messages").select("id", { count: "exact", head: true }),
  ]);
  ensureNoQueryError([publishedJobsResult, messagesResult, totalMessagesResult]);

  const publishedJobs = requireCount(publishedJobsResult.count, "offres publiées");
  const publishedPosts = blogCounts.published;
  const publishedFeaturedPosts = blogCounts.publishedFeatured;
  const featuredPosts = blogCounts.featured;
  const newMessages = requireCount(messagesResult.count, "messages non traités");
  const totalMessages = requireCount(totalMessagesResult.count, "messages reçus");
  const totalCandidates = candidateCounts.total;
  const activeCandidates = candidateCounts.active;
  const inactiveCandidates = candidateCounts.inactive;
  const archivedCandidates = candidateCounts.archived;

  let activity: AdminDashboardSnapshot["activity"] = {
    publishedJobs,
    publishedPosts,
    featuredPosts: publishedFeaturedPosts,
    newMessages: totalMessages,
    newCandidates: totalCandidates,
  };

  let recentJobsQuery = supabase
    .from("job_offers")
    .select("id, title, company, publish_at, created_at")
    .eq("status", "published")
    .or(visibleJobsFilter(now))
    .order("publish_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(4);

  if (from) {
    const jobsActivityQuery = supabase
      .from("job_offers")
      .select("id", { count: "exact", head: true })
      .eq("status", "published")
      .or(jobsInPeriodFilter(from, now));
    const postsActivityQuery = supabase
      .from("blog_posts")
      .select("id", { count: "exact", head: true })
      .eq("status", "published")
      .or(
        `and(publish_at.gte.${from},publish_at.lte.${now}),and(publish_at.is.null,created_at.gte.${from})`,
      );
    const featuredActivityQuery = supabase
      .from("blog_posts")
      .select("id", { count: "exact", head: true })
      .eq("status", "published")
      .eq("is_featured", true)
      .or(
        `and(publish_at.gte.${from},publish_at.lte.${now}),and(publish_at.is.null,created_at.gte.${from})`,
      );
    const messagesActivityQuery = supabase
      .from("contacts_messages")
      .select("id", { count: "exact", head: true })
      .gte("created_at", from);
    const candidatesActivityQuery = supabase
      .from("candidates")
      .select("id", { count: "exact", head: true })
      .gte("created_at", from);

    recentJobsQuery = recentJobsQuery.or(jobsInPeriodFilter(from, now));

    const [
      jobsActivityResult,
      postsActivityResult,
      featuredActivityResult,
      messagesActivityResult,
      candidatesActivityResult,
      recentJobsResult,
    ] = await Promise.all([
      jobsActivityQuery,
      postsActivityQuery,
      featuredActivityQuery,
      messagesActivityQuery,
      candidatesActivityQuery,
      recentJobsQuery,
    ]);
    ensureNoQueryError([
      jobsActivityResult,
      postsActivityResult,
      featuredActivityResult,
      messagesActivityResult,
      candidatesActivityResult,
      recentJobsResult,
    ]);

    activity = {
      publishedJobs: requireCount(jobsActivityResult.count, "offres publiées sur la période"),
      publishedPosts: requireCount(postsActivityResult.count, "articles publiés sur la période"),
      featuredPosts: requireCount(featuredActivityResult.count, "articles à la une sur la période"),
      newMessages: requireCount(messagesActivityResult.count, "messages sur la période"),
      newCandidates: requireCount(candidatesActivityResult.count, "candidats sur la période"),
    };

    const recentJobs = requireData(recentJobsResult.data, "offres récemment publiées");
    return {
      period,
      updatedAt: new Date().toISOString(),
      totalJobs,
      totalPosts: blogCounts.total,
      publishedJobs,
      publishedPosts,
      featuredPosts,
      newMessages,
      totalCandidates,
      activeCandidates,
      inactiveCandidates,
      archivedCandidates,
      activity,
      recentJobs: recentJobs.map((job) => ({
        id: job.id,
        title: job.title,
        company: job.company,
        publishedAt: job.publish_at,
        createdAt: job.created_at,
      })),
    };
  }

  const recentJobsResult = await recentJobsQuery;
  ensureNoQueryError([recentJobsResult]);
  const recentJobs = requireData(recentJobsResult.data, "offres récemment publiées");

  return {
    period,
    updatedAt: new Date().toISOString(),
    totalJobs,
    totalPosts: blogCounts.total,
    publishedJobs,
    publishedPosts,
    featuredPosts,
    newMessages,
    totalCandidates,
    activeCandidates,
    inactiveCandidates,
    archivedCandidates,
    activity,
    recentJobs: recentJobs.map((job) => ({
      id: job.id,
      title: job.title,
      company: job.company,
      publishedAt: job.publish_at,
      createdAt: job.created_at,
    })),
  };
}

export function useAdminDashboard(period: AdminDashboardPeriod) {
  const [snapshot, setSnapshot] = useState<AdminDashboardSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    void fetchAdminDashboard(period)
      .then((result) => {
        if (active) setSnapshot(result);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setError(
          cause instanceof Error
            ? cause.message
            : "Une erreur inattendue a empêché le chargement du tableau de bord.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [period, refreshKey]);

  const refresh = useCallback(() => setRefreshKey((value) => value + 1), []);

  return {
    snapshot: snapshot?.period === period ? snapshot : null,
    loading,
    error,
    refresh,
  };
}
