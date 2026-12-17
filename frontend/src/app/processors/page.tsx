"use client";

import { useEffect, useState } from "react";

import { getProcessors } from "@/lib/api";
import {
  useSimulation,
  defaultConfig,
} from "@/context/simulation-context";

import { formatNumber } from "@/lib/format";

import ProcessorCard, {
  type ProcessorConfig,
} from "@/components/processors/processor-card";

import ProcessorComparison from "@/components/processors/processor-comparison";
import RoutingChart from "@/components/processors/routing-chart";

export default function ProcessorsPage() {
  const {
    simulation: data,
    loading,
    error,
    executeSimulation,
  } = useSimulation();

  const [processors, setProcessors] = useState<
    Record<string, ProcessorConfig>
  >({});

  const [configLoading, setConfigLoading] = useState(true);

  const [configError, setConfigError] = useState<
    string | null
  >(null);

  async function loadProcessorConfig() {
    setConfigLoading(true);
    setConfigError(null);

    try {
      const configuration = await getProcessors();
      setProcessors(configuration);
    } catch {
      setConfigError("Unable to load processor configuration.");
    } finally {
      setConfigLoading(false);
    }
  }

  async function loadProcessors() {
    await Promise.all([
      loadProcessorConfig(),
      executeSimulation(
        data?.configuration ?? defaultConfig
      ),
    ]);
  }

  useEffect(() => {
    let cancelled = false;
    getProcessors()
      .then((configuration) => {
        if (!cancelled) setProcessors(configuration);
      })
      .catch(() => {
        if (!cancelled) setConfigError("Unable to load processor configuration.");
      })
      .finally(() => {
        if (!cancelled) setConfigLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const isLoading = loading || configLoading;

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[26px] font-semibold text-slate-900">
          Processors
        </h1>

        <button
          onClick={loadProcessors}
          disabled={isLoading}
          className="rounded-[4px] border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          {isLoading ? "Loading..." : "Refresh data"}
        </button>
      </header>

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}

      {configError && (
        <p role="alert" className="text-sm text-red-700">
          {configError}
        </p>
      )}

      {isLoading && !data && (
        <p role="status" className="text-sm text-slate-500">
          Loading processor performance...
        </p>
      )}

      {data && (
        <>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-slate-600">
            <span>{data.configuration.algorithm}</span>

            <span>
              {data.configuration.scenario === "stable"
                ? "Stable conditions"
                : data.configuration.scenario
                    .replace(/_/g, " ")
                    .replace(/^./, (character) =>
                      character.toUpperCase()
                    )}
            </span>

            <span>
              {formatNumber(data.configuration.n)} transactions
            </span>

            <span>
              {Object.keys(processors).length} processors
            </span>

            <span>Seed {data.configuration.seed}</span>
          </div>

          {configLoading &&
            Object.keys(processors).length === 0 && (
              <p role="status" className="text-sm text-slate-500">
                Loading processor configuration...
              </p>
            )}

          <div className="grid grid-cols-1 gap-3 xl:grid-cols-3 md:grid-cols-2">
            {Object.entries(processors)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([name, config]) => {
                const metrics = data.processor_metrics[name];

                if (!metrics) return null;

                return (
                  <ProcessorCard
                    key={name}
                    name={name}
                    config={config}
                    metrics={metrics}
                  />
                );
              })}
          </div>

          <RoutingChart transactions={data.transactions} />

          <ProcessorComparison
            processorMetrics={data.processor_metrics}
          />
        </>
      )}
    </div>
  );
}
