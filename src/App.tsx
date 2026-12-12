import { Routes, Route, Navigate, Outlet, useLocation } from "react-router-dom";
import { lazy, Suspense, useEffect, useState } from "react";
import { I18nProvider } from "@/i18n";
import { Toaster } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";
import { AuthProvider } from "@/features/authentication/context/AuthContext";
import ErrorBoundary from "@/components/ErrorBoundary";
import { CandidateSidebarProvider } from "@/contexts/CandidateSidebarContext";
import { CandidateLoadingIndicator } from "@/components/candidate/CandidateLoadingIndicator";
import { CandidateAccountPageSkeleton } from "@/components/candidate/CandidateAccountPageSkeleton";
import { PublicLayout } from "@/components/site/PublicLayout";
import { AdminPageSkeleton, AdminShellSkeleton } from "@/components/admin/AdminLoading";
import type { AdminPageSkeletonType } from "@/components/admin/AdminLoading";
import { useAuthContext } from "@/features/authentication/hooks/useAuthContext";
import { ProtectedRoute } from "@/features/authentication/guards";
import { isMobileApp } from "@/lib/isMobileApp";
import { MaeliseProvider } from "@/features/maelise";
import {
  getCandidateOnboardingForUser,
  getOrInitializeCandidateOnboarding,
} from "@/features/candidates/api/candidateOnboardingApi";
import {
  DashboardLayoutSkeleton,
  CandidateAuthFormSkeleton,
  PublicPageSkeleton,
  JobsPageSkeleton,
  JobOfferDetailSkeleton,
  BlogPageSkeleton,
  BlogPostDetailSkeleton,
} from "@/components/ui/skeletons";

// Immediately loaded pages (critical path)
import { HomePage } from "@/pages/public/HomePage";
import { AuthPage } from "@/pages/public/AuthPage";

// Lazy load secondary pages
const AboutPage = lazy(() =>
  import("@/pages/public/AboutPage").then((m) => ({ default: m.AboutPage })),
);
const BlogPage = lazy(() =>
  import("@/pages/public/BlogPage").then((m) => ({ default: m.BlogPage })),
);
const BlogPostDetailPage = lazy(() =>
  import("@/pages/public/BlogPostDetailPage").then((m) => ({ default: m.BlogPostDetailPage })),
);
const ContactPage = lazy(() =>
  import("@/pages/public/ContactPage").then((m) => ({ default: m.ContactPage })),
);
const JobOfferDetailPage = lazy(() =>
  import("@/pages/public/JobOfferDetailPage").then((m) => ({ default: m.JobOfferDetailPage })),
);
const JobsPage = lazy(() =>
  import("@/pages/public/JobsPage").then((m) => ({ default: m.JobsPage })),
);
const ServiceDetailPage = lazy(() =>
  import("@/pages/public/UtilityPages").then((m) => ({ default: m.ServiceDetailPage })),
);
const NotFoundPage = lazy(() =>
  import("@/pages/public/UtilityPages").then((m) => ({ default: m.NotFoundPage })),
);
const ServicesPage = lazy(() =>
  import("@/pages/public/ServicesPage").then((m) => ({ default: m.ServicesPage })),
);
const HubEmploiPage = lazy(() => import("@/pages/public/services/HubEmploiPage"));
const HubCandidatPage = lazy(() => import("@/pages/public/services/HubCandidatPage"));
const SolutionsEntreprisePage = lazy(
  () => import("@/pages/public/services/SolutionsEntreprisePage"),
);
const MiseADispositionPage = lazy(() => import("@/pages/public/services/MiseADispositionPage"));
const RecrutementChasseurDeTetePage = lazy(
  () => import("@/pages/public/services/RecrutementChasseurDeTetePage"),
);
const ConseilFormationPage = lazy(() => import("@/pages/public/services/ConseilFormationPage"));
const PrivacyPolicyPage = lazy(() =>
  import("@/pages/public/PrivacyPolicyPage").then((m) => ({ default: m.PrivacyPolicyPage })),
);
const LegalDocumentsPage = lazy(() =>
  import("@/pages/public/LegalDocumentsPage").then((m) => ({ default: m.LegalDocumentsPage })),
);
const CguPage = lazy(() => import("@/pages/public/CguPage").then((m) => ({ default: m.CguPage })));
const FAQPage = lazy(() => import("@/pages/public/FAQPage").then((m) => ({ default: m.default })));

// Lazy load admin pages (heavy feature area)
const AdminPage = lazy(() =>
  import("@/pages/admin/AdminPage").then((m) => ({ default: m.AdminPage })),
);
const AdminHomePage = lazy(() =>
  import("@/pages/admin/AdminHomePage").then((m) => ({ default: m.AdminHomePage })),
);
const AdminJobsPage = lazy(() =>
  import("@/pages/admin/AdminJobsPage").then((m) => ({ default: m.AdminJobsPage })),
);
const AdminBlogPage = lazy(() =>
  import("@/pages/admin/AdminBlogPage").then((m) => ({ default: m.AdminBlogPage })),
);
const AdminTeamPage = lazy(() =>
  import("@/pages/admin/AdminTeamPage").then((m) => ({ default: m.AdminTeamPage })),
);
const AdminFAQPage = lazy(() =>
  import("@/pages/admin/AdminFAQPage").then((m) => ({ default: m.default })),
);
const AdminJobCreatePage = lazy(() =>
  import("@/pages/admin/AdminJobCreatePage").then((m) => ({ default: m.AdminJobCreatePage })),
);
const AdminBlogCreatePage = lazy(() =>
  import("@/pages/admin/AdminBlogCreatePage").then((m) => ({ default: m.AdminBlogCreatePage })),
);
const AdminSEOPage = lazy(() =>
  import("@/pages/admin/AdminSEOPage").then((m) => ({ default: m.AdminSEOPage })),
);
const AdminPrivacyPolicyPage = lazy(() =>
  import("@/pages/admin/AdminPrivacyPolicyPage").then((m) => ({
    default: m.AdminPrivacyPolicyPage,
  })),
);
const AdminLegalDocumentsPage = lazy(() =>
  import("@/pages/admin/AdminLegalDocumentsPage").then((m) => ({
    default: m.AdminLegalDocumentsPage,
  })),
);
const AdminCguPage = lazy(() =>
  import("@/pages/admin/AdminCguPage").then((m) => ({ default: m.AdminCguPage })),
);
const AdminNotificationsPage = lazy(() =>
  import("@/pages/admin/AdminNotificationsPage").then((m) => ({
    default: m.AdminNotificationsPage,
  })),
);
const AdminCandidatesPage = lazy(() =>
  import("@/pages/admin/AdminCandidatesPage").then((m) => ({ default: m.AdminCandidatesPage })),
);
const AdminLocalGuidesPage = lazy(() =>
  import("@/pages/admin/AdminLocalGuidesPage").then((m) => ({ default: m.AdminLocalGuidesPage })),
);
const AdminAnalyticsOffresPage = lazy(() =>
  import("@/pages/admin/AdminAnalyticsOffresPage").then((m) => ({ default: m.default })),
);

// Lazy load candidate pages
const CandidateLoginPage = lazy(() =>
  import("@/pages/candidate/CandidateLoginPage").then((m) => ({ default: m.CandidateLoginPage })),
);
const CandidateSignupPage = lazy(() =>
  import("@/pages/candidate/CandidateSignupPage").then((m) => ({ default: m.CandidateSignupPage })),
);
const CandidateForgotPasswordPage = lazy(() =>
  import("@/pages/candidate/CandidateForgotPasswordPage").then((m) => ({
    default: m.CandidateForgotPasswordPage,
  })),
);
const CandidateResetPasswordPage = lazy(() =>
  import("@/pages/candidate/CandidateResetPasswordPage").then((m) => ({
    default: m.CandidateResetPasswordPage,
  })),
);
const CandidateConfirmPage = lazy(() =>
  import("@/pages/candidate/CandidateConfirmPage").then((m) => ({
    default: m.CandidateConfirmPage,
  })),
);
const CandidateLayout = lazy(() =>
  import("@/pages/candidate/CandidateLayout").then((m) => ({ default: m.CandidateLayout })),
);
const CandidateDashboardPage = lazy(() =>
  import("@/pages/candidate/CandidateDashboardPage").then((m) => ({
    default: m.CandidateDashboardPage,
  })),
);
const CandidateOnboardingPage = lazy(() =>
  import("@/pages/candidate/CandidateOnboardingPage").then((m) => ({
    default: m.CandidateOnboardingPage,
  })),
);
const CandidateProfilePage = lazy(() =>
  import("@/pages/candidate/CandidateProfilePage").then((m) => ({
    default: m.CandidateProfilePage,
  })),
);
const CandidateCVPage = lazy(() =>
  import("@/pages/candidate/CandidateCVPage").then((m) => ({ default: m.CandidateCVPage })),
);
const CandidateCreateCVPage = lazy(() =>
  import("@/pages/candidate/CandidateCreateCVPage").then((m) => ({
    default: m.CandidateCreateCVPage,
  })),
);
const CandidateCreateCVEditorPage = lazy(() =>
  import("@/pages/candidate/CandidateCreateCVEditorPage").then((m) => ({
    default: m.CandidateCreateCVEditorPage,
  })),
);
const CreationMotivationRedirect = lazy(() =>
  import("@/pages/candidate/CreationMotivationRedirect").then((m) => ({ default: m.default })),
);
const CandidateDocumentsPage = lazy(() =>
  import("@/pages/candidate/CandidateDocumentsPage").then((m) => ({
    default: m.CandidateDocumentsPage,
  })),
);
const CandidateProfileEditPage = lazy(() =>
  import("@/pages/candidate/CandidateProfileEditPage").then((m) => ({ default: m.default })),
);
const CandidateApplicationDetailPage = lazy(() =>
  import("@/pages/candidate/CandidateApplicationDetailPage").then((m) => ({ default: m.default })),
);
const CandidateExperiencePage = lazy(() =>
  import("@/pages/candidate/CandidateExperiencePage").then((m) => ({
    default: m.CandidateExperiencePage,
  })),
);
const CandidateEducationPage = lazy(() =>
  import("@/pages/candidate/CandidateEducationPage").then((m) => ({
    default: m.CandidateEducationPage,
  })),
);
const CandidateSkillsPage = lazy(() =>
  import("@/pages/candidate/CandidateSkillsPage").then((m) => ({ default: m.CandidateSkillsPage })),
);
const CandidateLanguagesPage = lazy(() =>
  import("@/pages/candidate/CandidateLanguagesPage").then((m) => ({
    default: m.CandidateLanguagesPage,
  })),
);
const CandidatePreferencesPage = lazy(() =>
  import("@/pages/candidate/CandidatePreferencesPage").then((m) => ({
    default: m.CandidatePreferencesPage,
  })),
);
const CandidateApplicationsPage = lazy(() =>
  import("@/pages/candidate/CandidateApplicationsPage").then((m) => ({
    default: m.CandidateApplicationsPage,
  })),
);
const CandidateSavedOffersPage = lazy(() =>
  import("@/pages/candidate/CandidateSavedOffersPage").then((m) => ({
    default: m.CandidateSavedOffersPage,
  })),
);
const CandidateNotificationsPage = lazy(() =>
  import("@/pages/candidate/CandidateNotificationsPage").then((m) => ({
    default: m.CandidateNotificationsPage,
  })),
);
const CandidateSettingsPage = lazy(() =>
  import("@/pages/candidate/CandidateSettingsPage").then((m) => ({
    default: m.CandidateSettingsPage,
  })),
);
const CandidateLocalGuidesPage = lazy(() =>
  import("@/pages/candidate/CandidateLocalGuidesPage").then((m) => ({
    default: m.CandidateLocalGuidesPage,
  })),
);
const CandidateSubscriptionPage = lazy(() =>
  import("@/pages/candidate/CandidateSubscriptionPage").then((m) => ({
    default: m.CandidateSubscriptionPage,
  })),
);
const CandidateFreeSubscriptionPage = lazy(() =>
  import("@/pages/candidate/CandidateFreeSubscriptionPage").then((m) => ({
    default: m.CandidateFreeSubscriptionPage,
  })),
);
const CandidatePremiumSubscriptionPage = lazy(() =>
  import("@/pages/candidate/CandidatePremiumSubscriptionPage").then((m) => ({
    default: m.CandidatePremiumSubscriptionPage,
  })),
);
const CandidatePremiumPlusSubscriptionPage = lazy(() =>
  import("@/pages/candidate/CandidatePremiumPlusSubscriptionPage").then((m) => ({
    default: m.CandidatePremiumPlusSubscriptionPage,
  })),
);
const CandidateJobApplyPage = lazy(() =>
  import("@/pages/candidate/CandidateJobApplyPage").then((m) => ({
    default: m.CandidateJobApplyPage,
  })),
);

// Loading fallback component for generic routes that are still resolving
const PageLoadingFallback = () => <div className="min-h-screen bg-background" />;

function withSuspense(element: React.ReactNode, fallback: React.ReactNode) {
  return <Suspense fallback={fallback}>{element}</Suspense>;
}

function withAdminPageSuspense(element: React.ReactNode, page: AdminPageSkeletonType) {
  return withSuspense(element, <AdminPageSkeleton page={page} />);
}

function SharedPublicRouteShell() {
  const { authLoading, isAuthenticated, roles, rolesResolved } = useAuthContext();
  const content = <Outlet />;

  if (authLoading || !rolesResolved) {
    return <PublicLayout>{content}</PublicLayout>;
  }

  const showCandidateShell = isAuthenticated && roles.includes("candidate");

  if (showCandidateShell) {
    return withSuspense(
      <CandidateLayout>{content}</CandidateLayout>,
      <CandidateLoadingIndicator />,
    );
  }

  return <PublicLayout>{content}</PublicLayout>;
}

function CandidateOnboardingGate() {
  const { isAuthenticated, session } = useAuthContext();
  const [state, setState] = useState<"loading" | "onboarding" | "completed" | "error">("loading");

  const hasConfirmedEmail = Boolean(session?.user?.email_confirmed_at);

  useEffect(() => {
    if (!isAuthenticated || !hasConfirmedEmail || !session?.user?.id) return;

    let isMounted = true;
    const resolveOnboarding = async () => {
      try {
        const candidateState = await getCandidateOnboardingForUser(session.user.id);
        if (!candidateState.candidateId) throw new Error("Profil candidat introuvable");

        const onboarding = await getOrInitializeCandidateOnboarding(candidateState.candidateId, {
          current_step: 0,
          completed:
            window.localStorage.getItem("emploiplus_candidate_onboarding_completed") === "true",
        });

        window.localStorage.removeItem("emploiplus_candidate_onboarding_pending");
        window.localStorage.removeItem("emploiplus_candidate_onboarding_completed");
        if (isMounted) setState(onboarding.completed ? "completed" : "onboarding");
      } catch (error) {
        console.error("Candidate onboarding gate resolution failed:", error);
        if (isMounted) setState("error");
      }
    };

    void resolveOnboarding();
    return () => {
      isMounted = false;
    };
  }, [hasConfirmedEmail, isAuthenticated, session?.user?.id]);

  if (!isAuthenticated || !hasConfirmedEmail) {
    return <Navigate to="/candidate/login" replace />;
  }

  if (state === "loading") {
    return <PageLoadingFallback />;
  }

  if (state === "completed") {
    return <Navigate to="/candidate/dashboard" replace />;
  }

  if (state === "error") {
    return <Navigate to="/candidate/login" replace />;
  }

  return <CandidateOnboardingPage />;
}

function AppContent() {
  const location = useLocation();
  const mobileApp = isMobileApp();
  const { session } = useAuthContext();

  // Scroll to top when route changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // CRITICAL: On app startup, verify that any restored candidate session has a confirmed email
  // This prevents Supabase from silently restoring an unconfirmed session from localStorage
  useEffect(() => {
    const validateCandidateSession = async () => {
      if (!session) {
        return;
      }

      if (session.user.email_confirmed_at !== null) {
        return;
      }

      try {
        console.warn(
          "[App] Restored session has unconfirmed email. Skipping automatic signOut/storage clear to preserve tokens.",
        );
      } catch (error) {
        console.error("[App] Error validating session:", error);
      }
    };

    void validateCandidateSession();
  }, [session]);

  if (mobileApp) {
    const pathname = location.pathname;
    const isAllowedMobilePath =
      pathname === "/jobs" ||
      pathname.startsWith("/jobs/") ||
      pathname === "/candidate" ||
      pathname === "/candidate/guides" ||
      pathname.startsWith("/candidate/");

    if (!isAllowedMobilePath) {
      return <Navigate to="/jobs" replace />;
    }
  }

  const routes = (
    <Routes>
      <Route element={<SharedPublicRouteShell />}>
        <Route path="/" element={withSuspense(<HomePage />, <PublicPageSkeleton />)} />
        <Route path="/about" element={withSuspense(<AboutPage />, <PublicPageSkeleton />)} />
        <Route path="/services" element={withSuspense(<ServicesPage />, <PublicPageSkeleton />)} />
        <Route
          path="/services/hub-candidat-intelligent"
          element={withSuspense(<HubCandidatPage />, <PublicPageSkeleton />)}
        />
        <Route
          path="/services/externalisation"
          element={withSuspense(<SolutionsEntreprisePage />, <PublicPageSkeleton />)}
        />
        <Route
          path="/services/solutions-entreprises-bpo"
          element={<Navigate to="/services/externalisation" replace />}
        />
        <Route
          path="/services/mise-disposition-rh"
          element={withSuspense(<MiseADispositionPage />, <PublicPageSkeleton />)}
        />
        <Route
          path="/services/recrutement"
          element={withSuspense(<RecrutementChasseurDeTetePage />, <PublicPageSkeleton />)}
        />
        <Route
          path="/services/conseil-formation"
          element={withSuspense(<ConseilFormationPage />, <PublicPageSkeleton />)}
        />
        <Route
          path="/services/conseil-formation-transformation"
          element={<Navigate to="/services/conseil-formation" replace />}
        />
        <Route
          path="/services/hub-emploi-recrutement"
          element={<Navigate to="/services/recrutement" replace />}
        />
        <Route
          path="/services/:slug"
          element={withSuspense(<ServiceDetailPage />, <PublicPageSkeleton />)}
        />
        <Route
          path="/services/hub-emploi-recrutement/landing"
          element={withSuspense(<HubEmploiPage />, <PublicPageSkeleton />)}
        />
        <Route path="/jobs" element={withSuspense(<JobsPage />, <JobsPageSkeleton />)} />
        <Route
          path="/jobs/:slug"
          element={withSuspense(<JobOfferDetailPage />, <JobOfferDetailSkeleton />)}
        />
        <Route path="/blog" element={withSuspense(<BlogPage />, <BlogPageSkeleton />)} />
        <Route
          path="/blog/:slug"
          element={withSuspense(<BlogPostDetailPage />, <BlogPostDetailSkeleton />)}
        />
        <Route path="/faq" element={withSuspense(<FAQPage />, <PublicPageSkeleton />)} />
        <Route path="/contact" element={withSuspense(<ContactPage />, <PublicPageSkeleton />)} />
        <Route
          path="/politique-de-confidentialite"
          element={withSuspense(<PrivacyPolicyPage />, <PublicPageSkeleton />)}
        />
        <Route
          path="/mentions-legales"
          element={withSuspense(<LegalDocumentsPage />, <PublicPageSkeleton />)}
        />
        <Route path="/cgu" element={withSuspense(<CguPage />, <PublicPageSkeleton />)} />
      </Route>

      <Route path="/auth" element={<AuthPage />} />

      {/* Candidate pages */}
      <Route
        path="/candidate/login"
        element={withSuspense(<CandidateLoginPage />, <CandidateAuthFormSkeleton />)}
      />
      <Route
        path="/candidate/signup"
        element={withSuspense(<CandidateSignupPage />, <CandidateAuthFormSkeleton />)}
      />
      <Route
        path="/candidate/forgot-password"
        element={withSuspense(<CandidateForgotPasswordPage />, <CandidateAuthFormSkeleton />)}
      />
      <Route
        path="/candidate/reset-password"
        element={withSuspense(<CandidateResetPasswordPage />, <CandidateAuthFormSkeleton />)}
      />
      <Route
        path="/candidate/confirm"
        element={withSuspense(<CandidateConfirmPage />, <CandidateAuthFormSkeleton />)}
      />
      <Route
        path="/candidate/onboarding"
        element={withSuspense(
          <CandidateOnboardingGate />,
          <CandidateAccountPageSkeleton page="onboarding" />,
        )}
      />
      <Route
        path="/candidate"
        element={
          <ProtectedRoute
            fallbackPath="/candidate/login"
            requiredPermissions={["dashboard.candidate"]}
            loadingSkeleton={<CandidateLoadingIndicator />}
          >
            {withSuspense(<CandidateLayout />, <CandidateLoadingIndicator />)}
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/candidate/dashboard" replace />} />
        <Route
          path="dashboard"
          element={withSuspense(
            <CandidateDashboardPage />,
            <CandidateAccountPageSkeleton page="dashboard" />,
          )}
        />
        <Route path="public" element={withSuspense(<HomePage />, <PublicPageSkeleton />)} />
        <Route
          path="public/services"
          element={withSuspense(<ServicesPage />, <PublicPageSkeleton />)}
        />
        <Route path="public/jobs" element={withSuspense(<JobsPage />, <JobsPageSkeleton />)} />
        <Route path="public/blog" element={withSuspense(<BlogPage />, <BlogPageSkeleton />)} />
        <Route path="public/about" element={withSuspense(<AboutPage />, <PublicPageSkeleton />)} />
        <Route
          path="public/contact"
          element={withSuspense(<ContactPage />, <PublicPageSkeleton />)}
        />
        <Route
          path="profile"
          element={withSuspense(
            <CandidateProfilePage />,
            <CandidateAccountPageSkeleton page="profile" />,
          )}
        />
        <Route
          path="profile/edit"
          element={withSuspense(
            <CandidateProfileEditPage />,
            <CandidateAccountPageSkeleton page="profile-edit" />,
          )}
        />
        <Route
          path="create-cv"
          element={withSuspense(
            <CandidateCreateCVPage />,
            <CandidateAccountPageSkeleton page="cv-catalog" />,
          )}
        />
        <Route
          path="create-cv/:templateId"
          element={withSuspense(
            <CandidateCreateCVPage />,
            <CandidateAccountPageSkeleton page="cv-catalog" />,
          )}
        />
        <Route
          path="create-cv/:templateId/:modelId"
          element={withSuspense(
            <CandidateCreateCVPage />,
            <CandidateAccountPageSkeleton page="cv-editor" />,
          )}
        />
        <Route
          path="documents"
          element={withSuspense(
            <CandidateDocumentsPage />,
            <CandidateAccountPageSkeleton page="documents" />,
          )}
        />
        <Route
          path="guides"
          element={withSuspense(
            <CandidateLocalGuidesPage />,
            <CandidateAccountPageSkeleton page="guides" />,
          )}
        />
        <Route
          path="subscription"
          element={withSuspense(
            <CandidateSubscriptionPage />,
            <CandidateAccountPageSkeleton page="subscription" />,
          )}
        />
        <Route
          path="subscription/free"
          element={withSuspense(
            <CandidateFreeSubscriptionPage />,
            <CandidateAccountPageSkeleton page="subscription-plan" />,
          )}
        />
        <Route
          path="subscription/premium"
          element={withSuspense(
            <CandidatePremiumSubscriptionPage />,
            <CandidateAccountPageSkeleton page="subscription-plan" />,
          )}
        />
        <Route
          path="subscription/premium-plus"
          element={withSuspense(
            <CandidatePremiumPlusSubscriptionPage />,
            <CandidateAccountPageSkeleton page="subscription-plan" />,
          )}
        />
        {/* Backwards-compatible redirects */}
        <Route path="creation" element={<Navigate to="/candidate/documents" replace />} />
        <Route path="creation-motivation" element={<CreationMotivationRedirect />} />
        <Route
          path="experience"
          element={<Navigate to="/candidate/profile?tab=experience" replace />}
        />
        <Route
          path="education"
          element={<Navigate to="/candidate/profile?tab=education" replace />}
        />
        <Route path="skills" element={<Navigate to="/candidate/profile?tab=skills" replace />} />
        <Route
          path="languages"
          element={<Navigate to="/candidate/profile?tab=languages" replace />}
        />
        <Route
          path="preferences"
          element={<Navigate to="/candidate/profile?tab=preferences" replace />}
        />
        <Route
          path="applications"
          element={withSuspense(
            <CandidateApplicationsPage />,
            <CandidateAccountPageSkeleton page="applications" />,
          )}
        />
        <Route
          path="applications/:id"
          element={withSuspense(
            <CandidateApplicationDetailPage />,
            <CandidateAccountPageSkeleton page="application-detail" />,
          )}
        />
        <Route
          path="saved-jobs"
          element={withSuspense(
            <CandidateSavedOffersPage />,
            <CandidateAccountPageSkeleton page="saved" />,
          )}
        />
        <Route
          path="saved-offers"
          element={withSuspense(
            <CandidateSavedOffersPage />,
            <CandidateAccountPageSkeleton page="saved" />,
          )}
        />
        <Route
          path="notifications"
          element={withSuspense(
            <CandidateNotificationsPage />,
            <CandidateAccountPageSkeleton page="notifications" />,
          )}
        />
        <Route
          path="account"
          element={withSuspense(
            <CandidateSettingsPage />,
            <CandidateAccountPageSkeleton page="settings" />,
          )}
        />
        <Route
          path="settings"
          element={withSuspense(
            <CandidateSettingsPage />,
            <CandidateAccountPageSkeleton page="settings" />,
          )}
        />
        <Route
          path="jobs/:slug/apply"
          element={withSuspense(
            <CandidateJobApplyPage />,
            <CandidateAccountPageSkeleton page="job-apply" />,
          )}
        />
      </Route>

      <Route
        path="/admin"
        element={withSuspense(
          <ProtectedRoute
            fallbackPath="/auth"
            allowedRoles={["super_admin", "admin", "editor"]}
            loadingSkeleton={<AdminShellSkeleton />}
          >
            <AdminPage />
          </ProtectedRoute>,
          <AdminShellSkeleton />,
        )}
      >
        <Route
          index
          element={withAdminPageSuspense(
            <ProtectedRoute
              fallbackPath="/auth"
              allowedRoles={["super_admin", "admin"]}
              requiredPermissions={["dashboard.admin"]}
            >
              <AdminHomePage />
            </ProtectedRoute>,
            "dashboard",
          )}
        />
        <Route
          path="jobs"
          element={withAdminPageSuspense(
            <ProtectedRoute
              fallbackPath="/auth"
              allowedRoles={["super_admin", "admin"]}
              requiredPermissions={["jobs.read"]}
            >
              <AdminJobsPage />
            </ProtectedRoute>,
            "jobs",
          )}
        />
        <Route
          path="jobs/new"
          element={withAdminPageSuspense(
            <ProtectedRoute
              fallbackPath="/auth"
              allowedRoles={["super_admin", "admin"]}
              requiredPermissions={["jobs.create"]}
            >
              <AdminJobCreatePage />
            </ProtectedRoute>,
            "job-form",
          )}
        />
        <Route
          path="blog"
          element={withAdminPageSuspense(
            <ProtectedRoute
              fallbackPath="/auth"
              allowedRoles={["super_admin", "admin", "editor"]}
              requiredPermissions={["blog.read"]}
            >
              <AdminBlogPage />
            </ProtectedRoute>,
            "blog",
          )}
        />
        <Route
          path="blog/new"
          element={withAdminPageSuspense(
            <ProtectedRoute
              fallbackPath="/auth"
              allowedRoles={["super_admin", "admin", "editor"]}
              requiredPermissions={["blog.write"]}
            >
              <AdminBlogCreatePage />
            </ProtectedRoute>,
            "blog-form",
          )}
        />
        <Route
          path="candidates"
          element={withAdminPageSuspense(
            <ProtectedRoute
              fallbackPath="/auth"
              allowedRoles={["super_admin", "admin"]}
              requiredPermissions={["candidate.read"]}
            >
              <AdminCandidatesPage />
            </ProtectedRoute>,
            "candidates",
          )}
        />
        <Route
          path="guides"
          element={withAdminPageSuspense(
            <ProtectedRoute
              fallbackPath="/auth"
              allowedRoles={["super_admin", "admin"]}
              requiredPermissions={["dashboard.admin"]}
            >
              <AdminLocalGuidesPage />
            </ProtectedRoute>,
            "guides",
          )}
        />
        <Route
          path="notifications"
          element={withAdminPageSuspense(
            <ProtectedRoute
              fallbackPath="/auth"
              allowedRoles={["super_admin", "admin"]}
              requiredPermissions={["notifications.manage"]}
            >
              <AdminNotificationsPage />
            </ProtectedRoute>,
            "notifications",
          )}
        />
        <Route
          path="analytics-offres"
          element={withAdminPageSuspense(
            <ProtectedRoute
              fallbackPath="/auth"
              allowedRoles={["super_admin", "admin"]}
              requiredPermissions={["dashboard.admin"]}
            >
              <AdminAnalyticsOffresPage />
            </ProtectedRoute>,
            "analytics",
          )}
        />
        <Route
          path="seo"
          element={withAdminPageSuspense(
            <ProtectedRoute
              fallbackPath="/auth"
              allowedRoles={["super_admin", "admin"]}
              requiredPermissions={["seo.manage"]}
            >
              <AdminSEOPage />
            </ProtectedRoute>,
            "seo",
          )}
        />
        <Route
          path="privacy"
          element={withAdminPageSuspense(
            <ProtectedRoute
              fallbackPath="/auth"
              allowedRoles={["super_admin", "admin"]}
              requiredPermissions={["dashboard.admin"]}
            >
              <AdminPrivacyPolicyPage />
            </ProtectedRoute>,
            "documents",
          )}
        />
        <Route
          path="legal"
          element={withAdminPageSuspense(
            <ProtectedRoute
              fallbackPath="/auth"
              allowedRoles={["super_admin", "admin"]}
              requiredPermissions={["dashboard.admin"]}
            >
              <AdminLegalDocumentsPage />
            </ProtectedRoute>,
            "documents",
          )}
        />
        <Route
          path="cgu"
          element={withAdminPageSuspense(
            <ProtectedRoute
              fallbackPath="/auth"
              allowedRoles={["super_admin", "admin"]}
              requiredPermissions={["dashboard.admin"]}
            >
              <AdminCguPage />
            </ProtectedRoute>,
            "documents",
          )}
        />
        <Route
          path="team"
          element={withAdminPageSuspense(
            <ProtectedRoute
              fallbackPath="/auth"
              allowedRoles={["super_admin"]}
              requiredPermissions={["team.manage"]}
            >
              <AdminTeamPage />
            </ProtectedRoute>,
            "team",
          )}
        />
        <Route
          path="faq"
          element={withAdminPageSuspense(
            <ProtectedRoute
              fallbackPath="/auth"
              allowedRoles={["super_admin", "admin"]}
              requiredPermissions={["dashboard.admin"]}
            >
              <AdminFAQPage />
            </ProtectedRoute>,
            "faq",
          )}
        />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );

  return (
    <I18nProvider>
      <CandidateSidebarProvider>
        <MaeliseProvider>
          <Suspense fallback={<PageLoadingFallback />}>{routes}</Suspense>
          <Toaster richColors position="top-right" />
        </MaeliseProvider>
      </CandidateSidebarProvider>
    </I18nProvider>
  );
}

export default function App() {
  useEffect(() => {
    if (typeof navigator === "undefined" || typeof document === "undefined") {
      return;
    }

    const isMobileAppUserAgent = navigator.userAgent.includes("EmploiPlusApp");
    if (isMobileAppUserAgent) {
      document.documentElement.classList.add("is-mobile-app");
      document.body.classList.add("is-mobile-app");

      document.querySelectorAll("img:not([loading])").forEach((img) => {
        img.setAttribute("loading", "lazy");
        img.setAttribute("decoding", "async");
      });
    }

    return () => {
      if (isMobileAppUserAgent) {
        document.documentElement.classList.remove("is-mobile-app");
        document.body.classList.remove("is-mobile-app");
      }
    };
  }, []);

  return (
    <AuthProvider>
      <ErrorBoundary>
        <AppContent />
      </ErrorBoundary>
    </AuthProvider>
  );
}
