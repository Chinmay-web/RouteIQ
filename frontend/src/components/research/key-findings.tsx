import type {
  AlgorithmResearchRecord,
  BenchmarkRecord,
} from "@/lib/types";

import { formatCurrency } from "@/lib/format";

type KeyFindingsProps = {
  algorithms: AlgorithmResearchRecord[];
  benchmarks: BenchmarkRecord[];
};

const staticAlgorithms = [
  "Random",
  "Lowest Cost",
  "Highest Approval",
  "Expected Value",
];

const optimizedName = "Optimized Sliding Window";

export default function KeyFindings({
  algorithms,
  benchmarks,
}: KeyFindingsProps) {
  const optimized = algorithms.find(
    (item) => item.algorithm === optimizedName
  );

  const bestStatic = algorithms
    .filter((item) =>
      staticAlgorithms.includes(item.algorithm)
    )
    .sort((a, b) => b.mean_profit - a.mean_profit)[0];

  if (!optimized || !bestStatic) return null;

  const contributionDifference =
    optimized.mean_profit - bestStatic.mean_profit;

  const contributionImprovement =
    bestStatic.mean_profit !== 0
      ? (contributionDifference / bestStatic.mean_profit) * 100
      : 0;

  const approvalImprovement =
    optimized.mean_approval - bestStatic.mean_approval;

  const disruptionScenarios = [
    ...new Set(
      benchmarks
        .filter(
          (record) =>
            !record.scenario.toLowerCase().startsWith("stable")
        )
        .map((record) => record.scenario)
    ),
  ];

  const scenarioResults = disruptionScenarios.map(
    (scenario) => {
      const records = benchmarks.filter(
        (record) => record.scenario === scenario
      );

      const strategyResults = algorithms.map((algorithm) => {
        const runs = records.filter(
          (record) =>
            record.algorithm === algorithm.algorithm
        );

        const meanProfit =
          runs.length > 0
            ? runs.reduce(
                (sum, record) => sum + record.profit,
                0
              ) / runs.length
            : -Infinity;

        return {
          algorithm: algorithm.algorithm,
          meanProfit,
        };
      });

      const winner = strategyResults.sort(
        (a, b) => b.meanProfit - a.meanProfit
      )[0];

      return {
        scenario,
        winner: winner.algorithm,
      };
    }
  );

  const disruptionWins = scenarioResults.filter(
    (result) => result.winner === optimizedName
  ).length;

  const feeDifference =
    optimized.mean_fees - bestStatic.mean_fees;

  const latencyDifference =
    optimized.mean_latency - bestStatic.mean_latency;

  function signedNumber(value: number, decimals = 2) {
    return `${value > 0 ? "+" : ""}${value.toFixed(decimals)}`;
  }

  const findings = [
    {
      label: "Contribution improvement",
      value: `${signedNumber(contributionImprovement)}%`,
      description: `Compared with ${bestStatic.algorithm}`,
      positive: contributionImprovement > 0,
    },
    {
      label: "Approval rate improvement",
      value: `${signedNumber(approvalImprovement)} pp`,
      description: "Percentage-point difference",
      positive: approvalImprovement > 0,
    },
    {
      label: "Disruption scenarios won",
      value: `${disruptionWins} of ${disruptionScenarios.length}`,
      description: "Highest mean contribution across all strategies",
      positive: disruptionWins > 0,
    },
  ];

  return (
    <section className="bg-white p-5 sm:p-6">
      <h2 className="text-base font-semibold text-slate-900">
        Key research findings
      </h2>

      <p className="mt-2 text-[13px] text-slate-600">
        Optimized Sliding Window compared with the highest-contribution static strategy.
      </p>

      <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-3">
        {findings.map((finding) => (
          <div key={finding.label}>
            <p className="text-[13px] font-medium text-slate-600">
              {finding.label}
            </p>

            <p
              className={`mt-2 text-[30px] font-semibold tabular-nums ${
                finding.positive
                  ? "text-emerald-700"
                  : "text-slate-900"
              }`}
            >
              {finding.value}
            </p>

            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              {finding.description}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-5 overflow-x-auto">
        <table aria-label="Optimized routing versus best static strategy" className="w-full whitespace-nowrap text-left text-[13px]">
          <thead className="border-b border-slate-200 text-xs text-slate-500">
            <tr>
              <th scope="col" className="pb-2 pr-5 font-medium">
                Metric
              </th>

              <th scope="col" className="pb-2 pr-5 text-right font-medium">
                {bestStatic.algorithm}
              </th>

              <th scope="col" className="pb-2 pr-5 text-right font-medium">
                Optimized
              </th>

              <th scope="col" className="pb-2 text-right font-medium">
                Difference
              </th>
            </tr>
          </thead>

          <tbody>
            {[
              {
                label: "Net contribution",
                baseline: formatCurrency(bestStatic.mean_profit),
                optimized: formatCurrency(optimized.mean_profit),
                difference: `${contributionDifference > 0 ? "+" : ""}${formatCurrency(contributionDifference)}`,
              },
              {
                label: "Approval rate",
                baseline: `${bestStatic.mean_approval.toFixed(2)}%`,
                optimized: `${optimized.mean_approval.toFixed(2)}%`,
                difference: `${signedNumber(approvalImprovement)} pp`,
              },
              {
                label: "Processing fees",
                baseline: formatCurrency(bestStatic.mean_fees),
                optimized: formatCurrency(optimized.mean_fees),
                difference: `${feeDifference > 0 ? "+" : ""}${formatCurrency(feeDifference)}`,
              },
              {
                label: "Average latency",
                baseline: `${bestStatic.mean_latency.toFixed(2)} ms`,
                optimized: `${optimized.mean_latency.toFixed(2)} ms`,
                difference: `${signedNumber(latencyDifference)} ms`,
              },
            ].map((row) => (
              <tr
                key={row.label}
                className="border-b border-slate-100 hover:bg-slate-50"
              >
                <td className="py-3 pr-5 text-slate-600">
                  {row.label}
                </td>

                <td className="py-3 pr-5 text-right tabular-nums text-slate-700">
                  {row.baseline}
                </td>

                <td className="py-3 pr-5 text-right font-medium tabular-nums text-slate-900">
                  {row.optimized}
                </td>

                <td className="py-3 text-right tabular-nums text-slate-700">
                  {row.difference}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-5 text-xs leading-relaxed text-slate-500">
        Financial totals are averaged per 1,000-attempt benchmark experiment. Compare contribution and approvals alongside fees and latency. These synthetic results do not establish real-world payment performance.
      </p>
    </section>
  );
}
