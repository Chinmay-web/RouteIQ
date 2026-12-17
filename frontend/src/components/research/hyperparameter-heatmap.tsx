"use client";

import { useState } from "react";

import type { HyperparameterRecord } from "@/lib/types";

import {
  formatCurrency,
  formatPercentage,
} from "@/lib/format";

type HyperparameterHeatmapProps = {
  records: HyperparameterRecord[];
};

type Metric =
  | "mean_profit"
  | "mean_approval"
  | "std_profit";

const metricOptions: {
  value: Metric;
  label: string;
}[] = [
  {
    value: "mean_profit",
    label: "Mean contribution",
  },
  {
    value: "mean_approval",
    label: "Mean approval rate",
  },
  {
    value: "std_profit",
    label: "Contribution variability",
  },
];

export default function HyperparameterHeatmap({
  records,
}: HyperparameterHeatmapProps) {
  const [metric, setMetric] =
    useState<Metric>("mean_profit");

  if (records.length === 0) return null;

  const epsilonValues = [
    ...new Set(records.map((record) => record.epsilon)),
  ].sort((a, b) => a - b);

  const windowSizes = [
    ...new Set(
      records.map((record) => record.window_size)
    ),
  ].sort((a, b) => a - b);

  const selectedConfig = [...records].sort(
    (a, b) => b.mean_profit - a.mean_profit
  )[0];

  const values = records.map(
    (record) => record[metric]
  );

  const minimum = Math.min(...values);
  const maximum = Math.max(...values);

  function getIntensity(value: number) {
    if (maximum === minimum) return 0.5;

    const normalized =
      (value - minimum) / (maximum - minimum);

    return metric === "std_profit"
      ? 1 - normalized
      : normalized;
  }

  function formatValue(value: number) {
    return metric === "mean_approval"
      ? formatPercentage(value)
      : formatCurrency(value);
  }

  return (
    <section className="min-w-0 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-base font-semibold text-slate-900">
          Hyperparameter optimization
        </h2>

        <select
          aria-label="Hyperparameter metric"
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
        Grid search across exploration rates and sliding
        window sizes, evaluated using post-disruption
        performance across 30 random seeds per
        configuration.
      </p>

      <div className="mt-5 overflow-x-auto">
        <table aria-label="Hyperparameter grid by exploration rate and sliding window size" className="w-full min-w-[550px] table-fixed border-separate border-spacing-1 text-center">
          <thead>
            <tr>
              <th scope="col" className="w-[100px] pb-3 text-xs font-medium text-slate-500">
                Exploration rate
              </th>

              {windowSizes.map((windowSize) => (
                <th
                  key={windowSize}
                  scope="col"
                  className="pb-3 text-xs font-medium text-slate-600"
                >
                  {windowSize}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {epsilonValues.map((epsilon) => (
              <tr key={epsilon}>
                <th
                  scope="row"
                  className="pr-3 text-right text-xs font-medium tabular-nums text-slate-600"
                >
                  {epsilon.toFixed(2)}
                </th>

                {windowSizes.map((windowSize) => {
                  const record = records.find(
                    (item) =>
                      item.epsilon === epsilon &&
                      item.window_size === windowSize
                  );

                  if (!record) {
                    return (
                      <td
                        key={windowSize}
                        className="h-[52px] bg-slate-50 text-xs text-slate-400"
                      >
                        —
                      </td>
                    );
                  }

                  const intensity = getIntensity(
                    record[metric]
                  );

                  const opacity =
                    0.06 + intensity * 0.34;

                  const isSelected =
                    epsilon === selectedConfig.epsilon &&
                    windowSize === selectedConfig.window_size;

                  return (
                    <td
                      key={windowSize}
                      aria-label={`${formatValue(record[metric])}${isSelected ? ", selected configuration" : ""}`}
                      title={`Exploration: ${epsilon}, Window: ${windowSize}, Value: ${formatValue(record[metric])}`}
                      style={{
                        backgroundColor: `rgba(49, 88, 212, ${opacity})`,
                        color: "#111827",
                        outline: isSelected
                          ? "2px solid #111827"
                          : "none",
                        outlineOffset: "-2px",
                      }}
                      className="h-[52px] px-2 text-xs font-medium tabular-nums"
                    >
                      {formatValue(record[metric])}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>

        <p className="mt-3 text-center text-xs text-slate-500">
          Sliding window size
        </p>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">
            Less favorable
          </span>

          <div className="flex gap-px">
            {[0.06, 0.145, 0.23, 0.315, 0.4].map(
              (opacity) => (
                <div
                  key={opacity}
                  className="h-3 w-5"
                  style={{
                    backgroundColor: `rgba(49, 88, 212, ${opacity})`,
                  }}
                />
              )
            )}
          </div>

          <span className="text-xs text-slate-500">
            More favorable
          </span>
        </div>

        <span className="text-xs text-slate-500">
          Outlined cell: selected configuration
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 bg-slate-50 p-4 sm:grid-cols-3">
        <div>
          <p className="text-xs text-slate-500">
            Selected exploration rate
          </p>

          <p className="mt-2 text-2xl font-semibold tabular-nums text-slate-900">
            {selectedConfig.epsilon.toFixed(2)}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-500">
            Selected window size
          </p>

          <p className="mt-2 text-2xl font-semibold tabular-nums text-slate-900">
            {selectedConfig.window_size}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-500">
            Mean post-disruption contribution
          </p>

          <p className="mt-2 text-2xl font-semibold tabular-nums text-slate-900">
            {formatCurrency(selectedConfig.mean_profit)}
          </p>
        </div>
      </div>

      <p className="mt-5 text-xs leading-relaxed text-slate-500">
        The selected configuration maximizes mean
        contribution within the tested parameter grid.
        Parameter selection was performed before evaluation
        on held-out random seeds.
      </p>
    </section>
  );
}
