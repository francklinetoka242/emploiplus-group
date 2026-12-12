import SEO from "@/components/SEO";
import { BASE_URL } from "@/features/seo";
import { useI18n } from "@/i18n";
import { AdminDashboardView } from "./components/AdminDashboardView";

export function AdminHomePage() {
  const { t } = useI18n();

  return (
    <>
      <SEO
        title={t("admin.page.title")}
        description={t("admin.page.description")}
        canonical={`${BASE_URL}/admin`}
        robots="noindex,nofollow"
      />
      <AdminDashboardView />
    </>
  );
}
