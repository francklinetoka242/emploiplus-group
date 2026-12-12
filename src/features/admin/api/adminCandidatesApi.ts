import { supabase } from "@/integrations/supabase/client";

function requireCount(count: number | null, label: string): number {
  if (count === null) {
    throw new Error(`Le décompte « ${label} » est indisponible.`);
  }
  return count;
}

export interface AdminCandidateCounts {
  total: number;
  active: number;
  inactive: number;
  archived: number;
}

export async function getAdminCandidateCounts(): Promise<AdminCandidateCounts> {
  const [totalResult, activeResult, inactiveResult, archivedResult] = await Promise.all([
    supabase.from("candidates").select("id", { count: "exact", head: true }),
    supabase.from("candidates").select("id", { count: "exact", head: true }).eq("status", "active"),
    supabase
      .from("candidates")
      .select("id", { count: "exact", head: true })
      .eq("status", "inactive"),
    supabase
      .from("candidates")
      .select("id", { count: "exact", head: true })
      .eq("status", "archived"),
  ]);

  const failedResult = [totalResult, activeResult, inactiveResult, archivedResult].find(
    (result) => result.error,
  );
  if (failedResult?.error) {
    throw failedResult.error;
  }

  return {
    total: requireCount(totalResult.count, "candidats"),
    active: requireCount(activeResult.count, "candidats actifs"),
    inactive: requireCount(inactiveResult.count, "candidats inactifs"),
    archived: requireCount(archivedResult.count, "candidats archivés"),
  };
}
