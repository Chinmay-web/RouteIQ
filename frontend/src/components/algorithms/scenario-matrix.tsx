"use client";

import { formatCurrency } from "@/lib/format";

export type ScenarioResult = {
  scenario: string;
  algorithm: string;
  profit: number;
};

type ScenarioMatrixProps = {
  results: ScenarioResult[];
  selected: string;
};

const scenarios = [
  { key: "stable", label: "Stable" },
  { key: "permanent", label: "Permanent" },
  { key: "temporary", label: "Temporary" },
  { key: "gradual", label: "Gradual" },
  { key: "recurring", label: "Recurring" },
];

const algorithms = [
  "Random",
  "Lowest Cost",
  "Highest Approval",
  "Expected Value",
  "Lifetime Average",
  "Original Sliding Window",
  "Optimized Sliding Window",
];

export default function ScenarioMatrix({
  results,
  selected,
}: ScenarioMatrixProps) {
  function getProfit(algorithm: string, scenario: string) {
    return results.find(
      (result) =>
        result.algorithm === algorithm &&
        result.scenario === scenario
    )?.profit;
  }

  function getBestProfit(scenario: string) {
    const values = results
      .filter((result) => result.scenario === scenario)
      .map((result) => result.profit);

    return values.length > 0
      ? Math.max(...values)
      : undefined;
  }

  function getCellStyle(
    profit: number | undefined,
    scenario: string
  ) {
    if (profit === undefined) return {};

    const values = results
      .filter((result) => result.scenario === scenario)
      .map((result) => result.profit);

    const min = Math.min(...values);
    const max = Math.max(...values);

    const intensity =
      max === min ? 0 : (profit - min) / (max - min);

    return {
      backgroundColor: `rgba(49, 88, 212, ${
        0.03 + intensity * 0.17
      })`,
    };
  }

  return (
    <section className="min-w-0 rounded-md border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-slate-900">
          Performance across operating scenarios
        </h2>

        <span className="text-xs text-slate-500">
          Mean net contribution
        </span>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full whitespace-nowrap text-[13px]">
          <thead>
            <tr className="border-b border-slate-200">
              <th
                scope="col"
                className="py-2.5 pr-5 text-left text-xs font-medium text-slate-600"
              >
                Routing strategy
              </th>

              {scenarios.map((scenario) => (
                <th
                  key={scenario.key}
                  scope="col"
                  className="px-4 py-2.5 text-right text-xs font-medium text-slate-600"
                >
                  {scenario.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {algorithms.map((algorithm) => (
              <tr
                key={algorithm}
                className="border-b border-slate-100 last:border-0"
              >
                <th
                  scope="row"
                  className={`py-2.5 pr-5 text-left font-medium ${
                    selected === algorithm
                      ? "text-[#3158d4]"
                      : "text-slate-700"
                  }`}
                >
                  {algorithm}
                </th>

                {scenarios.map((scenario) => {
                  const profit = getProfit(
                    algorithm,
                    scenario.key
                  );

                  const isBest =
                    profit !== undefined &&
                    profit === getBestProfit(scenario.key);

                  return (
                    <td
                      key={scenario.key}
                      style={getCellStyle(
                        profit,
                        scenario.key
                      )}
                      className={`border-2 border-white px-4 py-2.5 text-right tabular-nums ${
                        isBest
                          ? "font-semibold text-[#2446b5]"
                          : "text-slate-700"
                      }`}
                    >
                      {profit !== undefined
                        ? formatCurrency(profit)
                        : "—"}

                      {isBest && (
                        <span className="sr-only">
                          {" "}Highest mean contribution
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-500">
          100 benchmark runs per strategy and scenario.
          Bold values indicate the highest mean contribution in each scenario. Shading is relative within each column.
        </p>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>Lower</span>

          {[0.03, 0.07, 0.11, 0.15, 0.2].map(
            (opacity) => (
              <span
                key={opacity}
                className="h-3 w-5"
                style={{
                  backgroundColor: `rgba(49, 88, 212, ${opacity})`,
                }}
              />
            )
          )}

          <span>Higher</span>
        </div>
      </div>
    </section>
  );
}
