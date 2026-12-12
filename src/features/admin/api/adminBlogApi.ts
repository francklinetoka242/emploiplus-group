import { supabase } from "@/integrations/supabase/client";

function requireCount(count: number | null, label: string): number {
  if (count === null) {
    throw new Error(`Le décompte « ${label} » est indisponible.`);
  }
  return count;
}

export interface AdminBlogCounts {
  total: number;
  published: number;
  featured: number;
  publishedFeatured: number;
}

export async function getAdminBlogCounts(): Promise<AdminBlogCounts> {
  const [totalResult, publishedResult, featuredResult, publishedFeaturedResult] = await Promise.all(
    [
      supabase.from("blog_posts").select("id", { count: "exact", head: true }),
      supabase
        .from("blog_posts")
        .select("id", { count: "exact", head: true })
        .eq("status", "published"),
      supabase
        .from("blog_posts")
        .select("id", { count: "exact", head: true })
        .eq("is_featured", true),
      supabase
        .from("blog_posts")
        .select("id", { count: "exact", head: true })
        .eq("status", "published")
        .eq("is_featured", true),
    ],
  );

  const failedResult = [totalResult, publishedResult, featuredResult, publishedFeaturedResult].find(
    (result) => result.error,
  );
  if (failedResult?.error) {
    throw failedResult.error;
  }

  return {
    total: requireCount(totalResult.count, "articles"),
    published: requireCount(publishedResult.count, "articles publiés"),
    featured: requireCount(featuredResult.count, "articles à la une"),
    publishedFeatured: requireCount(publishedFeaturedResult.count, "articles publiés à la une"),
  };
}
