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

import type { ValidationRecord } from "@/lib/types";

import {
  formatCurrency,
  formatPercentage,
  formatLatency,
} from "@/lib/format";

type ValidationChartProps = {
  records: ValidationRecord[];
};

type Metric =
  | "profit"
  | "approval"
  | "fees"
  | "latency"
  | "std";

const metricOptions: {
  value: Metric;
  label: string;
}[] = [
  { value: "profit", label: "Mean contribution" },
  { value: "approval", label: "Approval rate" },
  { value: "fees", label: "Processing fees" },
  { value: "latency", label: "Average latency" },
  { value: "std", label: "Contribution variability" },
];

function mean(values: number[]) {
  return (
    values.reduce((sum, value) => sum + value, 0) /
    values.length
  );
}

function standardDeviation(values: number[]) {
  if (values.length < 2) return 0;

  const average = mean(values);

  const variance =
    values.reduce(
      (sum, value) =>
        sum + Math.pow(value - average, 2),
      0
    ) /
    (values.length - 1);

  return Math.sqrt(variance);
}

function formatMetric(value: number, metric: Metric) {
  if (metric === "approval") {
    return formatPercentage(value);
  }

  if (metric === "latency") {
    return formatLatency(value);
  }

  return formatCurrency(value);
}

export default function ValidationChart({
  records,
}: ValidationChartProps) {
  const [metric, setMetric] =
    useState<Metric>("profit");

  if (records.length === 0) return null;

  const algorithmNames = [
    ...new Set(
      records.map((record) => record.algorithm)
    ),
  ];

  const seedCount = new Set(
    records.map((record) => record.seed)
  ).size;

  const summary = algorithmNames
    .map((algorithm) => {
      const runs = records.filter(
        (record) => record.algorithm === algorithm
      );

      return {
        algorithm,
        profit: mean(runs.map((run) => run.profit)),
        approval: mean(
          runs.map((run) => run.approval_rate)
        ),
        fees: mean(runs.map((run) => run.fees)),
        latency: mean(runs.map((run) => run.latency)),
        std: standardDeviation(
          runs.map((run) => run.profit)
        ),
      };
    })
    .sort((a, b) => b.profit - a.profit);

  const optimized = summary.find(
    (item) =>
      item.algorithm === "Optimized Sliding Window"
  );

  const original = summary.find(
    (item) =>
      item.algorithm === "Original Sliding Window"
  );

  const lifetime = summary.find(
    (item) => item.algorithm === "Lifetime Average"
  );

  if (!optimized || !original || !lifetime) {
    return null;
  }

  const lifetimeImprovement =
    ((optimized.profit - lifetime.profit) /
      lifetime.profit) *
    100;

  const originalImprovement =
    ((optimized.profit - original.profit) /
      original.profit) *
    100;

  const variabilityReduction =
    ((lifetime.std - optimized.std) /
      lifetime.std) *
    100;

  const chartData = [...summary]
    .sort((a, b) =>
      metric === "fees" || metric === "latency" || metric === "std"
        ? a[metric] - b[metric]
        : b[metric] - a[metric]
    )
    .map((item) => ({
      algorithm: item.algorithm,
      value: item[metric],
    }));

  return (
    <section className="min-w-0 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-base font-semibold text-slate-900">
          Held-out validation
        </h2>

        <select
          aria-label="Validation metric"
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

      <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
        Evaluation across {seedCount} previously unused
        random seeds, measuring performance during the
        post-disruption portion of each experiment.
      </p>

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
                metric === "approval"
                  ? [0, 100]
                  : [0, "auto"]
              }
              tick={{
                fontSize: 11,
                fill: "#64748b",
              }}
              tickFormatter={(value) => {
                if (metric === "approval") {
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
                metricOptions.find(
                  (option) => option.value === metric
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

      <p className="mt-2 text-xs text-slate-500">Blue: Optimized Sliding Window. Chart ordered by the selected metric; lower fees may also reflect fewer approvals.</p>

      <div className="mt-4 grid grid-cols-1 gap-5 bg-slate-50 p-4 md:grid-cols-3">
        {[
          {
            label: "Contribution vs. Lifetime Average",
            value: lifetimeImprovement,
          },
          {
            label: "Contribution vs. Original Sliding Window",
            value: originalImprovement,
          },
          {
            label: "Variability reduction vs. Lifetime Average",
            value: variabilityReduction,
          },
        ].map((item) => (
          <div key={item.label}>
            <p
              className={`text-[28px] font-semibold tabular-nums ${
                item.value > 0
                  ? "text-emerald-700"
                  : "text-slate-900"
              }`}
            >
              {item.value > 0 ? "+" : ""}
              {item.value.toFixed(2)}%
            </p>

            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              {item.label}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-5 overflow-x-auto">
        <table aria-label="Strategy performance metrics" className="w-full whitespace-nowrap text-left text-[13px]">
          <thead className="border-b border-slate-200 text-xs text-slate-500">
            <tr>
              {[
                "Strategy",
                "Mean contribution",
                "Approval",
                "Fees",
                "Latency",
                "Contribution SD",
              ].map((heading, index) => (
                <th
                  key={heading}
                  scope="col"
                  className={`pb-2 pr-5 font-medium ${
                    index > 0 ? "text-right" : ""
                  }`}
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {summary.map((item) => (
              <tr
                key={item.algorithm}
                className="border-b border-slate-100 hover:bg-slate-50"
              >
                <td className="py-3 pr-5 font-medium text-slate-900">
                  {item.algorithm}
                </td>

                {[
                  formatCurrency(item.profit),
                  formatPercentage(item.approval),
                  formatCurrency(item.fees),
                  formatLatency(item.latency),
                  formatCurrency(item.std),
                ].map((value, index) => (
                  <td
                    key={index}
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
        Validation uses random seeds excluded from
        hyperparameter selection. The synthetic transaction
        dataset and disruption scenario remain unchanged.
        Results demonstrate robustness to unseen random
        outcomes, rather than generalization to real-world
        payment environments.
      </p>
    </section>
  );
}
