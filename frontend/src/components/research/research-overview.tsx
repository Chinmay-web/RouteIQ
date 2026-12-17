import MetricCard from "@/components/dashboard/metric-card";
import type { BenchmarkRecord } from "@/lib/types";
import { formatNumber } from "@/lib/format";

type ResearchOverviewProps = {
  benchmarks: BenchmarkRecord[];
  transactionCount: number;
};

export default function ResearchOverview({
  benchmarks,
  transactionCount,
}: ResearchOverviewProps) {
  const experimentCount = benchmarks.length;
  const algorithmCount = new Set(benchmarks.map((record) => record.algorithm)).size;
  const scenarioCount = new Set(benchmarks.map((record) => record.scenario)).size;
  const seedCount = new Set(benchmarks.map((record) => record.seed)).size;
  const totalAttempts = experimentCount * transactionCount;

  const formattedAttempts = new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(totalAttempts);

  return (
    <section aria-label="Research overview" className="space-y-4">
      <div className="grid grid-cols-1 gap-px bg-slate-200 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Simulated transaction attempts" value={formattedAttempts} description={`${formatNumber(transactionCount)} attempts per experiment`} />
        <MetricCard label="Benchmark experiments" value={formatNumber(experimentCount)} description={`${seedCount} distinct random seeds`} />
        <MetricCard label="Routing strategies" value={formatNumber(algorithmCount)} description="Static and adaptive algorithms" />
        <MetricCard label="Operating scenarios" value={formatNumber(scenarioCount)} description="Stable and disrupted conditions" />
      </div>
      <div className="bg-white px-5 py-4 sm:px-6">
        <h2 className="text-sm font-semibold text-slate-900">Research objective</h2>
        <p className="mt-2 max-w-4xl text-[13px] leading-relaxed text-slate-600">
          Evaluate whether adaptive routing improves merchant contribution and payment approval rates compared with static strategies when processor conditions change. Controlled disruptions and shared random outcomes enable reproducible comparisons using synthetic transactions.
        </p>
      </div>
    </section>
  );
}
