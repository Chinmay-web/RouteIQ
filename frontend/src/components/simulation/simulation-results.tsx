"use client";
import Link from "next/link";
import type { SimulationResponse } from "@/lib/types";

import MetricCard from "@/components/dashboard/metric-card";
import PerformanceChart from "@/components/dashboard/performance-chart";
import ProcessorAllocation from "@/components/dashboard/processor-allocation";
import RoutingChart from "@/components/processors/routing-chart";

import {
  formatCurrency,
  formatPercentage,
  formatNumber,
  formatLatency,
} from "@/lib/format";

import { scenarios } from "./simulation-config";

type SimulationResultsProps = {
  simulation: SimulationResponse;
};

export default function SimulationResults({
  simulation,
}: SimulationResultsProps) {
  const {
    configuration,
    metrics,
    processor_metrics,
    transactions,
  } = simulation;

  const scenarioLabel =
    scenarios.find(
      (scenario) =>
        scenario.value === configuration.scenario
    )?.label ?? configuration.scenario;

  const contributionPer100 =
    metrics.total_volume > 0
      ? (metrics.total_profit / metrics.total_volume) * 100
      : 0;

  const averageFeePerApproval =
    metrics.approved_transactions > 0
      ? metrics.total_fees / metrics.approved_transactions
      : 0;

  return (
    <section className="min-w-0 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-900">
          Simulation results
        </h2>

        <span className="flex items-center gap-2 text-xs text-slate-600">
          <span className="h-2 w-2 rounded-full bg-emerald-600" />
          Experiment completed
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-slate-600">
        <span>{configuration.algorithm}</span>
        <span>{scenarioLabel}</span>

        <span>
          {formatNumber(configuration.n)} transactions
        </span>

        <span>Seed {configuration.seed}</span>
      </div>

      <div className="grid grid-cols-1 gap-px overflow-hidden rounded-[5px] border border-slate-200 bg-slate-200 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Net contribution"
          value={formatCurrency(metrics.total_profit)}
          description="Contribution after processing fees"
        />

        <MetricCard
          label="Approval rate"
          value={formatPercentage(metrics.approval_rate)}
          description={`${formatNumber(
            metrics.approved_transactions
          )} approved transactions`}
        />

        <MetricCard
          label="Processing fees"
          value={formatCurrency(metrics.total_fees)}
          description="Total transaction fees"
        />

        <MetricCard
          label="Average latency"
          value={formatLatency(metrics.average_latency)}
          description="Per transaction attempt"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <PerformanceChart transactions={transactions} />

        <ProcessorAllocation
          processorMetrics={processor_metrics}
        />
      </div>

      <RoutingChart transactions={transactions} />

      <div className="rounded-[5px] bg-white p-5">
        <h3 className="text-[15px] font-semibold text-slate-900">
          Experiment breakdown
        </h3>

        <div className="mt-5 grid grid-cols-1 gap-x-10 sm:grid-cols-2">
          {[
            {
              label: "Total payment attempts",
              value: formatNumber(
                metrics.total_transactions
              ),
            },
            {
              label: "Approved transactions",
              value: formatNumber(
                metrics.approved_transactions
              ),
            },
            {
              label: "Declined transactions",
              value: formatNumber(
                metrics.declined_transactions
              ),
            },
            {
              label: "Attempted payment volume",
              value: formatCurrency(
                metrics.total_volume
              ),
            },
            {
              label: "Approved payment volume",
              value: formatCurrency(
                metrics.approved_volume
              ),
            },
            {
              label: "Contribution per attempt",
              value: formatCurrency(
                metrics.average_profit
              ),
            },
            {
              label: "Average fee per approval",
              value:
                metrics.approved_transactions > 0
                  ? formatCurrency(averageFeePerApproval)
                  : "—",
            },
            {
              label: "Contribution per $100 attempted",
              value:
                metrics.total_volume > 0
                  ? formatCurrency(contributionPer100)
                  : "—",
            },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between gap-4 border-b border-slate-100 py-2.5"
            >
              <span className="text-[13px] text-slate-600">
                {item.label}
              </span>

              <span className="text-sm font-medium tabular-nums text-slate-900">
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Explore experiment data
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            Inspect individual transactions and processor
            performance from this experiment.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="flex flex-wrap gap-3">
  <Link
    href="/transactions"
    className="rounded-[4px] border border-slate-200 px-4 py-2 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
  >
    View transactions
  </Link>

  <Link
    href="/processors"
    className="rounded-[4px] border border-slate-200 px-4 py-2 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
  >
    View processors
  </Link>
</div>
        </div>
      </div>
    </section>
  );
}
