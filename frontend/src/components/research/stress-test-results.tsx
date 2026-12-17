"use client";

import { useState } from "react";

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

import type { BenchmarkRecord } from "@/lib/types";

import {
  formatCurrency,
  formatPercentage,
  formatLatency,
} from "@/lib/format";

type StressTestResultsProps = {
  records: BenchmarkRecord[];
};

type Metric =
  | "profit"
  | "approval_rate"
  | "fees"
  | "latency";

const metricOptions: {
  value: Metric;
  label: string;
}[] = [
  { value: "profit", label: "Mean contribution" },
  { value: "approval_rate", label: "Approval rate" },
  { value: "fees", label: "Processing fees" },
  { value: "latency", label: "Average latency" },
];

function formatMetric(value: number, metric: Metric) {
  if (metric === "approval_rate") {
    return formatPercentage(value);
  }

  if (metric === "latency") {
    return formatLatency(value);
  }

  return formatCurrency(value);
}

function formatScenario(scenario: string) {
  const normalized = scenario.replace(/_/g, " ");

  return (
    normalized.charAt(0).toUpperCase() +
    normalized.slice(1)
  );
}

function mean(values: number[]) {
  return (
    values.reduce((sum, value) => sum + value, 0) /
    values.length
  );
}

export default function StressTestResults({
  records,
}: StressTestResultsProps) {
  const [selectedScenario, setSelectedScenario] =
    useState("");

  const [metric, setMetric] =
    useState<Metric>("profit");

  if (records.length === 0) return null;

  const scenarios = [
    ...new Set(
      records.map((record) => record.scenario)
    ),
  ];

  const scenario =
    selectedScenario ||
    scenarios.find((item) =>
      item.toLowerCase().startsWith("permanent")
    ) ||
    scenarios[0];

  const scenarioRecords = records.filter(
    (record) => record.scenario === scenario
  );

  const algorithms = [
    ...new Set(
      scenarioRecords.map(
        (record) => record.algorithm
      )
    ),
  ];

  const summary = algorithms.map((algorithm) => {
    const runs = scenarioRecords.filter(
      (record) => record.algorithm === algorithm
    );

    return {
      algorithm,
      profit: mean(runs.map((run) => run.profit)),
      approval_rate: mean(
        runs.map((run) => run.approval_rate)
      ),
      fees: mean(runs.map((run) => run.fees)),
      latency: mean(runs.map((run) => run.latency)),
      experiments: runs.length,
    };
  });

  const lowerIsBetter =
    metric === "fees" || metric === "latency";

  const rankedResults = [...summary].sort(
    (a, b) =>
      lowerIsBetter
        ? a[metric] - b[metric]
        : b[metric] - a[metric]
  );

  const winner = rankedResults[0];

  if (!winner) return null;

  const contributionWinner = [...summary].sort(
    (a, b) => b.profit - a.profit
  )[0];

  const chartData = rankedResults.map((item) => ({
    algorithm: item.algorithm,
    value: item[metric],
  }));

  const metricLabel =
    metricOptions.find(
      (option) => option.value === metric
    )?.label ?? metric;

  const seedCount = new Set(
    scenarioRecords.map((record) => record.seed)
  ).size;

  return (
    <section className="min-w-0 bg-white p-5 sm:p-6">
      <h2 className="text-base font-semibold text-slate-900">
        Multi-scenario stress testing
      </h2>

      <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
        Compare routing strategies across different
        processor conditions using controlled synthetic
        experiments.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="stress-scenario"
            className="text-xs font-medium text-slate-600"
          >
            Operating scenario
          </label>

          <select
            id="stress-scenario"
            value={scenario}
            onChange={(event) =>
              setSelectedScenario(event.target.value)
            }
            className="mt-2 w-full rounded-[4px] border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-700"
          >
            {scenarios.map((item) => (
              <option key={item} value={item}>
                {formatScenario(item)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="stress-metric"
            className="text-xs font-medium text-slate-600"
          >
            Performance metric
          </label>

          <select
            id="stress-metric"
            value={metric}
            onChange={(event) =>
              setMetric(event.target.value as Metric)
            }
            className="mt-2 w-full rounded-[4px] border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-700"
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
      </div>

      <div className="mt-5 overflow-x-auto">
        <div className="min-w-[540px]" style={{ height: Math.max(190, chartData.length * 39 + 40) }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{
              top: 10,
              right: 20,
              bottom: 10,
              left: 10,
            }}
          >
            <CartesianGrid
              horizontal={false}
              stroke="#e2e8f0"
            />

            <XAxis
              type="number"
              domain={
                metric === "approval_rate"
                  ? [0, 100]
                  : [0, "auto"]
              }
              tick={{
                fontSize: 11,
                fill: "#64748b",
              }}
              tickFormatter={(value) => {
                if (metric === "approval_rate") {
                  return `${value}%`;
                }

                if (metric === "latency") {
                  return `${value} ms`;
                }

                return `$${new Intl.NumberFormat(
                  "en-US",
                  {
                    notation: "compact",
                    maximumFractionDigits: 1,
                  }
                ).format(value)}`;
              }}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              type="category"
              dataKey="algorithm"
              width={180}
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
                metricLabel,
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
              {chartData.map((item) => (
                <Cell
                  key={item.algorithm}
                  fill={
                    item.algorithm ===
                    "Optimized Sliding Window"
                      ? "#3158d4"
                      : "#94a3b8"
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-5 bg-slate-50 p-4 sm:grid-cols-2">
        <div>
          <p className="text-xs text-slate-500">
            {lowerIsBetter ? "Lowest selected metric" : "Highest selected metric"}
          </p>

          <p className="mt-2 text-lg font-semibold text-slate-900">
            {winner.algorithm}
          </p>

          <p className="mt-1 text-sm tabular-nums text-slate-600">
            {formatMetric(winner[metric], metric)}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-500">
            Highest mean contribution
          </p>

          <p className="mt-2 text-lg font-semibold text-slate-900">
            {contributionWinner.algorithm}
          </p>

          <p className="mt-1 text-sm tabular-nums text-slate-600">
            {formatCurrency(contributionWinner.profit)}
          </p>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table aria-label="Strategy performance metrics" className="w-full whitespace-nowrap text-left text-[13px]">
          <thead className="border-b border-slate-200 text-xs text-slate-500">
            <tr>
              {[
                "Rank",
                "Strategy",
                "Contribution",
                "Approval",
                "Fees",
                "Latency",
              ].map((heading, index) => (
                <th
                  key={heading}
                  scope="col"
                  className={`pb-2 pr-5 font-medium ${
                    index > 1 ? "text-right" : ""
                  }`}
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rankedResults.map((item, index) => (
              <tr
                key={item.algorithm}
                className="border-b border-slate-100 hover:bg-slate-50"
              >
                <td className="py-3 pr-5 tabular-nums text-slate-500">
                  {index + 1}
                </td>

                <td
                  className={`py-3 pr-5 font-medium ${
                    item.algorithm ===
                    "Optimized Sliding Window"
                      ? "text-blue-700"
                      : "text-slate-900"
                  }`}
                >
                  {item.algorithm}
                </td>

                {[
                  formatCurrency(item.profit),
                  formatPercentage(item.approval_rate),
                  formatCurrency(item.fees),
                  formatLatency(item.latency),
                ].map((value, cellIndex) => (
                  <td
                    key={cellIndex}
                    className="py-3 pr-5 text-right tabular-nums text-slate-700"
                  >
                    {value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-5 text-xs leading-relaxed text-slate-500">
        Results are averaged across {seedCount} random
        seeds for the selected scenario. Strategies are
        ranked by {metricLabel.toLowerCase()}, with
        fees and latency sorted from lowest to highest. Lower fees may reflect fewer approvals. Blue identifies the optimized strategy, not necessarily the winning strategy.
      </p>
    </section>
  );
}
