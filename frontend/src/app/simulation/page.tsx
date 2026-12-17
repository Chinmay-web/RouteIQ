"use client";

import { useState } from "react";

import {
  useSimulation,
  defaultConfig,
} from "@/context/simulation-context";

import type { SimulationConfig } from "@/lib/types";

import SimulationConfigPanel, {
  isValidConfig,
} from "@/components/simulation/simulation-config";

import ScenarioPreview from "@/components/simulation/scenario-preview";
import SimulationResults from "@/components/simulation/simulation-results";
import ComparisonResults from "@/components/simulation/comparison-results";

export default function SimulationPage() {
  const {
    simulation,
    loading,
    error,
    executeSimulation,
  } = useSimulation();

  const [config, setConfig] =
    useState<SimulationConfig>(() => ({
      ...(simulation?.configuration ?? defaultConfig),
    }));

  const [activeTab, setActiveTab] = useState<
    "simulation" | "comparison"
  >("simulation");

  async function handleRun() {
    if (!isValidConfig(config) || loading) return;

    setActiveTab("simulation");

    await executeSimulation(config);
  }

  function handleReset() {
    setConfig({ ...defaultConfig });
  }

  const hasChanges =
    simulation !== null &&
    (
      config.algorithm !== simulation.configuration.algorithm ||
      config.scenario !== simulation.configuration.scenario ||
      config.n !== simulation.configuration.n ||
      config.seed !== simulation.configuration.seed
    );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[26px] font-semibold text-slate-900">
          Simulation Studio
        </h1>

        <p className="mt-2 text-[13px] text-slate-600">
          Configure and compare routing strategies under simulated processor conditions.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[320px_minmax(0,1fr)]">
        <SimulationConfigPanel
          config={config}
          onChange={setConfig}
          onRun={handleRun}
          onReset={handleReset}
          loading={loading}
        />

        <ScenarioPreview
          scenario={config.scenario}
          n={config.n}
        />
      </div>

      <div className="flex flex-wrap gap-x-7 gap-y-2 border-b border-slate-200">
        <button
          type="button"
          aria-pressed={activeTab === "simulation"}
          onClick={() => setActiveTab("simulation")}
          className={`border-b-2 pb-3 text-sm font-medium transition-colors ${
            activeTab === "simulation"
              ? "border-[#3158d4] text-[#3158d4]"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          Individual experiment
        </button>

        <button
          type="button"
          aria-pressed={activeTab === "comparison"}
          onClick={() => setActiveTab("comparison")}
          className={`border-b-2 pb-3 text-sm font-medium transition-colors ${
            activeTab === "comparison"
              ? "border-[#3158d4] text-[#3158d4]"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          Strategy comparison
        </button>
      </div>

      <div hidden={activeTab !== "simulation"}>
        <div className="space-y-5">
          {loading && (
            <div
              role="status"
              className="flex items-center gap-3 bg-white p-5"
            >
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-200 border-t-[#3158d4]" />

              <p className="text-sm text-slate-600">
                Executing routing experiment...
              </p>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="border-l-2 border-red-500 bg-white p-5"
            >
              <p className="text-sm font-medium text-red-700">
                Simulation failed
              </p>

              <p className="mt-1 text-xs text-slate-600">
                {error}
              </p>
            </div>
          )}

          {hasChanges && !loading && (
            <div className="border-l-2 border-[#3158d4] bg-white px-4 py-3">
              <p className="text-[13px] text-slate-600">
                Configuration changed. Run a simulation to update these results.
              </p>
            </div>
          )}

          {simulation ? (
            <SimulationResults simulation={simulation} />
          ) : (
            !loading && (
              <div className="bg-white px-6 py-16 text-center">
                <h2 className="text-base font-semibold text-slate-900">
                  No experiment results
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Configure and run a simulation to begin.
                </p>
              </div>
            )
          )}
        </div>
      </div>

      <div hidden={activeTab !== "comparison"}>
        <ComparisonResults
          config={config}
          disabled={loading}
        />
      </div>
    </div>
  );
}
