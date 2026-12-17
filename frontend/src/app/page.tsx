"use client";

import { useEffect, useState } from "react";
import { getAlgorithmResearch } from "@/lib/api";
import { useSimulation, defaultConfig } from "@/context/simulation-context";

import MetricCard from "@/components/dashboard/metric-card";
import PerformanceChart from "@/components/dashboard/performance-chart";
import ProcessorAllocation from "@/components/dashboard/processor-allocation";
import AlgorithmTable from "@/components/dashboard/algorithm-table";

import {
  formatCurrency,
  formatPercentage,
  formatNumber,
  formatLatency,
} from "@/lib/format";

type AlgorithmResult = {
  algorithm: string;
  profit: number;
  approval_rate: number;
  fees: number;
  latency: number;
};

function formatScenario(scenario: string) {
  if (scenario === "stable") {
    return "Stable conditions";
  }

  return scenario
    .replace(/_/g, " ")
    .replace(/^./, (character) => character.toUpperCase());
}

export default function Home() {
  const {
    simulation: data,
    loading,
    error,
    executeSimulation,
  } = useSimulation();

  const [algorithms, setAlgorithms] = useState<AlgorithmResult[]>([]);
  const [researchError, setResearchError] = useState<string | null>(null);

  async function loadDashboard() {
    await executeSimulation(
      data?.configuration ?? defaultConfig
    );
  }

  useEffect(() => {
    let cancelled = false;
    getAlgorithmResearch()
      .then((results) => {
        if (!cancelled) setAlgorithms(results);
      })
      .catch(() => {
        if (!cancelled) setResearchError("Unable to load benchmark results.");
      });
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[26px] font-semibold tracking-tight text-slate-900">
          Overview
        </h1>

        <button
          onClick={loadDashboard}
          disabled={loading}
          className="rounded-[4px] bg-[#3158D4] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#2849B5] disabled:opacity-50"
        >
          {loading ? "Running..." : "Run simulation"}
        </button>
      </header>

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}

      {loading && !data && (
        <p role="status" className="text-sm text-slate-500">
          Loading simulation data...
        </p>
      )}

      {data && (
        <>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-slate-600">
            <span>{data.configuration.algorithm}</span>

            <span>
              {formatScenario(data.configuration.scenario)}
            </span>

            <span>
              {formatNumber(data.configuration.n)} transactions
            </span>

            <span>
              Seed {data.configuration.seed}
            </span>
          </div>

          <section
            aria-label="Financial performance"
            className="grid grid-cols-1 gap-px overflow-hidden rounded-md border border-slate-200 bg-slate-200 sm:grid-cols-2 xl:grid-cols-4"
          >
            <MetricCard
              label="Net contribution"
              value={formatCurrency(data.metrics.total_profit)}
              description="Contribution after processing fees"
            />

            <MetricCard
              label="Approval rate"
              value={formatPercentage(data.metrics.approval_rate)}
              description={`${formatNumber(
                data.metrics.approved_transactions
              )} approved transactions`}
            />

            <MetricCard
              label="Processing fees"
              value={formatCurrency(data.metrics.total_fees)}
              description="Total transaction fees"
            />

            <MetricCard
              label="Average latency"
              value={formatLatency(data.metrics.average_latency)}
              description="Per transaction attempt"
            />
          </section>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)]">
            <PerformanceChart
              transactions={data.transactions}
            />

            <ProcessorAllocation
              processorMetrics={data.processor_metrics}
            />
          </div>
        </>
      )}

      {researchError && (
        <p role="alert" className="text-sm text-red-700">
          {researchError}
        </p>
      )}

      {algorithms.length > 0 && (
        <AlgorithmTable algorithms={algorithms} />
      )}

      {!researchError && algorithms.length === 0 && (
        <p role="status" className="text-sm text-slate-500">
          Loading benchmark results...
        </p>
      )}
    </div>
  );
}
