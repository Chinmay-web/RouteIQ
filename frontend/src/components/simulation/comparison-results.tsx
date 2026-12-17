"use client";

import { useState } from "react";
import { Play } from "lucide-react";

import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { runComparison } from "@/lib/api";

import type {
  SimulationConfig,
  ComparisonResponse,
} from "@/lib/types";

import {
  formatCurrency,
  formatPercentage,
  formatLatency,
  formatNumber,
} from "@/lib/format";

import {
  algorithms,
  scenarios,
  isValidConfig,
} from "./simulation-config";

type ComparisonResultsProps = {
  config: SimulationConfig;
  disabled?: boolean;
};

type Metric =
  | "total_profit"
  | "approval_rate"
  | "total_fees"
  | "average_latency";

const metricOptions: {
  value: Metric;
  label: string;
}[] = [
  { value: "total_profit", label: "Net contribution" },
  { value: "approval_rate", label: "Approval rate" },
  { value: "total_fees", label: "Processing fees" },
  { value: "average_latency", label: "Average latency" },
];

function formatMetric(value: number, metric: Metric) {
  switch (metric) {
    case "approval_rate":
      return formatPercentage(value);

    case "average_latency":
      return formatLatency(value);

    default:
      return formatCurrency(value);
  }
}

export default function ComparisonResults({
  config,
  disabled = false,
}: ComparisonResultsProps) {
  const [selected, setSelected] =
    useState<string[]>([...algorithms]);

  const [result, setResult] =
    useState<ComparisonResponse | null>(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const [metric, setMetric] =
    useState<Metric>("total_profit");

  function toggleAlgorithm(algorithm: string) {
    setSelected((current) =>
      current.includes(algorithm)
        ? current.filter((item) => item !== algorithm)
        : [...current, algorithm]
    );
  }

  async function executeComparison() {
    if (
      selected.length === 0 ||
      !isValidConfig(config) ||
      loading ||
      disabled
    ) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await runComparison({
        algorithms: selected,
        scenario: config.scenario,
        n: config.n,
        seed: config.seed,
      });

      setResult(response);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Comparison failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const rankedResults = result
    ? [...result.comparison].sort(
        (a, b) => a.rank - b.rank
      )
    : [];

  const winner = rankedResults.find(
    (item) => item.algorithm === result?.winner
  );

  const lowerIsBetter =
    metric === "total_fees" ||
    metric === "average_latency";

  const chartData = rankedResults
    .map((item) => ({
      algorithm: item.algorithm,
      value: item.metrics[metric],
    }))
    .sort((a, b) =>
      lowerIsBetter
        ? a.value - b.value
        : b.value - a.value
    );

  const scenarioLabel = scenarios.find(
    (item) =>
      item.value === result?.configuration.scenario
  )?.label;

  return (
    <section className="min-w-0 space-y-5">
      <div className="rounded-[5px] bg-white p-5">
        <h2 className="text-[15px] font-semibold text-slate-900">
          Strategy comparison
        </h2>

        <p className="mt-2 text-[13px] text-slate-600">
          Evaluate routing strategies using the same
          transaction count, scenario and random seed.
        </p>

        <div className="mt-5 flex items-center justify-between">
          <span className="text-[13px] font-medium text-slate-700">
            Routing strategies
          </span>

          <button
            type="button"
            disabled={loading || disabled}
            onClick={() =>
              setSelected(
                selected.length === algorithms.length
                  ? []
                  : [...algorithms]
              )
            }
            className="text-xs font-medium text-[#3158d4] hover:underline disabled:opacity-50"
          >
            {selected.length === algorithms.length
              ? "Deselect all"
              : "Select all"}
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {algorithms.map((algorithm) => (
            <label
              key={algorithm}
              className="flex cursor-pointer items-center gap-3 text-[13px] text-slate-700"
            >
              <input
                type="checkbox"
                checked={selected.includes(algorithm)}
                disabled={loading || disabled}
                onChange={() =>
                  toggleAlgorithm(algorithm)
                }
                className="h-4 w-4 accent-[#3158d4]"
              />

              {algorithm}
            </label>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
          <span className="text-xs text-slate-500">
            {selected.length} of {algorithms.length}{" "}
            strategies selected
          </span>

          <button
            type="button"
            onClick={executeComparison}
            disabled={
              loading ||
              disabled ||
              selected.length === 0 ||
              !isValidConfig(config)
            }
            className="flex items-center justify-center gap-2 rounded-[4px] bg-[#3158d4] px-5 py-3 text-sm font-medium text-white hover:bg-[#2849b5] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Play size={15} />

            {loading
              ? "Running comparison..."
              : "Run comparison"}
          </button>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-4 text-sm text-red-600"
          >
            {error}
          </p>
        )}
      </div>

      {result && (
        <>
          <div className="rounded-[5px] bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-[13px] text-slate-500">
                  Highest net contribution
                </p>

                <h3 className="mt-2 text-xl font-semibold text-slate-900">
                  {result.winner}
                </h3>

                <p className="mt-2 text-xs text-slate-500">
                  {scenarioLabel} ·{" "}
                  {formatNumber(result.configuration.n)}{" "}
                  transactions · Seed{" "}
                  {result.configuration.seed}
                </p>
              </div>

              {winner && (
                <p className="text-[28px] font-semibold tabular-nums text-emerald-700">
                  {formatCurrency(
                    winner.metrics.total_profit
                  )}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-[5px] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h3 className="text-[15px] font-semibold text-slate-900">
                Comparative performance
              </h3>

              <select
                aria-label="Comparison metric"
                value={metric}
                onChange={(event) =>
                  setMetric(event.target.value as Metric)
                }
                className="rounded-[4px] border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-700"
              >
                {metricOptions.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto">
            <div
              className="mt-5 min-w-[540px]"
              style={{
                height: Math.max(
                  180,
                  chartData.length * 40 + 40
                ),
              }}
            >
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <BarChart
                  data={chartData}
                  layout="vertical"
                  margin={{
                    top: 5,
                    right: 20,
                    bottom: 5,
                    left: 10,
                  }}
                >
                  <CartesianGrid
                    horizontal={false}
                    stroke="#e2e8f0"
                  />

                  <XAxis
                    type="number"
                    tick={{
                      fontSize: 11,
                      fill: "#64748b",
                    }}
                    domain={metric === "approval_rate" ? [0, 100] : [0, "auto"]}
                    tickFormatter={(value) => {
                      const compact = new Intl.NumberFormat("en-US", {
                        notation: "compact",
                        maximumFractionDigits: 1,
                      }).format(value);
                      if (metric === "approval_rate") return `${value}%`;
                      if (metric === "average_latency") return `${value} ms`;
                      return `$${compact}`;
                    }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    type="category"
                    dataKey="algorithm"
                    width={165}
                    tick={{
                      fontSize: 11,
                      fill: "#475569",
                    }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    formatter={(value) => [
                      formatMetric(Number(value), metric),
                      metricOptions.find(
                        (option) =>
                          option.value === metric
                      )?.label ?? metric,
                    ]}
                    contentStyle={{
                      border: "1px solid #e2e8f0",
                      borderRadius: 4,
                      fontSize: 12,
                    }}
                  />

                  <Bar
                    dataKey="value"
                    barSize={22}
                    isAnimationActive={false}
                  >
                    {chartData.map((item, index) => (
                      <Cell
                        key={item.algorithm}
                        fill={
                          index === 0
                            ? "#3158d4"
                            : "#cbd5e1"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            </div>

            <p className="mt-3 text-xs text-slate-500">
              {lowerIsBetter
                ? "Lower values are preferable for this metric."
                : "Higher values are preferable for this metric."}
            </p>
          </div>

          <div className="rounded-[5px] bg-white p-5">
            <h3 className="text-[15px] font-semibold text-slate-900">
              Strategy rankings
            </h3>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full whitespace-nowrap text-left text-[13px]">
                <thead className="border-b border-slate-200 text-xs text-slate-500">
                  <tr>
                    <th className="pb-2.5 pr-5 font-medium">
                      Rank
                    </th>
                    <th className="pb-2.5 pr-5 font-medium">
                      Strategy
                    </th>
                    <th className="pb-2.5 pr-5 text-right font-medium">
                      Contribution
                    </th>
                    <th className="pb-2.5 pr-5 text-right font-medium">
                      Approval
                    </th>
                    <th className="pb-2.5 pr-5 text-right font-medium">
                      Fees
                    </th>
                    <th className="pb-3 text-right font-medium">
                      Latency
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {rankedResults.map((item) => (
                    <tr
                      key={item.algorithm}
                      className="border-b border-slate-100"
                    >
                      <td className="py-2.5 pr-5 text-slate-500">
                        {item.rank}
                      </td>

                      <td className="py-2.5 pr-5 font-medium text-slate-900">
                        {item.algorithm}
                      </td>

                      <td
                        className={`py-2.5 pr-5 text-right font-medium tabular-nums ${
                          item.algorithm === result.winner
                            ? "text-emerald-700"
                            : "text-slate-900"
                        }`}
                      >
                        {formatCurrency(
                          item.metrics.total_profit
                        )}
                      </td>

                      <td className="py-2.5 pr-5 text-right tabular-nums text-slate-700">
                        {formatPercentage(
                          item.metrics.approval_rate
                        )}
                      </td>

                      <td className="py-2.5 pr-5 text-right tabular-nums text-slate-700">
                        {formatCurrency(
                          item.metrics.total_fees
                        )}
                      </td>

                      <td className="py-2.5 text-right tabular-nums text-slate-700">
                        {formatLatency(
                          item.metrics.average_latency
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-5 text-xs leading-relaxed text-slate-500">
              Rankings are based on net contribution.
              Results represent one simulated experiment
              and do not establish general superiority
              across all operating conditions.
            </p>
          </div>
        </>
      )}
    </section>
  );
}
