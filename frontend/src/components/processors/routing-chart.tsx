"use client";

import { useMemo } from "react";
import type { Transaction } from "@/lib/types";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

type RoutingChartProps = {
  transactions: Transaction[];
};

const WINDOW_SIZE = 50;

export default function RoutingChart({
  transactions,
}: RoutingChartProps) {
  const data = useMemo(() => {
    const ordered = [...transactions].sort(
      (a, b) => a.transaction_index - b.transaction_index
    );

    const counts: Record<string, number> = {
      A: 0,
      B: 0,
      C: 0,
    };

    return ordered.map((transaction, index) => {
      counts[transaction.processor] += 1;

      if (index >= WINDOW_SIZE) {
        const removed = ordered[index - WINDOW_SIZE];
        counts[removed.processor] -= 1;
      }

      const size = Math.min(index + 1, WINDOW_SIZE);

      return {
        transaction: index + 1,
        A: (counts.A / size) * 100,
        B: (counts.B / size) * 100,
        C: (counts.C / size) * 100,
      };
    });
  }, [transactions]);

  return (
    <section className="min-w-0 rounded-md bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-slate-900">
          Routing allocation over time
        </h2>

        <span className="text-xs text-slate-600">
          50-transaction rolling window
        </span>
      </div>

      <div className="mt-4 h-[260px] sm:h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{
              top: 10,
              right: 16,
              left: 0,
              bottom: 10,
            }}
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
              tickFormatter={(value) =>
                value.toLocaleString("en-US")
              }
            />

            <YAxis
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              tickFormatter={(value) => `${value}%`}
              tick={{ fontSize: 11, fill: "#64748b" }}
              axisLine={false}
              tickLine={false}
              width={50}
            />

            <Tooltip
              labelFormatter={(value) =>
                `Transaction ${Number(value).toLocaleString("en-US")}`
              }
              formatter={(value, name) => [
                `${Number(value).toFixed(1)}%`,
                `Processor ${name}`,
              ]}
              contentStyle={{
                border: "1px solid #e2e8f0",
                borderRadius: 4,
                fontSize: 12,
              }}
            />

            <Legend
              iconType="square"
              iconSize={9}
              formatter={(value) => `Processor ${value}`}
              wrapperStyle={{ fontSize: 12 }}
            />

            <Area
              type="linear"
              dataKey="A"
              stackId="routing"
              stroke="#3158d4"
              fill="#3158d4"
              fillOpacity={1}
              isAnimationActive={false}
            />

            <Area
              type="linear"
              dataKey="B"
              stackId="routing"
              stroke="#64748b"
              fill="#64748b"
              fillOpacity={1}
              isAnimationActive={false}
            />

            <Area
              type="linear"
              dataKey="C"
              stackId="routing"
              stroke="#a3b5cf"
              fill="#a3b5cf"
              fillOpacity={1}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-3 text-xs text-slate-600">
        Routing share is calculated using the most recent
        50 transaction attempts, or all available attempts
        during the initial window.
      </p>
    </section>
  );
}
