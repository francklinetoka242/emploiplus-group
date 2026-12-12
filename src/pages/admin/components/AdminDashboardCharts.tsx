import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card } from "@/components/ui/card";
import { useI18n } from "@/i18n";

interface AdminDashboardChartsProps {
  period: string;
  publishedJobs: number;
  publishedPosts: number;
  featuredPosts: number;
  newMessages: number;
  newCandidates: number;
}

export function AdminDashboardCharts({
  period,
  publishedJobs,
  publishedPosts,
  featuredPosts,
  newMessages,
  newCandidates,
}: AdminDashboardChartsProps) {
  const { locale, t } = useI18n();
  const numberLocale = locale === "en" ? "en-US" : "fr-FR";
  const data = [
    { label: t("admin.dashboard.chart.series.jobs"), value: publishedJobs },
    { label: t("admin.dashboard.chart.series.posts"), value: publishedPosts },
    { label: t("admin.dashboard.chart.series.featured"), value: featuredPosts },
    { label: t("admin.dashboard.chart.series.messages"), value: newMessages },
    { label: t("admin.dashboard.chart.series.candidates"), value: newCandidates },
  ];

  return (
    <Card className="dashboard-surface dashboard-soft overflow-x-clip rounded-2xl border-border/50 p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            {t("admin.dashboard.chart.title")}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("admin.dashboard.chart.description")}
          </p>
        </div>
        <span className="text-xs font-medium text-muted-foreground">{period}</span>
      </div>
      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 4, right: 16, left: 0, bottom: 4 }}
            barCategoryGap={12}
          >
            <CartesianGrid horizontal={false} stroke="var(--border)" strokeDasharray="3 5" />
            <XAxis
              type="number"
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
            />
            <YAxis
              type="category"
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              width={140}
            />
            <Tooltip
              cursor={{ fill: "var(--muted)", opacity: 0.45 }}
              formatter={(value) => [
                (value ?? 0).toLocaleString(numberLocale),
                t("admin.dashboard.chart.unit"),
              ]}
              contentStyle={{
                background: "var(--popover)",
                border: "1px solid var(--border)",
                borderRadius: "0.75rem",
                color: "var(--popover-foreground)",
                boxShadow: "var(--shadow-soft)",
              }}
              labelStyle={{ color: "var(--muted-foreground)", marginBottom: "0.25rem" }}
            />
            <Bar dataKey="value" fill="var(--primary)" radius={[0, 5, 5, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
