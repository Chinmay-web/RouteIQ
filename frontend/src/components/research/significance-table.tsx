"use client";

import { useState } from "react";

import type {
  AdaptiveSignificanceRecord,
  StaticSignificanceRecord,
} from "@/lib/types";

import { formatCurrency } from "@/lib/format";

type SignificanceTableProps = {
  adaptiveRecords: AdaptiveSignificanceRecord[];
  staticRecords: StaticSignificanceRecord[];
};

type ComparisonType = "adaptive" | "static";

type SignificanceRow = {
  scenario: string;
  baseline: string;
  difference: number;
  tStatistic: number;
  pValue: number;
  significant: boolean;
};

function formatScenario(scenario: string) {
  const normalized = scenario.replace(/_/g, " ");

  return (
    normalized.charAt(0).toUpperCase() +
    normalized.slice(1)
  );
}

function formatPValue(value: number) {
  if (value === 0) return "0 (reported)";

  if (value < 0.001) {
    return value.toExponential(2);
  }

  return value.toFixed(4);
}

function getOutcome(row: SignificanceRow) {
  if (!row.significant) {
    return "Inconclusive";
  }

  return row.difference > 0
    ? "Improvement"
    : "Underperformance";
}

function getOutcomeColor(outcome: string) {
  if (outcome === "Improvement") {
    return "text-emerald-700";
  }

  if (outcome === "Underperformance") {
    return "text-red-700";
  }

  return "text-slate-500";
}

export default function SignificanceTable({
  adaptiveRecords,
  staticRecords,
}: SignificanceTableProps) {
  const [comparisonType, setComparisonType] =
    useState<ComparisonType>("static");

  const [scenarioFilter, setScenarioFilter] =
    useState("all");

  const adaptiveRows: SignificanceRow[] =
    adaptiveRecords.map((record) => ({
      scenario: record.scenario,
      baseline: record.baseline,
      difference: record.mean_improvement,
      tStatistic: record.t_statistic,
      pValue: record.p_value,
      significant: record.significant,
    }));

  const staticRows: SignificanceRow[] =
    staticRecords.map((record) => ({
      scenario: record.scenario,
      baseline: record.baseline,
      difference: record.mean_difference,
      tStatistic: record.t_statistic,
      pValue: record.p_value,
      significant: record.significant,
    }));

  const rows =
    comparisonType === "adaptive"
      ? adaptiveRows
      : staticRows;

  const adjustedAlpha =
    comparisonType === "adaptive"
      ? 0.005
      : 0.0025;

  const scenarios = [
    ...new Set(rows.map((row) => row.scenario)),
  ];

  const filteredRows = rows.filter(
    (row) =>
      scenarioFilter === "all" ||
      row.scenario === scenarioFilter
  );

  const improvements = rows.filter(
    (row) => getOutcome(row) === "Improvement"
  ).length;

  const underperformance = rows.filter(
    (row) => getOutcome(row) === "Underperformance"
  ).length;

  const inconclusive = rows.filter(
    (row) => getOutcome(row) === "Inconclusive"
  ).length;

  const outcomes = [
    {
      label: "Significant improvement",
      count: improvements,
      color: "#16835d",
    },
    {
      label: "Significant underperformance",
      count: underperformance,
      color: "#c24141",
    },
    {
      label: "Inconclusive",
      count: inconclusive,
      color: "#94a3b8",
    },
  ];

  function changeComparison(type: ComparisonType) {
    setComparisonType(type);
    setScenarioFilter("all");
  }

  return (
    <section className="min-w-0 bg-white p-5 sm:p-6">
      <h2 className="text-base font-semibold text-slate-900">
        Statistical significance
      </h2>

      <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
        Paired t-tests evaluate contribution differences
        between Optimized Sliding Window and alternative
        routing strategies using shared random seeds.
        Bonferroni corrections account for multiple
        comparisons within each test family.
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200">
        <div className="flex gap-6">
          {[
            {
              value: "static" as const,
              label: `Static (${staticRows.length})`,
            },
            {
              value: "adaptive" as const,
              label: `Adaptive (${adaptiveRows.length})`,
            },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={
                comparisonType === option.value
              }
              onClick={() =>
                changeComparison(option.value)
              }
              className={`border-b-2 pb-3 text-[13px] font-medium ${
                comparisonType === option.value
                  ? "border-blue-700 text-blue-700"
                  : "border-transparent text-slate-500 hover:text-slate-900"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <select
          aria-label="Filter significance results by scenario"
          value={scenarioFilter}
          onChange={(event) =>
            setScenarioFilter(event.target.value)
          }
          className="mb-2 rounded-[4px] border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-700"
        >
          <option value="all">All scenarios</option>

          {scenarios.map((scenario) => (
            <option key={scenario} value={scenario}>
              {formatScenario(scenario)}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {outcomes.map((outcome) => (
          <div key={outcome.label}>
            <p
              className="text-2xl font-semibold tabular-nums"
              style={{ color: outcome.color }}
            >
              {outcome.count}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              {outcome.label}
            </p>
          </div>
        ))}
      </div>

      <div
        className="mt-3 flex h-2 overflow-hidden bg-slate-100"
        aria-hidden="true"
      >
        {outcomes.map((outcome) => (
          <div
            key={outcome.label}
            style={{
              width: `${
                rows.length
                  ? (outcome.count / rows.length) * 100
                  : 0
              }%`,
              backgroundColor: outcome.color,
            }}
          />
        ))}
      </div>

      <p className="mt-5 text-xs text-slate-500">
        {comparisonType === "adaptive"
          ? "One-sided paired t-tests"
          : "Two-sided paired t-tests"}
        {" · "}
        Adjusted α: {adjustedAlpha} · Summary covers all {rows.length} comparisons
      </p>

      <div className="mt-5 overflow-x-auto">
        <table aria-label="Paired t-test results" className="w-full whitespace-nowrap text-left text-[13px]">
          <thead className="border-b border-slate-200 text-xs text-slate-500">
            <tr>
              {[
                "Scenario",
                "Baseline",
                "Contribution difference",
                "t-statistic",
                "p-value",
                "Outcome",
              ].map((heading, index) => (
                <th
                  key={heading}
                  scope="col"
                  className={`pb-2 pr-5 font-medium ${
                    index >= 2 && index <= 4
                      ? "text-right"
                      : ""
                  }`}
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {filteredRows.map((row) => {
              const outcome = getOutcome(row);

              return (
                <tr
                  key={`${row.scenario}-${row.baseline}`}
                  className="border-b border-slate-100 hover:bg-slate-50"
                >
                  <td className="py-3 pr-5 text-slate-600">
                    {formatScenario(row.scenario)}
                  </td>

                  <td className="py-3 pr-5 font-medium text-slate-900">
                    {row.baseline}
                  </td>

                  <td className="py-3 pr-5 text-right tabular-nums text-slate-700">
                    {row.difference > 0 ? "+" : ""}
                    {formatCurrency(row.difference)}
                  </td>

                  <td className="py-3 pr-5 text-right tabular-nums text-slate-700">
                    {row.tStatistic.toFixed(3)}
                  </td>

                  <td className="py-3 pr-5 text-right tabular-nums text-slate-700">
                    {formatPValue(row.pValue)}
                  </td>

                  <td
                    className={`py-3 pr-5 font-medium ${getOutcomeColor(
                      outcome
                    )}`}
                  >
                    {outcome}
                  </td>
                </tr>
              );
            })}

            {filteredRows.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="py-8 text-center text-slate-500"
                >
                  No comparisons available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="mt-5 text-xs leading-relaxed text-slate-500">
        A p-value reported as zero is preserved as reported; it may reflect numerical precision rather than an exact zero. Statistical significance does not establish
        practical importance or real-world performance.
        An inconclusive result does not establish
        equivalence between strategies. Static comparisons
        are exploratory because benchmark outcomes were
        examined before significance testing.
      </p>
    </section>
  );
}
