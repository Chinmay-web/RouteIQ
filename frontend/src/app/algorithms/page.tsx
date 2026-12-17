"use client";

import { useEffect, useState } from "react";

import { apiRequest, getScenarioResearch } from "@/lib/api";

import AlgorithmSelector from "@/components/algorithms/algorithm-selector";
import AlgorithmProfile from "@/components/algorithms/algorithm-profile";
import BenchmarkChart from "@/components/algorithms/benchmark-chart";
import ScenarioMatrix, {
  type ScenarioResult,
} from "@/components/algorithms/scenario-matrix";

type AlgorithmResult = {
  algorithm: string;
  profit: number;
  approval_rate: number;
  fees: number;
  latency: number;
};

type AlgorithmResearchRecord = {
  algorithm: string;
  mean_profit: number;
  mean_approval: number;
  mean_fees: number;
  mean_latency: number;
};

const algorithmNames = [
  "Random",
  "Lowest Cost",
  "Highest Approval",
  "Expected Value",
  "Lifetime Average",
  "Original Sliding Window",
  "Optimized Sliding Window",
];

function normalizeScenario(name: string) {
  const normalized = name.toLowerCase();

  return (
    ["stable", "permanent", "temporary", "gradual", "recurring"]
      .find((scenario) => normalized.startsWith(scenario)) ??
    normalized
  );
}

async function fetchAlgorithmResearch() {
  const [algorithmData, scenarioData] =
    await Promise.all([
      apiRequest<{
        records: AlgorithmResearchRecord[];
      }>("/research/algorithms"),

      getScenarioResearch(),
    ]);

  const normalizedAlgorithms =
    algorithmData.records.map((record) => ({
      algorithm: record.algorithm,
      profit: record.mean_profit,
      approval_rate: record.mean_approval,
      fees: record.mean_fees,
      latency: record.mean_latency,
    }));

  const normalizedScenarios =
    scenarioData.records.flatMap((record) =>
      algorithmNames
        .filter(
          (algorithm) =>
            typeof record[algorithm] === "number"
        )
        .map((algorithm) => ({
          scenario: normalizeScenario(
            String(record.scenario)
          ),
          algorithm,
          profit: Number(record[algorithm]),
        }))
    );
  return { algorithms: normalizedAlgorithms, scenarios: normalizedScenarios };
}

export default function AlgorithmsPage() {
  const [selected, setSelected] = useState(
    "Optimized Sliding Window"
  );

  const [algorithms, setAlgorithms] = useState<
    AlgorithmResult[]
  >([]);

  const [scenarios, setScenarios] = useState<
    ScenarioResult[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadResearch() {
    setLoading(true);
    setError(null);

    try {
      const result = await fetchAlgorithmResearch();
      setAlgorithms(result.algorithms);
      setScenarios(result.scenarios);
    } catch {
      setError("Unable to load algorithm research data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    fetchAlgorithmResearch()
      .then((result) => {
        if (!cancelled) {
          setAlgorithms(result.algorithms);
          setScenarios(result.scenarios);
        }
      })
      .catch(() => {
        if (!cancelled) setError("Unable to load algorithm research data.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const selectedResult = algorithms.find(
    (algorithm) => algorithm.algorithm === selected
  );

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[26px] font-semibold text-slate-900">
          Algorithm Lab
        </h1>

        <button
          onClick={loadResearch}
          disabled={loading}
          className="rounded-[4px] border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          {loading ? "Loading..." : "Refresh research"}
        </button>
      </header>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-slate-600">
        <span>7 routing strategies</span>
        <span>5 operating scenarios</span>
        <span>3,500 benchmark experiments</span>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}

      {loading && algorithms.length === 0 && (
        <p role="status" className="text-sm text-slate-500">
          Loading benchmark research...
        </p>
      )}

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[240px_minmax(0,1fr)]">
        <AlgorithmSelector
          selected={selected}
          onSelect={setSelected}
        />

        <AlgorithmProfile
          algorithm={selected}
          result={selectedResult}
        />
      </div>

      {algorithms.length > 0 && (
        <BenchmarkChart
          algorithms={algorithms}
          selected={selected}
        />
      )}

      {scenarios.length > 0 && (
        <ScenarioMatrix
          results={scenarios}
          selected={selected}
        />
      )}

      <p className="text-xs leading-relaxed text-slate-500">
        Benchmark results are derived from synthetic payment
        simulations and do not represent actual payment
        processor performance.
      </p>
    </div>
  );
}
