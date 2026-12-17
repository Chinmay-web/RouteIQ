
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

import {
  formatCurrency,
  formatPercentage,
  formatLatency,
} from "@/lib/format";

type AlgorithmResult = {
  algorithm: string;
  profit: number;
  approval_rate: number;
  fees: number;
  latency: number;
};

type Metric = "profit" | "approval_rate" | "fees" | "latency";

type BenchmarkChartProps = {
  algorithms: AlgorithmResult[];
  selected: string;
};

const metrics = {
  profit: {
    label: "Net contribution",
    format: formatCurrency,
    higherIsBetter: true,
  },
  approval_rate: {
    label: "Approval rate",
    format: formatPercentage,
    higherIsBetter: true,
  },
  fees: {
    label: "Processing fees",
    format: formatCurrency,
    higherIsBetter: false,
  },
  latency: {
    label: "Average latency",
    format: formatLatency,
    higherIsBetter: false,
  },
};

export default function BenchmarkChart({
  algorithms,
  selected,
}: BenchmarkChartProps) {
  const [metric, setMetric] = useState<Metric>("profit");

  const config = metrics[metric];

  const data = [...algorithms].sort((a, b) =>
    config.higherIsBetter
      ? b[metric] - a[metric]
      : a[metric] - b[metric]
  );

  function formatAxis(value: number) {
    if (metric === "profit" || metric === "fees") {
      return value === 0 ? "$0" : `$${value / 1000}k`;
    }

    if (metric === "approval_rate") {
      return `${value}%`;
    }

    return `${value} ms`;
  }

  return (
    <section className="min-w-0 rounded-[5px] bg-white p-5">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[15px] font-semibold text-slate-900">
          Algorithm benchmark
        </h2>

        <select
          aria-label="Benchmark metric"
          value={metric}
          onChange={(event) =>
            setMetric(event.target.value as Metric)
          }
          className="rounded-[4px] border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-700"
        >
          {Object.entries(metrics).map(([key, value]) => (
            <option key={key} value={key}>
              {value.label}
            </option>
          ))}
        </select>
      </div>

      {data.length === 0 ? (
        <div className="py-12 text-center text-sm text-slate-500">
          No benchmark data available.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <div className="h-[320px] min-w-[540px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                layout="vertical"
                margin={{
                  top: 4,
                  right: 24,
                  bottom: 8,
                  left: 8,
                }}
                barCategoryGap="30%"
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
                  tickFormatter={formatAxis}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  type="category"
                  dataKey="algorithm"
                  width={170}
                  tick={{ fontSize: 12, fill: "#475569" }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  cursor={{ fill: "#f1f5f9" }}
                  formatter={(value) => [
                    config.format(Number(value)),
                    config.label,
                  ]}
                  contentStyle={{
                    border: "1px solid #e2e8f0",
                    borderRadius: 4,
                    fontSize: 12,
                    backgroundColor: "#ffffff",
                  }}
                />

                <Bar
                  dataKey={metric}
                  barSize={23}
                  radius={[0, 3, 3, 0]}
                  isAnimationActive={false}
                >
                  {data.map((entry) => (
                    <Cell
                      key={entry.algorithm}
                      fill={
                        entry.algorithm === selected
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
      )}

      <p className="mt-3 text-xs text-slate-500">
        Mean performance across five scenarios and 100
        simulation seeds per scenario.
      </p>
    </section>
  );
}
