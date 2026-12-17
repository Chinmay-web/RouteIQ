"use client";

import { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type PerformanceChartProps = {
  transactions: {
    profit: number;
  }[];
};

export default function PerformanceChart({
  transactions,
}: PerformanceChartProps) {
  const chartData = useMemo(() => {
  const points = [
    { transaction: 0, contribution: 0 },
  ];

  for (let index = 0; index < transactions.length; index++) {
    const previous = points[points.length - 1];

    points.push({
      transaction: index + 1,
      contribution:
        previous.contribution + transactions[index].profit,
    });
  }

  return points;
}, [transactions]);

  return (
    <section className="min-w-0 rounded-md bg-white p-5">
      <h2 className="text-base font-semibold text-slate-900">
        Cumulative net contribution
      </h2>

      <div className="mt-5 h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}
        
            margin={{ top: 10, right: 16, left: 0, bottom: 10 }}
          >
            <CartesianGrid
              vertical={false}
              stroke="#edf0f4"
            />

            <XAxis
              dataKey="transaction"
  type="number"
  domain={[0, transactions.length]}
  tickCount={6}
  tick={{ fontSize: 11, fill: "#64748b" }}
  axisLine={false}
  tickLine={false}
  tickFormatter={(value) => value.toLocaleString("en-US")}
            />

            <YAxis
              tick={{ fontSize: 11, fill: "#64748b" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(value) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 }).format(value)}
              width={65}
            />

            <Tooltip
              labelFormatter={(value) => `Transaction ${Number(value).toLocaleString("en-US")}`}
              formatter={(value) => [
                Number(value).toLocaleString("en-US", {
                  style: "currency",
                  currency: "USD",
                }),
                "Net contribution",
              ]}
              contentStyle={{
                border: "1px solid #e2e8f0",
                borderRadius: 4,
                fontSize: 12,
              }}
            />

            <Line
              type="linear"
              dataKey="contribution"
              stroke="#3158d4"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <p className="text-center text-xs text-slate-600">
        Transaction sequence
      </p>
    </section>
  );
}
