import React from "react";
import {
  CaretLeftIcon as ChevronLeft,
  CaretRightIcon as ChevronRight,
  EyeIcon as Eye,
  EyeSlashIcon as EyeOff,
  CheckCircleIcon as CheckCircle,
  ArrowSquareOutIcon as ExternalLink,
  PencilLineIcon as PencilLine,
  PlusIcon as Plus,
  CaretDownIcon as ChevronDown,
  CaretUpIcon as ChevronUp,
  XIcon as X,
  ArrowClockwiseIcon as RefreshCw,
  TrashIcon as Trash2,
  CloudArrowUpIcon as UploadCloud,
  MagicWand,
} from "@phosphor-icons/react";
import { uploadImageToStorage } from "@/services/storageService";
import { extractJobOfferFromImage } from "@/services/jobImportService";
import { useI18n } from "@/i18n";
import SEO from "@/components/SEO";
import { BASE_URL } from "@/features/seo";
import { Button } from "@/components/ui/button";
import { PaginationNav } from "@/components/ui/pagination";
import { jobService } from "@/features/jobs/api";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DateInput } from "@/components/ui/date-input";
import { Badge } from "@/components/ui/badge";
import { useConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { centralAfricaCityGroups } from "@/data/locations";
import type { JobOffer, JobOfferUpdate, JobOfferInsert } from "@/features/jobs/types";
import type { Database } from "@/integrations/supabase/types";
import { AdminSearchToolbar } from "./components/AdminSearchToolbar";

type JobFormState = {
  title: string;
  company: string;
  location_city: string;
  contract_type: Database["public"]["Enums"]["contract_type"] | "";
  description: string;
  requirements: string;
  salary: string;
  company_logo: string;
  cover_image: string;
  keywords: string;
  auto_share: boolean;
  deadline: string;
  seo_description: string;
  application_email: string;
  application_whatsapp: string;
  external_link: string;
  status: Database["public"]["Enums"]["job_status"];
};

function createEmptyForm(): JobFormState {
  return {
    title: "",
    company: "",
    location_city: "",
    contract_type: "cdi",
    description: "",
    requirements: "",
    salary: "",
    company_logo: "",
    cover_image: "",
    keywords: "",
    auto_share: false,
    deadline: "",
    seo_description: "",
    application_email: "",
    application_whatsapp: "",
    external_link: "",
    status: "draft" as Database["public"]["Enums"]["job_status"],
  };
}

function formatDateInput(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

function normalizeCityName(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

const PAGE_SIZE = 10;

export function AdminJobsPage() {
  const { confirm, confirmationDialog } = useConfirmDialog();
  const { t } = useI18n();
  const [form, setForm] = React.useState<JobFormState>(createEmptyForm());
  const [jobs, setJobs] = React.useState<JobOffer[]>([]);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [showForm, setShowForm] = React.useState(false);
  const [offersListOpen, setOffersListOpen] = React.useState(true);
  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [uploadingImage, setUploadingImage] = React.useState(false);
  const [importingOffer, setImportingOffer] = React.useState(false);
  const [importOfferError, setImportOfferError] = React.useState<string | null>(null);
  const [importOfferWarnings, setImportOfferWarnings] = React.useState<string[]>([]);
  const importOfferInputRef = React.useRef<HTMLInputElement>(null);
  const [actionLoadingId, setActionLoadingId] = React.useState<string | null>(null);
  const [page, setPage] = React.useState(1);
  const [totalJobs, setTotalJobs] = React.useState(0);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [contractFilter, setContractFilter] = React.useState("all");
  const [message, setMessage] = React.useState<{ type: "success" | "error"; text: string } | null>(
    null,
  );

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type, checked } = event.target as HTMLInputElement;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const handleImportOfferPhoto = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;

    setImportingOffer(true);
    setImportOfferError(null);
    setImportOfferWarnings([]);

    try {
      const offer = await extractJobOfferFromImage(file);
      const importedCity = offer.location_city;
      const matchedCity = importedCity
        ? (centralAfricaCityGroups
            .flatMap((group) => group.cities)
            .find((city) => normalizeCityName(city) === normalizeCityName(importedCity)) ?? null)
        : null;
      const warnings = [...offer.a_verifier];

      if (offer.location_city && !matchedCity) {
        warnings.push(
          t("admin.jobs.create.import.cityWarning").replace("{city}", offer.location_city),
        );
      }

      setForm((previous) => ({
        ...previous,
        title: offer.title ?? previous.title,
        company: offer.company ?? previous.company,
        location_city: matchedCity ?? previous.location_city,
        contract_type: offer.contract_type ?? previous.contract_type,
        salary: offer.salary ?? previous.salary,
        application_email: offer.application_email ?? previous.application_email,
        application_whatsapp: offer.application_whatsapp ?? previous.application_whatsapp,
        external_link: offer.external_link ?? previous.external_link,
        deadline: offer.deadline ?? previous.deadline,
        description: offer.description ?? previous.description,
        requirements: offer.requirements ?? previous.requirements,
        keywords: offer.tags.length ? offer.tags.join(", ") : previous.keywords,
        seo_description: offer.seo_description ?? previous.seo_description,
        status: "published",
      }));
      setImportOfferWarnings(warnings);
    } catch (error) {
      console.error("Job photo import error", error);
      setImportOfferError(
        error instanceof Error && error.message.trim()
          ? error.message
          : t("admin.jobs.create.import.error"),
      );
    } finally {
      setImportingOffer(false);
    }
  };

  const loadJobs = React.useCallback(
    async (nextPage = page) => {
      setLoading(true);
      try {
        const offset = (nextPage - 1) * PAGE_SIZE;
        const [data, total] = await Promise.all([
          jobService.searchOffers({
            orderBy: "created_at",
            order: "desc",
            limit: PAGE_SIZE,
            offset,
          }),
          jobService.getOffersCount(),
        ]);
        setJobs(data);
        setTotalJobs(total);
      } catch (error) {
        setMessage({ type: "error", text: error instanceof Error ? error.message : "Erreur de chargement des offres." });
      } finally {
        setLoading(false);
      }
    },
    [page],
  );

  React.useEffect(() => {
    void loadJobs(page);
  }, [loadJobs, page]);

  const totalPages = Math.max(1, Math.ceil(totalJobs / PAGE_SIZE));
  const filteredJobs = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchesQuery = !query || [job.title, job.company, job.location_city, job.description, ...(job.tags ?? [])]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query);
      const matchesStatus = statusFilter === "all" || job.status === statusFilter;
      const matchesContract = contractFilter === "all" || job.contract_type === contractFilter;
      return matchesQuery && matchesStatus && matchesContract;
    });
  }, [jobs, searchQuery, statusFilter, contractFilter]);

  function createSlug(value: string) {
    return (
      value
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "")
        .replace(/--+/g, "-")
        .replace(/^-+|-+$/g, "") || `item-${Date.now()}`
    );
  }

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setMessage(null);

    try {
      const { url: publicUrl } = await uploadImageToStorage(
        file,
        "job-offers",
        import.meta.env.VITE_SUPABASE_OFFRES_BUCKET || undefined,
      );
      setForm((prev) => ({ ...prev, cover_image: publicUrl }));
      setMessage({ type: "success", text: "Image téléchargée dans Supabase Storage." });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Échec du téléchargement de l’image.";
      setMessage({ type: "error", text: message });
    } finally {
      setUploadingImage(false);
      event.target.value = "";
    }
  };

  const resetForm = () => {
    setForm(createEmptyForm());
    setEditingId(null);
    setImportOfferError(null);
    setImportOfferWarnings([]);
    setMessage(null);
    setShowForm(false);
  };

  const handlePageChange = (nextPage: number) => {
    setPage(Math.min(Math.max(1, nextPage), totalPages));
  };

  const toggleForm = () => {
    if (editingId) {
      resetForm();
      return;
    }
    setShowForm((prev) => !prev);
  };

  const startEdit = (job: JobOffer) => {
    setEditingId(job.id);
    setForm({
      title: job.title ?? "",
      company: job.company ?? "",
      location_city: job.location_city ?? "",
      contract_type: job.contract_type ?? "cdi",
      description: job.description ?? "",
      salary: job.salary ?? "",
      company_logo: job.company_logo ?? "",
      cover_image: job.cover_image ?? "",
      keywords: (job.tags ?? []).join(", "),
      auto_share: job.auto_share ?? false,
      deadline: formatDateInput(job.deadline),
      seo_description: job.meta_description ?? "",
      requirements: job.requirements ?? "",
      application_email: job.application_email ?? "",
      application_whatsapp: job.application_whatsapp ?? "",
      external_link: job.external_link ?? "",
      status: job.status ?? "draft",
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(null);
    setSubmitting(true);

    const slug = createSlug(`${form.title}-${form.company}`);
    const contractType = form.contract_type === "" ? null : form.contract_type;
    const updatePayload: Database["public"]["Tables"]["job_offers"]["Update"] = {
      slug: editingId ? `${slug}-${editingId.slice(0, 6)}` : slug,
      title: form.title.trim(),
      company: form.company.trim(),
      location_city: form.location_city || null,
      contract_type: contractType,
      description: form.description,
      salary: form.salary || null,
      company_logo: form.company_logo || null,
      cover_image: form.cover_image || null,
      tags: form.keywords
        ? form.keywords
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
      status: form.status,
      publish_at: form.status === "published" ? new Date().toISOString() : null,
      deadline: form.deadline ? new Date(form.deadline).toISOString() : null,
      expires_at: form.deadline ? new Date(form.deadline).toISOString() : null,
      application_email: form.application_email || null,
      application_whatsapp: form.application_whatsapp || null,
      external_link: form.external_link || null,
      requirements: form.requirements || null,
      meta_description: form.seo_description || null,
      auto_share: form.auto_share,
      updated_at: new Date().toISOString(),
    };

    const insertPayload: Database["public"]["Tables"]["job_offers"]["Insert"] = {
      slug: editingId ? `${slug}-${editingId.slice(0, 6)}` : slug,
      title: form.title.trim(),
      company: form.company.trim(),
      location_city: form.location_city || null,
      contract_type: contractType,
      description: form.description,
      requirements: form.requirements || null,
      salary: form.salary || null,
      company_logo: form.company_logo || null,
      cover_image: form.cover_image || null,
      tags: form.keywords
        ? form.keywords
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
      status: form.status,
      publish_at: form.status === "published" ? new Date().toISOString() : null,
      deadline: form.deadline ? new Date(form.deadline).toISOString() : null,
      expires_at: form.deadline ? new Date(form.deadline).toISOString() : null,
      application_email: form.application_email || null,
      application_whatsapp: form.application_whatsapp || null,
      external_link: form.external_link || null,
      meta_description: form.seo_description || null,
      auto_share: form.auto_share,
      updated_at: new Date().toISOString(),
    };

    try {
      if (editingId) {
        await jobService.updateOffer(editingId, updatePayload);
      } else {
        await jobService.createOffer(insertPayload);
      }

      setMessage({
        type: "success",
        text: editingId ? "Offre mise à jour avec succès." : t("admin.jobs.create.publishedMessage"),
      });
      resetForm();
      await loadJobs();
    } catch (err) {
      console.error("Job save error", err);
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Une erreur inattendue est survenue.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const updateStatus = async (
    job: JobOffer,
    nextStatus: Database["public"]["Enums"]["job_status"],
  ) => {
    setActionLoadingId(job.id);
    try {
      await jobService.updateOffer(job.id, {
        status: nextStatus,
        publish_at:
          nextStatus === "published" ? (job.publish_at ?? new Date().toISOString()) : null,
        updated_at: new Date().toISOString(),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Erreur de mise à jour du statut.";
      setMessage({ type: "error", text: message });
      setActionLoadingId(null);
      return;
    }
    setActionLoadingId(null);
    setMessage({
      type: "success",
      text: nextStatus === "published" ? "Offre publiée." : "Visibilité masquée.",
    });
    await loadJobs();
  };

  const deleteJob = async (job: JobOffer) => {
    if (!(await confirm(`Supprimer définitivement l'offre « ${job.title} » ?`))) return;
    setActionLoadingId(job.id);
    try {
      await jobService.deleteOffer(job.id);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Erreur de suppression de l'offre.";
      setMessage({ type: "error", text: message });
      setActionLoadingId(null);
      return;
    }
    setActionLoadingId(null);
    setMessage({ type: "success", text: "Offre supprimée." });
    await loadJobs();
  };

  const statusMeta = {
    published: { label: "Publié", badge: "default" as const },
    draft: { label: "Brouillon", badge: "secondary" as const },
    archived: { label: "Archivé", badge: "outline" as const },
    scheduled: { label: "Planifié", badge: "secondary" as const },
    expired: { label: "Expiré", badge: "destructive" as const },
  };

  return (
    <>
      {confirmationDialog}
      <SEO
        title="Administration - Offres d'emploi"
        description="Créez et gérez les offres d'emploi depuis l'administration EmploiPlus Group."
        canonical={`${BASE_URL}/admin/jobs`}
        robots="noindex,nofollow"
      />
      <div className="space-y-4">
        <div className="rounded-[1.5rem] border border-border bg-card p-4 shadow-soft sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {!editingId ? (
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground">
                  Ajouter depuis le formulaire ou depuis une image
                </p>
              </div>
            ) : null}
            <div className="flex flex-wrap items-center justify-end gap-2 sm:ml-auto">
              {!editingId ? (
                <Button
                  type="button"
                  onClick={() => importOfferInputRef.current?.click()}
                  disabled={importingOffer || submitting}
                  className="inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <MagicWand size={18} weight="duotone" />
                  {importingOffer
                    ? t("admin.jobs.create.import.loading")
                    : t("admin.jobs.create.import.button")}
                </Button>
              ) : null}
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={toggleForm}
                className="h-9 w-9 rounded-full"
                aria-label={
                  editingId
                    ? "Annuler l'édition"
                    : showForm
                      ? "Replier le formulaire"
                      : "Nouvelle offre"
                }
                title={
                  editingId
                    ? "Annuler l'édition"
                    : showForm
                      ? "Replier le formulaire"
                      : "Nouvelle offre"
                }
                aria-expanded={showForm}
                aria-controls="job-offer-form"
              >
                {editingId ? (
                  <X className="size-4" />
                ) : showForm ? (
                  <ChevronUp className="size-4" />
                ) : (
                  <Plus className="size-4" />
                )}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="icon"
                onClick={() => void loadJobs()}
                className="h-9 w-9 rounded-full"
                aria-label="Actualiser"
                title="Actualiser"
              >
                <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
              </Button>
            </div>
          </div>
          <input
            ref={importOfferInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            aria-label={t("admin.jobs.create.import.button")}
            onChange={handleImportOfferPhoto}
          />
          {importOfferError ? (
            <p className="mt-3 text-sm text-destructive" role="alert">
              {importOfferError}
            </p>
          ) : null}
          {importOfferWarnings.length > 0 ? (
            <div className="mt-3 space-y-1 text-sm text-amber-700">
              <p>{t("admin.jobs.create.import.verify")}</p>
              <ul className="list-disc space-y-1 pl-5">
                {importOfferWarnings.map((warning, index) => (
                  <li key={`${warning}-${index}`}>{warning}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        {message ? (
          <div
            className={`rounded-3xl border px-4 py-3 text-sm ${message.type === "success" ? "border-primary/40 bg-primary/10 text-primary" : "border-destructive/30 bg-destructive/10 text-destructive"}`}
          >
            {message.text}
          </div>
        ) : null}

        {showForm ? (
          <form id="job-offer-form" onSubmit={handleSubmit} className="grid gap-6">
            <div className="rounded-[2rem] border border-border bg-background p-8 shadow-soft">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-foreground">
                    {editingId ? "Modifier l'offre" : "Créer une offre"}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Renseignez les informations essentielles pour la publication.
                  </p>
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-foreground">
                    {t("admin.jobs.field.title")}
                  </label>
                  <Input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    required
                    placeholder={t("admin.jobs.field.titlePlaceholder")}
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-foreground">
                    {t("admin.jobs.field.company")}
                  </label>
                  <Input
                    name="company"
                    value={form.company}
                    onChange={handleChange}
                    required
                    placeholder={t("admin.jobs.field.companyPlaceholder")}
                  />
                </div>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-3">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-foreground">
                    {t("admin.jobs.field.city")}
                  </label>
                  <Select
                    value={form.location_city}
                    onValueChange={(value) =>
                      setForm((prev) => ({ ...prev, location_city: value }))
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={t("admin.jobs.field.cityPlaceholder")} />
                    </SelectTrigger>
                    <SelectContent>
                      {centralAfricaCityGroups.map((group) => (
                        <SelectGroup key={group.country}>
                          <SelectLabel>{group.country}</SelectLabel>
                          {group.cities.map((city) => (
                            <SelectItem key={city} value={city}>
                              {city}
                            </SelectItem>
                          ))}
                          <SelectSeparator />
                        </SelectGroup>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-foreground">
                    {t("admin.jobs.field.contractType")}
                  </label>
                  <Select
                    value={form.contract_type}
                    onValueChange={(value) =>
                      setForm((prev) => ({
                        ...prev,
                        contract_type: value as Database["public"]["Enums"]["contract_type"],
                      }))
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={t("admin.jobs.field.contractTypePlaceholder")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cdi">
                        {t("admin.jobs.field.contractTypeOption.cdi")}
                      </SelectItem>
                      <SelectItem value="cdd">
                        {t("admin.jobs.field.contractTypeOption.cdd")}
                      </SelectItem>
                      <SelectItem value="stage">
                        {t("admin.jobs.field.contractTypeOption.stage")}
                      </SelectItem>
                      <SelectItem value="freelance">
                        {t("admin.jobs.field.contractTypeOption.freelance")}
                      </SelectItem>
                      <SelectItem value="prestation_de_services">
                        {t("admin.jobs.field.contractTypeOption.prestation_de_services")}
                      </SelectItem>
                      <SelectItem value="temps_partiel">
                        {t("admin.jobs.field.contractTypeOption.temps_partiel")}
                      </SelectItem>
                      <SelectItem value="interim">
                        {t("admin.jobs.field.contractTypeOption.interim")}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-foreground">
                    {t("admin.jobs.field.salary")}
                  </label>
                  <Input
                    name="salary"
                    value={form.salary}
                    onChange={handleChange}
                    placeholder={t("admin.jobs.field.salaryPlaceholder")}
                  />
                </div>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-foreground">
                    {t("admin.jobs.field.description")}
                  </label>
                  <Textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={6}
                    required
                    placeholder={t("admin.jobs.field.descriptionPlaceholder")}
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-foreground">
                    {t("admin.jobs.field.profileSearch")}
                  </label>
                  <Textarea
                    name="requirements"
                    value={form.requirements}
                    onChange={handleChange}
                    rows={6}
                    placeholder={t("admin.jobs.field.profileSearchPlaceholder")}
                  />
                </div>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-foreground">
                    {t("admin.jobs.field.seoDescription")}
                  </label>
                  <Textarea
                    name="seo_description"
                    value={form.seo_description}
                    onChange={handleChange}
                    rows={6}
                    placeholder={t("admin.jobs.field.seoDescriptionPlaceholder")}
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-foreground">
                    Email de réception
                  </label>
                  <Input
                    name="application_email"
                    value={form.application_email}
                    onChange={handleChange}
                    placeholder="contact@entreprise.com"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-foreground">
                    WhatsApp
                  </label>
                  <Input
                    name="application_whatsapp"
                    value={form.application_whatsapp}
                    onChange={handleChange}
                    placeholder="+242..."
                  />
                </div>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-foreground">
                    Lien externe
                  </label>
                  <Input
                    name="external_link"
                    value={form.external_link}
                    onChange={handleChange}
                    placeholder="https://..."
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-foreground">
                    {t("admin.jobs.field.keywords")}
                  </label>
                  <Input
                    name="keywords"
                    value={form.keywords}
                    onChange={handleChange}
                    placeholder={t("admin.jobs.field.keywordsPlaceholder")}
                  />
                </div>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2 items-end">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-foreground">
                    {t("admin.jobs.field.deadline")}
                  </label>
                  <DateInput
                    name="deadline"
                    value={form.deadline}
                    onChange={(value) => setForm((prev) => ({ ...prev, deadline: value }))}
                  />
                </div>
                <div className="rounded-3xl border border-border bg-secondary/10 p-4">
                  <label className="inline-flex items-center gap-3 text-sm font-medium text-foreground">
                    <input
                      type="checkbox"
                      name="auto_share"
                      checked={form.auto_share}
                      onChange={handleChange}
                      className="h-4 w-4 rounded border-input bg-background text-primary focus:ring-primary"
                    />
                    {t("admin.jobs.field.autoShare")}
                  </label>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {t("admin.jobs.field.autoShareHelp")}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-foreground">Statut</label>
                  <Select
                    value={form.status}
                    onValueChange={(value) =>
                      setForm((prev) => ({
                        ...prev,
                        status: value as Database["public"]["Enums"]["job_status"],
                      }))
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Choisir" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Brouillon</SelectItem>
                      <SelectItem value="published">Publié</SelectItem>
                      <SelectItem value="archived">Archivé</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-foreground">
                    Image de l’offre (Supabase)
                  </label>
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-background/70 px-4 py-3 text-sm font-medium text-foreground transition hover:bg-secondary/10">
                    <UploadCloud className="size-4" />
                    <span>{uploadingImage ? "Téléchargement..." : "Choisir une image"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(event) => void handleImageUpload(event)}
                    />
                  </label>
                  {form.cover_image ? (
                    <div className="mt-3 overflow-hidden rounded-2xl border border-border bg-background/70 p-2">
                      <img
                        src={form.cover_image}
                        alt="Aperçu de l’offre"
                        className="h-32 w-full rounded-xl object-cover"
                      />
                    </div>
                  ) : null}
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                className="mt-6 w-full bg-primary text-primary-foreground hover:bg-primary/90"
                disabled={submitting}
              >
                {submitting
                  ? "Enregistrement..."
                  : editingId
                    ? "Enregistrer les modifications"
                    : t("admin.jobs.field.submit")}
              </Button>
            </div>
          </form>
        ) : null}

        <div className="rounded-[1.5rem] border border-border bg-card p-4 shadow-soft sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-lg font-semibold text-foreground">Liste des offres</h2>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                Publiez, masquez, modifiez ou supprimez une offre en quelques clics.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span className="text-xs text-muted-foreground">{totalJobs} élément(s)</span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setOffersListOpen((open) => !open)}
                className="size-9"
                aria-label={offersListOpen ? "Replier la liste des offres" : "Déplier la liste des offres"}
                aria-expanded={offersListOpen}
                aria-controls="admin-offers-list-content"
                title={offersListOpen ? "Replier la liste des offres" : "Déplier la liste des offres"}
              >
                {offersListOpen ? (
                  <ChevronUp className="size-4" />
                ) : (
                  <ChevronDown className="size-4" />
                )}
              </Button>
            </div>
          </div>
          {offersListOpen ? (
          <div id="admin-offers-list-content">
          <AdminSearchToolbar
            value={searchQuery}
            onChange={(value) => { setSearchQuery(value); setPage(1); }}
            placeholder="Rechercher une offre, une entreprise ou une ville"
            filters={
              <>
                <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="h-9 rounded-lg border border-border bg-background px-3 text-sm">
                  <option value="all">Tous les statuts</option>
                  <option value="published">Publié</option>
                  <option value="draft">Brouillon</option>
                  <option value="archived">Archivé</option>
                </select>
                <select value={contractFilter} onChange={(event) => setContractFilter(event.target.value)} className="h-9 rounded-lg border border-border bg-background px-3 text-sm">
                  <option value="all">Tous les contrats</option>
                  <option value="cdi">CDI</option>
                  <option value="cdd">CDD</option>
                  <option value="stage">Stage</option>
                  <option value="freelance">Freelance</option>
                  <option value="interim">Intérim</option>
                </select>
              </>
            }
            filtersActive={statusFilter !== "all" || contractFilter !== "all"}
          />

          {loading ? (
            <div className="mt-4 rounded-2xl border border-border bg-background/70 p-5 text-sm text-muted-foreground">
              Chargement...
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-border bg-background/70 p-5 text-sm text-muted-foreground">
              Aucune offre pour le moment.
            </div>
          ) : (
            <>
              <div className="mt-4 space-y-3">
                {filteredJobs.map((job) => {
                  const meta =
                    statusMeta[job.status as keyof typeof statusMeta] ?? statusMeta.draft;

                  return (
                    <div
                      key={job.id}
                      className="group rounded-[1.25rem] border border-slate-200 bg-white/90 p-3 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
                    >
                      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="flex min-w-0 flex-wrap items-center gap-2">
                            <p className="truncate text-base font-semibold text-foreground">{job.title}</p>
                          </div>
                          <div className="mt-1 flex min-w-0 flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            <span className="truncate">{job.company}</span>
                            <span className="hidden sm:inline">•</span>
                            <span>{job.location_city || "—"}</span>
                          </div>
                          <div className="mt-2 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                            <span>
                              {job.publish_at
                                ? new Date(job.publish_at).toLocaleDateString("fr-FR")
                                : new Date(job.created_at).toLocaleDateString("fr-FR")}
                            </span>
                            {job.contract_type ? <span>{job.contract_type}</span> : null}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center justify-end gap-2">
                          <span
                            className={`inline-flex size-9 items-center justify-center ${
                              job.status === "published" ? "text-primary" : "text-slate-400"
                            }`}
                            aria-label={meta.label}
                            title={meta.label}
                          >
                            <CheckCircle className="size-5" aria-hidden="true" />
                          </span>
                          <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            onClick={() => startEdit(job)}
                            className="h-9 w-9 rounded-full"
                            aria-label="Modifier l'offre"
                            title="Modifier l'offre"
                          >
                            <PencilLine className="size-4" />
                          </Button>
                          <Button
                            type="button"
                            size="icon"
                            variant="secondary"
                            onClick={() =>
                              void updateStatus(
                                job,
                                job.status === "published" ? "archived" : "published",
                              )
                            }
                            disabled={actionLoadingId === job.id}
                            className="h-9 w-9 rounded-full"
                            aria-label={job.status === "published" ? "Masquer" : "Publier"}
                            title={job.status === "published" ? "Masquer" : "Publier"}
                          >
                            {job.status === "published" ? (
                              <EyeOff className="size-4" />
                            ) : (
                              <Eye className="size-4" />
                            )}
                          </Button>
                          <Button type="button" size="icon" variant="ghost" asChild className="h-9 w-9 rounded-full">
                            <a href={`/jobs/${job.slug}`} target="_blank" rel="noreferrer" aria-label="Voir l'offre" title="Voir l'offre">
                              <ExternalLink className="size-4" />
                            </a>
                          </Button>
                          <Button
                            type="button"
                            size="icon"
                            variant="destructive"
                            onClick={() => void deleteJob(job)}
                            disabled={actionLoadingId === job.id}
                            className="h-9 w-9 rounded-full"
                            aria-label="Supprimer l'offre"
                            title="Supprimer l'offre"
                          >
                            <Trash2 className="size-4 text-red-600" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <PaginationNav
                currentPage={page}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                disabled={loading}
                className="mt-5 border-t border-border pt-4"
              />
            </>
          )}
          </div>
          ) : null}
        </div>
      </div>
    </>
  );
}
