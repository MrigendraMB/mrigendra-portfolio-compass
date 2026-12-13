import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ArrowUpRight, BarChart3, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { portfolioStatusSummary, profile, tableauWorkbooks } from "@/lib/portfolio";

const tableauChartConfig = {
  views: {
    label: "Tableau Public Views",
    color: "var(--primary)",
  },
} satisfies ChartConfig;

const statusChartConfig = {
  count: {
    label: "Items",
    color: "var(--primary)",
  },
} satisfies ChartConfig;

export function TableauShowcase() {
  return (
    <section className="viz-section" aria-label="Tableau data visualizations">
      <div className="section-head">
        <div>
          <div className="eyebrow">
            <span className="text-primary">02 /</span> DATA VISUALIZATION &amp; TABLEAU
          </div>
          <h2 className="section-title">Visualizing data with clarity.</h2>
          <p className="viz-subtitle">
            Decent/intermediate Tableau skills focused on dashboard creation, charts and graphs, and
            communicating insights clearly. Below are my verified public workbooks on Tableau
            Public.
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <a href={profile.tableauProfile} target="_blank" rel="noreferrer">
            <BarChart3 className="size-4" />
            Tableau Public Profile
            <ArrowUpRight />
          </a>
        </Button>
      </div>

      <div className="viz-grid">
        <div className="viz-card">
          <div className="viz-card-head">
            <div>
              <p className="project-category">TABLEAU PUBLIC WORKBOOKS</p>
              <h3 className="viz-card-title">Published workbooks &amp; direct links</h3>
            </div>
          </div>
          <div className="workbook-list">
            {tableauWorkbooks.map((wb) => (
              <a
                key={wb.id}
                href={wb.url}
                target="_blank"
                rel="noreferrer"
                className="workbook-item"
              >
                <div>
                  <div className="workbook-title">{wb.title}</div>
                  <div className="workbook-meta">
                    {wb.scope} · View: {wb.viewName}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="stack-tag">{wb.views} views</span>
                  <ArrowUpRight className="size-4 text-muted-foreground" />
                </div>
              </a>
            ))}
          </div>
          <p className="viz-footnote">
            Workbook names and view counts reflect verified Tableau Public metadata; underlying
            datasets are viewable directly inside Tableau Public.
          </p>
        </div>

        <div className="viz-card">
          <div className="viz-card-head">
            <div>
              <p className="project-category">RECHARTS · VERIFIED PORTFOLIO METRICS</p>
              <h3 className="viz-card-title">Tableau workbook views by workbook</h3>
            </div>
          </div>
          <ChartContainer config={tableauChartConfig} className="h-[220px] w-full">
            <BarChart data={tableauWorkbooks} margin={{ top: 10, right: 16, left: -12, bottom: 4 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis
                dataKey="title"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              />
              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar
                dataKey="views"
                fill="var(--color-views)"
                radius={[4, 4, 0, 0]}
                maxBarSize={48}
              />
            </BarChart>
          </ChartContainer>
          <p className="viz-footnote">
            Actual view counts retrieved from Tableau Public for{" "}
            <span className="text-foreground">mrigendra.man.baidhya7776</span>.
          </p>
        </div>
      </div>
    </section>
  );
}

export function PortfolioOverviewCharts() {
  return (
    <div className="viz-grid mt-8">
      <div className="viz-card">
        <div className="viz-card-head">
          <div>
            <p className="project-category">RECHARTS · PROJECT STATUS OVERVIEW</p>
            <h3 className="viz-card-title">Active, completed &amp; in-progress items</h3>
          </div>
        </div>
        <ChartContainer config={statusChartConfig} className="h-[220px] w-full">
          <BarChart
            data={[...portfolioStatusSummary]}
            layout="vertical"
            margin={{ top: 6, right: 18, left: 10, bottom: 4 }}
          >
            <CartesianGrid horizontal={false} strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis
              type="number"
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
            />
            <YAxis
              type="category"
              dataKey="status"
              width={132}
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="count" fill="var(--color-count)" radius={[0, 4, 4, 0]} maxBarSize={26} />
          </BarChart>
        </ChartContainer>
      </div>

      <div className="viz-card">
        <div className="viz-card-head">
          <div>
            <p className="project-category">ACADEMIC &amp; TRAINING TIMELINE</p>
            <h3 className="viz-card-title">BCS milestones (IIMS · Taylor&apos;s University)</h3>
          </div>
          <Calendar className="size-4 text-primary" />
        </div>
        <div className="timeline-list">
          <div className="timeline-item">
            <span className="timeline-dot timeline-dot-done" />
            <div>
              <div className="timeline-title">Academic Coursework</div>
              <div className="timeline-meta">All BCS academic modules completed</div>
            </div>
            <span className="status-badge status-completed">Completed</span>
          </div>
          <div className="timeline-item">
            <span className="timeline-dot timeline-dot-next" />
            <div>
              <div className="timeline-title">Industrial Training Requirement</div>
              <div className="timeline-meta">8 months · January - August 2027</div>
            </div>
            <span className="status-badge status-progress">Upcoming</span>
          </div>
          <div className="timeline-item">
            <span className="timeline-dot" />
            <div>
              <div className="timeline-title">Expected Graduation</div>
              <div className="timeline-meta">Bachelor of Computer Science · Late 2027</div>
            </div>
            <span className="status-badge status-active">Late 2027</span>
          </div>
        </div>
      </div>
    </div>
  );
}
