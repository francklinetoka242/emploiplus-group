# Audit du tableau de bord admin

## 1. Mise en page de l’admin

- Route et composant : `/admin` → `src/App.tsx`; layout `AdminPage` dans `src/pages/admin/AdminPage.tsx`; page index `AdminHomePage` dans `src/pages/admin/AdminHomePage.tsx`.
- Layout : `AdminPage` compose `AdminSidebar`, un conteneur principal et `<Outlet />`. Pas d’en-tête desktop distinct; en-tête mobile minimal dans `AdminPage`.
- Menu défini par `navItems` dans `src/components/admin/AdminSidebar.tsx`; navigation assurée par `handleSelect` dans `AdminPage`. Les permissions sont dans les `ProtectedRoute` de `src/App.tsx`, non dans les entrées du menu.

| Libellé | Route | Icône | Garde : permission; rôle(s) |
|---|---|---|---|
| Tableau de bord | `/admin` | SquaresFour / LayoutDashboard | `dashboard.admin`; `super_admin`, `admin` |
| Offres | `/admin/jobs` | Briefcase | `jobs.read`; `super_admin`, `admin` |
| Analytics-Offres | `/admin/analytics-offres` | ChartBar / BarChart3 | `dashboard.admin`; `super_admin`, `admin` |
| Utilisateur | `/admin/candidates` | Users | `candidate.read`; `super_admin`, `admin` |
| Fiches-doc | `/admin/guides` | Notebook | `dashboard.admin`; `super_admin`, `admin` |
| Blog | `/admin/blog` | NewspaperClipping | `blog.read`; `super_admin`, `admin`, `editor` |
| Notifications | `/admin/notifications` | Bell | `notifications.manage`; `super_admin`, `admin` |
| SEO | `/admin/seo` | MagnifyingGlass / Search | `seo.manage`; `super_admin`, `admin` |
| Politique-Conf | `/admin/privacy` | ShieldCheck | `dashboard.admin`; `super_admin`, `admin` |
| Mentions Légales | `/admin/legal` | Scroll | `dashboard.admin`; `super_admin`, `admin` |
| CGU | `/admin/cgu` | FileText | `dashboard.admin`; `super_admin`, `admin` |
| Équipe | `/admin/team` | UsersThree | `team.manage`; rôle `super_admin` uniquement |
| FAQ | `/admin/faq` | Question | `dashboard.admin`; `super_admin`, `admin` |

- Le parent `/admin` autorise `super_admin`, `admin`, `editor`; la route index impose aussi `dashboard.admin` et les rôles admin/superadmin. `ROLE_PERMISSIONS` est défini dans `src/features/authentication/permissions/rolePermissions.ts`.
- Mobile : sidebar hors-canvas ouverte par bouton menu, overlay et fermeture à la navigation; au-dessus de `1024px`, sidebar desktop réductible (`w-60`/`w-12`).

## 2. Blocs actuels du tableau de bord

Le composant lance six requêtes Supabase parallèles au montage puis sur « Rafraîchir ». Aucun abonnement Realtime ni polling : simple chargement initial/manuel, pas de temps réel.

| Bloc | Composant/fichier | Données | Source (fonction/table/colonnes) | Réel ou calculé |
|---|---|---|---|---|
| Offres actives | `AdminDashboardView`, `src/pages/admin/AdminHomePage.tsx` | Nombre publié | `job_offers`, `status=published`, `count exact + head` | Réel, compte SQL |
| Articles publiés | même | Nombre publié | `blog_posts`, `status=published`, `count exact` | Réel, compte SQL |
| Articles à la une | même | Nombre publié et `is_featured=true` | `blog_posts`, `count exact` | Réel, compte SQL |
| Candidats | même | Total, actifs, inactifs, archivés | `candidates.select("status")` | Réel; lignes puis décompte JS par statut |
| Comparatif des indicateurs | `AdminDashboardCharts`, `src/pages/admin/components/AdminDashboardCharts.tsx` | « Actuel »/« Repère » : offres, articles, à la une, demandes | Props issues du dashboard | Actuel réel; repère = `max(valeur,10)`, valeur synthétique, pas historique |
| Vue radiale | même | Opérationnel, admins actifs, à la une | Props du dashboard | Calculé : min(100, offres+articles); admins actifs/total ×100; à la une/publiés ×100 |
| Santé opérationnelle | `AdminDashboardView` | Score, pourcentage et barres activité | Comptes du dashboard | Score = `min(100, round((offres+articles+à la une+demandes)/6))`; le « 13 » affiché provient de cette formule, et non d’une mesure externe. Barres : `max(10,valeur)` comme dénominateur |
| Répartition admin | `AdminDashboardView` | Total, rôles super_admin/admin/editor, actifs/bloqués | `user_roles.select("id,role,is_active")` | Lignes réelles comptées côté client; potentiellement tronquées par RLS |
| Suivi des offres | `AdminDashboardView` | Badge « Stable », message fixe | Aucune source | Codé en dur; pas de contrôle de santé |
| Contenu et articles | `AdminDashboardView` | Nombre à la une | Compte `blog_posts` du dashboard | Nombre réel; libellé et badge statiques |
| Comptes administrateurs | `AdminDashboardView` | Total, actifs, bloqués | `user_roles` | Calcul côté client sur les lignes accessibles |
| « Rafraîchir » | `AdminDashboardView` | Relance les requêtes via `refreshKey`; animation | `useEffect([refreshKey])` | Action manuelle |
| « Dernière mise à jour » | `AdminDashboardView` | Heure `HH:mm` locale `fr-FR` | `Date` navigateur à la fin du chargement | Calcul local, pas horodatage serveur |

## 3. Couche de données du tableau de bord

- Accès direct à Supabase depuis `AdminDashboardView`, aucun hook/service dédié. Six requêtes : trois `count exact + head` (`job_offers`, deux appels `blog_posts`); `contacts_messages.select("id",{count:"exact",head:true})`; `user_roles.select("id, role, is_active")`; `candidates.select("status")`.
- Filtres : offres `status=published`; articles publiés, puis publiés et `is_featured=true`; demandes sans statut/date; rôles et candidats sans filtre ni tri.
- Cache : aucun React Query/TanStack Query trouvé pour le dashboard; état React local. Chargement initial et état rafraîchissement; pas de skeleton dédié visible. Zéros en cas de liste vide.
- Erreurs : un message est rendu si exception; les réponses Supabase `{ error }` ne sont pas explicitement vérifiées dans `AdminDashboardView`, donc une erreur SQL/RLS peut s’afficher comme zéro.
- Performance/fiabilité : candidats et rôles sont chargés en lignes pour être comptés; la requête des articles à la une répète le total publié; les messages sont comptés tous statuts confondus. RLS `user_roles` autorise la lecture de ses propres rôles et réserve la gestion globale au superadmin : un admin standard peut obtenir un total/distribution incomplet.

## 4. Graphiques

- Recharts `^2.15.4` (`package.json`). Graphiques dashboard : `AdminDashboardCharts` dans `src/pages/admin/components/AdminDashboardCharts.tsx` (`AreaChart`, `RadialBarChart`).
- Couleurs actuelles : variables CSS `--primary`, `--secondary`, `--success`; zones avec dégradés SVG et opacités inline.
- Analytics-Offres possède ses composants dans `src/pages/admin/components/` : `AnalyticsTrendChart`, `AnalyticsCompanyChart`, `AnalyticsContractChart`, `AnalyticsLocationChart`, `AnalyticsStatusChart`; pas de système de graphiques général supplémentaire identifié.

## 5. Données disponibles pour de nouveaux indicateurs

Colonnes statistiques recensées dans `src/integrations/supabase/types.ts` :

| Table | Colonnes utiles |
|---|---|
| `job_offers` | `status`, `created_at`, `publish_at`, `published_at`, `expires_at`, `deadline`, `views_count`, `contract_type`, `location_city`, `location_country`, `company` |
| `job_applications` | `status`, `applied_at`, `updated_at`, `candidate_id`, `job_offer_id` |
| `candidates` | `status`, `created_at`, `updated_at`, `location_city`, `location_country` |
| `candidate_saved_offers` | `saved_at`, `candidate_id`, `job_offer_id` |
| `blog_posts` | `status`, `created_at`, `publish_at`, `scheduled_at`, `updated_at`, `views_count`, `is_featured`, `category`, `tags` |
| `contacts_messages` | `status`, `created_at` |
| `notifications` | `status`, `is_read`, `created_at`, `read_at`, `expiration_at`, `type`, `user_id`, `job_offer_id` |
| `user_roles` | `role`, `is_active`, `created_at`, `user_id` |

- Visites : `page_views` contient `created_at`, `path`, `city`, `country`, `referrer`; aucun suivi de clic/événement trouvé. `views_count` est présent sur offres et articles.
- Analytics-Offres (`AdminAnalyticsOffresPage.tsx`, `useAnalyticsOffres.ts`, `analyticsApi.ts`) : KPI candidatures totales, candidats uniques, offres publiées et comparaisons; tendances, anomalies, détails par offre, entreprise, contrat, lieu et statut. Filtres date, société, offre, contrat, ville, pays, statut candidature. Requêtes directes sur `job_applications` et `job_offers`; comptes exacts pour le total, tendances/dimensions souvent agrégées en JS.
- SQL : vues `analytics_offres_application_fact` et `analytics_offres_offer_fact` (`20260816090000_create_analytics_offres_views.sql`); fonctions `analytics_offres_kpis`, `analytics_offres_evolution`, `analytics_offres_by_offer/company/contract/location`, `analytics_offres_status_breakdown`, `analytics_offres_offer_performance` et autres (`20260816091500_create_analytics_offres_functions.sql`). L’API du hook utilise des requêtes directes, pas ces vues/RPC; les types Supabase déclarent les vues absentes.
- RLS (migrations `20260620162250...`, `20260620174442...`, migrations de tables candidats/applications/saved offers) : offres et articles publiés lisibles publiquement, toutes lignes par `is_staff`; candidatures et profils candidats lisibles par propriétaire et staff; offres sauvegardées par propriétaire et staff; messages lisibles par staff (insert public); notifications lisibles/mises à jour par staff et accès utilisateur selon politiques; `user_roles` lisibles par soi-même, gestion réservée aux superadmins; `page_views` lecture staff, insertion publique. Agrégats complets dépendent de `is_staff`; aucune lecture globale des rôles accordée à un admin standard n’est identifiée.

## 6. Design system actuel

- Tailwind CSS et `@tailwindcss/vite` `^4.2.1`; thème dans `src/styles.css`. Marque : bleu `#1b2ce3`, or `#e8a900`; Inter; rayon global `0.625rem`; ombres `--shadow-soft`, `--shadow-elev`, `--shadow-brand`.
- Variables claires/sombres `:root` / `.dark` dans `src/styles.css`; mode sombre supporté. Le dashboard utilise aussi des classes Tailwind slate/blanches fixes.
- `src/components/ui/` inclut Card, Badge, Tabs, Table, Skeleton, Tooltip, Select, DateInput, Button et autres primitives. Icônes : `@phosphor-icons/react ^2.1.10`. Radix : packages modulaires `@radix-ui/react-*` listés dans `package.json`.
- Dashboard : classes utilitaires dans `AdminHomePage.tsx` et `AdminDashboardCharts.tsx`; aucun fichier de style dédié trouvé.

## 7. Internationalisation

- Préfixe du dashboard : `admin.dashboard.*`; traductions `FR`, `EN`, `LN` dans `src/i18n/translations.ts`; provider et fallback dans `src/i18n/index.tsx`.
- Langues : français, anglais, lingala (`fr`, `en`, `ln`). Plusieurs libellés/blocs du dashboard restent codés en français/anglais plutôt qu’i18n.

## 8. Dépendances utiles

- Recharts `^2.15.4`; React `^19.2.0`; React Query : NON TROUVÉ; date-fns `^4.1.0` (dashboard utilise `Date` natif); framer-motion `^12.40.0`; packages Radix modulaires déclarés individuellement (majoritairement `^1.x`, certains `^2.x`).

## 9. Constats

- « Repère » = `max(valeur,10)`, pas une comparaison temporelle.
- Score opérationnel = somme de comptes hétérogènes divisée par six; 13 n’est pas une mesure de santé justifiée.
- « Stable » et plusieurs messages de statut sont codés en dur.
- Le radial « Opérationnel » additionne des comptes puis affiche le résultat en pourcentage.
- « Dernière mise à jour » vient de l’horloge locale, sans provenance serveur.
- Candidats et rôles sont chargés en lignes pour compter; résultats limités par RLS et volumes.
- Les erreurs Supabase sans exception sont ignorées; affichage zéro trompeur possible.
- Les demandes reçues comptent tous les messages, sans filtre de statut/période.
- Analytics-Offres agrège fréquemment côté client alors que des vues/fonctions SQL existent.

## 10. Questions ouvertes

- « Repère » doit-il représenter une période historique, un objectif ou un seuil?
- Quelle formule/pondération métier valider pour le score et les barres?
- Les demandes doivent-elles compter uniquement les messages nouveaux et/ou une période donnée?
- Quels rôles peuvent consulter les agrégats globaux d’admins, de candidats et de candidatures?
- Faut-il activer Realtime/polling, et à quelle fréquence?
