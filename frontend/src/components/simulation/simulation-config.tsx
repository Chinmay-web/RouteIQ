"use client";

import { Play, RotateCcw } from "lucide-react";
import type { SimulationConfig } from "@/lib/types";

export const algorithms = [
  "Random",
  "Lowest Cost",
  "Highest Approval",
  "Expected Value",
  "Lifetime Average",
  "Original Sliding Window",
  "Optimized Sliding Window",
];

export const scenarios = [
  {
    value: "stable",
    label: "Stable conditions",
    description:
      "All processors maintain their initial approval probabilities.",
  },
  {
    value: "permanent_disruption",
    label: "Permanent disruption",
    description:
      "Processor C experiences a sustained decline in approval probability.",
  },
  {
    value: "temporary_disruption",
    label: "Temporary disruption",
    description:
      "Processor C experiences a disruption followed by recovery.",
  },
  {
    value: "gradual_degradation",
    label: "Gradual degradation",
    description:
      "Processor C's approval probability progressively deteriorates.",
  },
  {
    value: "recurring_disruptions",
    label: "Recurring disruptions",
    description:
      "Processor C experiences multiple disruption periods.",
  },
];

type SimulationConfigProps = {
  config: SimulationConfig;
  onChange: (config: SimulationConfig) => void;
  onRun: () => void;
  onReset: () => void;
  loading: boolean;
};

export function isValidConfig(config: SimulationConfig) {
  return (
    algorithms.includes(config.algorithm) &&
    scenarios.some(
      (scenario) => scenario.value === config.scenario
    ) &&
    Number.isInteger(config.n) &&
    config.n >= 1 &&
    config.n <= 10000 &&
    Number.isInteger(config.seed) &&
    config.seed >= 0 &&
    config.seed <= 4294967295
  );
}

export default function SimulationConfigPanel({
  config,
  onChange,
  onRun,
  onReset,
  loading,
}: SimulationConfigProps) {
  const selectedScenario = scenarios.find(
    (scenario) => scenario.value === config.scenario
  );

  const validCount =
    Number.isInteger(config.n) &&
    config.n >= 1 &&
    config.n <= 10000;

  const validSeed =
    Number.isInteger(config.seed) &&
    config.seed >= 0 &&
    config.seed <= 4294967295;

  const validConfig = isValidConfig(config);

  const inputClass =
    "mt-1.5 h-9 w-full rounded-[4px] border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-[#3158d4] focus:ring-1 focus:ring-[#3158d4] disabled:opacity-50";

  return (
    <section className="min-w-0 rounded-md border border-slate-200 bg-white p-5">
      <h2 className="text-base font-semibold text-slate-900">
        Experiment configuration
      </h2>

      <form
        className="mt-5 space-y-4"
        onSubmit={(event) => {
          event.preventDefault();

          if (validConfig && !loading) {
            onRun();
          }
        }}
      >
        <div>
          <label
            htmlFor="simulation-algorithm"
            className="text-[13px] font-medium text-slate-700"
          >
            Routing strategy
          </label>

          <select
            id="simulation-algorithm"
            value={config.algorithm}
            disabled={loading}
            onChange={(event) =>
              onChange({
                ...config,
                algorithm: event.target.value,
              })
            }
            className={inputClass}
          >
            {algorithms.map((algorithm) => (
              <option key={algorithm} value={algorithm}>
                {algorithm}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="simulation-scenario"
            className="text-[13px] font-medium text-slate-700"
          >
            Operating scenario
          </label>

          <select
            id="simulation-scenario"
            value={config.scenario}
            disabled={loading}
            onChange={(event) =>
              onChange({
                ...config,
                scenario: event.target.value,
              })
            }
            className={inputClass}
          >
            {scenarios.map((scenario) => (
              <option
                key={scenario.value}
                value={scenario.value}
              >
                {scenario.label}
              </option>
            ))}
          </select>

          <p className="mt-2 text-xs leading-relaxed text-slate-500">
            {selectedScenario?.description}
          </p>
        </div>

        <div>
          <label
            htmlFor="transaction-count"
            className="text-[13px] font-medium text-slate-700"
          >
            Transaction count
          </label>

          <input
            id="transaction-count"
            type="number"
            min={1}
            max={10000}
            step={1}
            required
            disabled={loading}
            value={Number.isNaN(config.n) ? "" : config.n}
            aria-invalid={!validCount}
            onChange={(event) =>
              onChange({
                ...config,
                n: event.target.valueAsNumber,
              })
            }
            className={inputClass}
          />

          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {[500, 1000, 5000, 10000].map((count) => (
              <button
                key={count}
                type="button"
                disabled={loading}
                aria-pressed={config.n === count}
                onClick={() =>
                  onChange({
                    ...config,
                    n: count,
                  })
                }
                className={`rounded-[4px] border px-1 py-1.5 text-xs font-medium transition-colors ${
                  config.n === count
                    ? "border-[#3158d4] bg-[#3158d4]/5 text-[#3158d4]"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                } disabled:opacity-50`}
              >
                {count.toLocaleString("en-US")}
              </button>
            ))}
          </div>

          <p
            className={`mt-2 text-xs ${
              validCount
                ? "text-slate-500"
                : "text-red-600"
            }`}
          >
            Enter a whole number between 1 and 10,000.
          </p>
        </div>

        <div>
          <label
            htmlFor="simulation-seed"
            className="text-[13px] font-medium text-slate-700"
          >
            Random seed
          </label>

          <input
            id="simulation-seed"
            type="number"
            min={0}
            max={4294967295}
            step={1}
            required
            disabled={loading}
            value={
              Number.isNaN(config.seed) ? "" : config.seed
            }
            aria-invalid={!validSeed}
            onChange={(event) =>
              onChange({
                ...config,
                seed: event.target.valueAsNumber,
              })
            }
            className={inputClass}
          />

          <p
            className={`mt-2 text-xs leading-relaxed ${
              validSeed
                ? "text-slate-500"
                : "text-red-600"
            }`}
          >
            {validSeed
              ? "Repeat the same configuration and seed to reproduce results."
              : "Enter a whole number between 0 and 4,294,967,295."}
          </p>
        </div>

        <div className="space-y-2 border-t border-slate-200 pt-4">
          <button
            type="submit"
            disabled={loading || !validConfig}
            className="flex w-full items-center justify-center gap-2 rounded-[4px] bg-[#3158d4] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#2849b5] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Play size={15} />

            {loading
              ? "Running simulation..."
              : "Run simulation"}
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={onReset}
            className="flex w-full items-center justify-center gap-2 rounded-[4px] border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RotateCcw size={14} />
            Reset configuration
          </button>
        </div>
      </form>
    </section>
  );
}
