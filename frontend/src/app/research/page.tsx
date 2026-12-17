"use client";

import { useState, useEffect } from "react";
import { RefreshCw } from "lucide-react";
import ResearchOverview from "@/components/research/research-overview";
import KeyFindings from "@/components/research/key-findings";
import HyperparameterHeatmap from "@/components/research/hyperparameter-heatmap";
import ValidationChart from "@/components/research/validation-chart";
import StressTestResults from "@/components/research/stress-test-results";
import SignificanceTable from "@/components/research/significance-table";
import Methodology from "@/components/research/methodology";
import ResearchDownloads from "@/components/research/research-downloads";
import {
  getResearchMetadata,
  getBenchmarkRecords,
  getAlgorithmRecords,
  getHyperparameterRecords,
  getValidationRecords,
  getAdaptiveSignificanceRecords,
  getStaticSignificanceRecords,
} from "@/lib/api";
import type {
  ResearchMetadata,
  BenchmarkRecord,
  AlgorithmResearchRecord,
  HyperparameterRecord,
  ValidationRecord,
  AdaptiveSignificanceRecord,
  StaticSignificanceRecord,
} from "@/lib/types";

type ResearchData = {
  metadata: ResearchMetadata;
  benchmarks: BenchmarkRecord[];
  algorithms: AlgorithmResearchRecord[];
  hyperparameters: HyperparameterRecord[];
  validation: ValidationRecord[];
  adaptiveSignificance: AdaptiveSignificanceRecord[];
  staticSignificance: StaticSignificanceRecord[];
};

const researchSections = [
  { id: "findings", label: "Key findings" },
  { id: "optimization", label: "Optimization" },
  { id: "validation", label: "Validation" },
  { id: "stress-tests", label: "Stress tests" },
  { id: "significance", label: "Significance" },
  { id: "methodology", label: "Methodology" },
  { id: "datasets", label: "Datasets" },
];

async function fetchResearch(): Promise<ResearchData> {
  const [
    metadata, benchmarks, algorithms, hyperparameters,
    validation, adaptiveSignificance, staticSignificance,
  ] = await Promise.all([
    getResearchMetadata(),
    getBenchmarkRecords(),
    getAlgorithmRecords(),
    getHyperparameterRecords(),
    getValidationRecords(),
    getAdaptiveSignificanceRecords(),
    getStaticSignificanceRecords(),
  ]);

  return {
    metadata, benchmarks, algorithms, hyperparameters,
    validation, adaptiveSignificance, staticSignificance,
  };
}

export default function ResearchPage() {
  const [data, setData] = useState<ResearchData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchResearch()
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Unable to load research data.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function refreshResearch() {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchResearch();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load research data.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-semibold text-slate-900">Research</h1>
          <p className="mt-1 text-[13px] text-slate-600">
            Historical experiments on synthetic payment data
          </p>
        </div>
        <button
          type="button"
          onClick={refreshResearch}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-[4px] border border-slate-200 bg-white px-4 py-2 text-[13px] font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw size={15} aria-hidden="true" className={loading ? "animate-spin" : ""} />
          {loading ? "Loading" : "Refresh data"}
        </button>
      </header>

      {error && (
        <div role="alert" className="bg-red-50 p-5 text-sm text-red-700">
          <p className="font-medium">Unable to load research data</p>
          <p className="mt-2">{error}</p>
          {data && <p className="mt-2 text-xs">Previously loaded results are still displayed.</p>}
          <button type="button" onClick={refreshResearch} disabled={loading} className="mt-3 font-medium underline disabled:opacity-50">
            Try again
          </button>
        </div>
      )}

      {loading && !data && (
        <div role="status" className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-28 motion-safe:animate-pulse bg-slate-200" />
            ))}
          </div>
          <div className="h-48 motion-safe:animate-pulse bg-slate-200" />
          <p className="text-sm text-slate-500">Loading historical research data...</p>
        </div>
      )}

      {data && (
        <>
          <ResearchOverview benchmarks={data.benchmarks} transactionCount={data.metadata.datasets.transactions.rows} />

          <nav aria-label="Research sections" className="flex flex-wrap gap-x-6 gap-y-3 border-b border-slate-200 py-3">
            {researchSections.map((section) => (
              <a key={section.id} href={`#${section.id}`} className="text-[13px] font-medium text-slate-600 hover:text-blue-700 hover:underline">
                {section.label}
              </a>
            ))}
          </nav>

          <div id="findings" className="scroll-mt-6">
            <KeyFindings algorithms={data.algorithms} benchmarks={data.benchmarks} />
          </div>
          <div id="optimization" className="scroll-mt-6">
            <HyperparameterHeatmap records={data.hyperparameters} />
          </div>
          <div id="validation" className="scroll-mt-6">
            <ValidationChart records={data.validation} />
          </div>
          <div id="stress-tests" className="scroll-mt-6">
            <StressTestResults records={data.benchmarks} />
          </div>
          <div id="significance" className="scroll-mt-6">
            <SignificanceTable adaptiveRecords={data.adaptiveSignificance} staticRecords={data.staticSignificance} />
          </div>
          <div id="methodology" className="scroll-mt-6">
            <Methodology />
          </div>
          <div id="datasets" className="scroll-mt-6">
            <ResearchDownloads metadata={data.metadata} />
          </div>
        </>
      )}
    </div>
  );
}
