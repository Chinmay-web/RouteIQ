"use client";

import { useMemo } from "react";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import { scenarios } from "./simulation-config";

type ScenarioPreviewProps = {
  scenario: string;
  n: number;
};

function getProcessorCApproval(
  index: number,
  totalTransactions: number,
  scenario: string
) {
  const progress = index / totalTransactions;

  switch (scenario) {
    case "permanent_disruption":
      return progress >= 0.5 ? 65 : 98;

    case "temporary_disruption":
      return progress >= 0.3 && progress < 0.7
        ? 65
        : 98;

    case "gradual_degradation":
      if (progress >= 0.8) return 65;

      if (progress >= 0.3) {
        const degradation = (progress - 0.3) / 0.5;

        return 98 - 33 * degradation;
      }

      return 98;

    case "recurring_disruptions":
      return (
        (progress >= 0.2 && progress < 0.35) ||
        (progress >= 0.55 && progress < 0.75)
      )
        ? 65
        : 98;

    default:
      return 98;
  }
}

export default function ScenarioPreview({
  scenario,
  n,
}: ScenarioPreviewProps) {
  const validCount =
    Number.isInteger(n) && n >= 1 && n <= 10000;

  const data = useMemo(() => {
    if (!validCount) return [];

    return Array.from({ length: n }, (_, index) => ({
      index,
      A: 96,
      B: 92,
      C: getProcessorCApproval(index, n, scenario),
    }));
  }, [scenario, n, validCount]);

  const selectedScenario = scenarios.find(
    (item) => item.value === scenario
  );

  return (
    <section className="min-w-0 rounded-[5px] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[15px] font-semibold text-slate-900">
          Scenario preview
        </h2>

        <span className="text-xs text-slate-500">
          Configured approval probability
        </span>
      </div>

      <p className="mt-3 text-[13px] leading-relaxed text-slate-600">
        {selectedScenario?.description}
      </p>

      {validCount ? (
        <div className="mt-5 h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{
                top: 10,
                right: 15,
                bottom: 10,
                left: 0,
              }}
            >
              <CartesianGrid
                vertical={false}
                stroke="#e2e8f0"
              />

              <XAxis
                dataKey="index"
                type="number"
                domain={[0, Math.max(1, n - 1)]}
                tickCount={6}
                allowDecimals={false}
                tickFormatter={(value) =>
                  value.toLocaleString("en-US")
                }
                tick={{
                  fontSize: 11,
                  fill: "#64748b",
                }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                domain={[60, 100]}
                ticks={[60, 70, 80, 90, 100]}
                tickFormatter={(value) => `${value}%`}
                tick={{
                  fontSize: 11,
                  fill: "#64748b",
                }}
                axisLine={false}
                tickLine={false}
                width={45}
              />

              <Tooltip
                labelFormatter={(value) =>
                  `Transaction index ${Number(value).toLocaleString()}`
                }
                formatter={(value) =>
                  `${Number(value).toFixed(2)}%`
                }
                contentStyle={{
                  border: "1px solid #e2e8f0",
                  borderRadius: 4,
                  fontSize: 12,
                }}
              />

              <Legend
                wrapperStyle={{
                  fontSize: 12,
                  paddingTop: 15,
                }}
              />

              <Line
                type="linear"
                dataKey="A"
                name="Processor A"
                stroke="#3158d4"
                strokeWidth={2}
                dot={n === 1}
                isAnimationActive={false}
              />

              <Line
                type="linear"
                dataKey="B"
                name="Processor B"
                stroke="#64748b"
                strokeWidth={2}
                dot={n === 1}
                isAnimationActive={false}
              />

              <Line
                type={
                  scenario === "gradual_degradation"
                    ? "linear"
                    : "stepAfter"
                }
                dataKey="C"
                name="Processor C"
                stroke="#a3b5cf"
                strokeWidth={2.5}
                dot={n === 1}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="mt-5 flex h-[280px] items-center justify-center bg-slate-50">
          <p className="text-sm text-slate-500">
            Enter a valid transaction count to preview
            the scenario.
          </p>
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3 border-t border-slate-200 pt-5">
        {[
          { name: "Processor A", rate: "96%" },
          { name: "Processor B", rate: "92%" },
          { name: "Processor C", rate: "98%" },
        ].map((processor) => (
          <div key={processor.name}>
            <p className="text-xs text-slate-500">
              {processor.name}
            </p>

            <p className="mt-1 text-xl font-semibold tabular-nums text-slate-900">
              {processor.rate}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Base approval probability
            </p>
          </div>
        ))}
      </div>

      <p className="mt-5 text-xs leading-relaxed text-slate-500">
        Disruption timing scales proportionally with the
        transaction count. These probabilities describe
        simulated processor conditions, not observed
        transaction outcomes.
      </p>
    </section>
  );
}
