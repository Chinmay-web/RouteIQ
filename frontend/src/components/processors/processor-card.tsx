import type { ProcessorMetrics } from "@/lib/types";

import {
  formatCurrency,
  formatNumber,
  formatPercentage,
  formatLatency,
} from "@/lib/format";

export type ProcessorConfig = {
  fee_rate: number;
  fixed_fee: number;
  approval_rate: number;
  latency: number;
};

type ProcessorCardProps = {
  name: string;
  config: ProcessorConfig;
  metrics: ProcessorMetrics;
};

const colors: Record<string, string> = {
  A: "#3158d4",
  B: "#64748b",
  C: "#a3b5cf",
};

export default function ProcessorCard({
  name,
  config,
  metrics,
}: ProcessorCardProps) {
  return (
    <section className="min-w-0 rounded-md border border-slate-200 bg-white p-5">
      <div className="flex items-center gap-2.5">
        <span
          className="h-3 w-3 rounded-sm"
          style={{ backgroundColor: colors[name] }}
        />

        <h2 className="text-base font-semibold text-slate-900">
          Processor {name}
        </h2>
      </div>

      <div className="mt-4">
        <p className="text-[13px] text-slate-600">
          Observed approval rate
        </p>

        <p className="mt-1 text-[28px] font-semibold tabular-nums text-slate-900">
          {formatPercentage(metrics.approval_rate)}
        </p>

        <p className="mt-1 text-xs text-slate-600">
          {formatNumber(metrics.approved_transactions)} of{" "}
          {formatNumber(metrics.total_transactions)} approved
        </p>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-[13px]">
          <span className="text-slate-600">
            Routing share
          </span>

          <span className="font-medium tabular-nums text-slate-800">
            {formatPercentage(metrics.routing_share)}
          </span>
        </div>

        <div className="mt-2 h-2 overflow-hidden rounded-sm bg-slate-100">
          <div
            className="h-full"
            style={{
              width: `${metrics.routing_share}%`,
              backgroundColor: colors[name],
            }}
          />
        </div>
      </div>

      <div className="mt-4 space-y-2.5 border-t border-slate-200 pt-4">
        <div className="flex justify-between gap-3 text-[13px]">
          <span className="text-slate-600">
            Net contribution
          </span>
          <span className="font-medium tabular-nums text-slate-800">
            {formatCurrency(metrics.total_profit)}
          </span>
        </div>

        <div className="flex justify-between gap-3 text-[13px]">
          <span className="text-slate-600">
            Processing fees
          </span>
          <span className="font-medium tabular-nums text-slate-800">
            {formatCurrency(metrics.total_fees)}
          </span>
        </div>

        <div className="flex justify-between gap-3 text-[13px]">
          <span className="text-slate-600">
            Fee structure
          </span>
          <span className="font-medium tabular-nums text-slate-800">
            {(config.fee_rate * 100).toFixed(1)}% +{" "}
            {formatCurrency(config.fixed_fee)}
          </span>
        </div>

        <div className="flex justify-between gap-3 text-[13px]">
          <span className="text-slate-600">
            Configured base approval
          </span>
          <span className="font-medium tabular-nums text-slate-800">
            {(config.approval_rate * 100).toFixed(2)}%
          </span>
        </div>

        <div className="flex justify-between gap-3 text-[13px]">
          <span className="text-slate-600">
            Observed latency
          </span>
          <span className="font-medium tabular-nums text-slate-800">
            {formatLatency(metrics.average_latency)}
          </span>
        </div>
      </div>
    </section>
  );
}
