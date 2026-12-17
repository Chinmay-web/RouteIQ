"use client";

import { useState } from "react";
import { Download, LoaderCircle } from "lucide-react";
import { getResearchDataset } from "@/lib/api";
import type { ResearchDataset, ResearchMetadata } from "@/lib/types";
import { formatNumber } from "@/lib/format";

type ResearchDownloadsProps = {
  metadata: ResearchMetadata;
};

const datasetDetails: { key: ResearchDataset; label: string; description: string }[] = [
  { key: "transactions", label: "Synthetic transactions", description: "Original transaction dataset" },
  { key: "benchmarks", label: "Benchmark experiments", description: "Complete multi-scenario experiment results" },
  { key: "algorithms", label: "Algorithm summary", description: "Aggregated strategy performance" },
  { key: "scenarios", label: "Scenario summary", description: "Mean contribution by operating scenario" },
  { key: "hyperparameters", label: "Hyperparameter optimization", description: "Grid search results" },
  { key: "validation", label: "Held-out validation", description: "Evaluation using previously unused seeds" },
  { key: "adaptive_significance", label: "Adaptive significance", description: "Statistical comparisons against adaptive strategies" },
  { key: "static_significance", label: "Static significance", description: "Statistical comparisons against static strategies" },
];

function escapeCsvValue(value: unknown): string {
  if (value === null || value === undefined) return "";
  return `"${String(value).replace(/"/g, '""')}"`;
}

function convertToCsv(records: Record<string, unknown>[], columns: string[]) {
  const header = columns.map(escapeCsvValue).join(",");
  const rows = records.map((record) =>
    columns.map((column) => escapeCsvValue(record[column])).join(",")
  );
  return [header, ...rows].join("\r\n");
}

function downloadCsv(content: string, filename: string) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function ResearchDownloads({ metadata }: ResearchDownloadsProps) {
  const [downloading, setDownloading] = useState<ResearchDataset | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleDownload(dataset: ResearchDataset) {
    if (downloading !== null) return;
    setDownloading(dataset);
    setError(null);
    try {
      const datasetMetadata = metadata.datasets[dataset];
      const records = await getResearchDataset<Record<string, unknown>>(dataset);
      const csv = convertToCsv(records, datasetMetadata.columns);
      downloadCsv(csv, datasetMetadata.filename);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to download dataset.");
    } finally {
      setDownloading(null);
    }
  }

  return (
    <section className="min-w-0 bg-white p-5 sm:p-6">
      <h2 className="text-base font-semibold text-slate-900">Research datasets</h2>
      <p className="mt-2 text-[13px] text-slate-600">Download the underlying CSV data for independent analysis.</p>
      {error && <div role="alert" className="mt-4 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      <div className="mt-4 overflow-x-auto">
        <table aria-label="Available research datasets" className="w-full min-w-[460px] text-left text-[13px]">
          <thead className="border-b border-slate-200 text-xs text-slate-500">
            <tr>
              <th scope="col" className="py-2 pr-4 font-medium">Dataset (CSV)</th>
              <th scope="col" className="py-2 pr-4 text-right font-medium">Records</th>
              <th scope="col" className="py-2 text-right font-medium">Download</th>
            </tr>
          </thead>
          <tbody>
            {datasetDetails.map((dataset) => {
              const details = metadata.datasets[dataset.key];
              if (!details) return null;
              const isDownloading = downloading === dataset.key;

              return (
                <tr key={dataset.key} className="border-b border-slate-100 hover:bg-slate-50">
                  <th scope="row" className="py-3 pr-4 text-left font-normal">
                    <p className="font-medium text-slate-900">{dataset.label}</p>
                    <p className="mt-1 text-xs text-slate-600">{dataset.description}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{details.filename}</p>
                  </th>
                  <td className="py-3 pr-4 text-right tabular-nums text-slate-700">{formatNumber(details.rows)}</td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      disabled={downloading !== null}
                      onClick={() => handleDownload(dataset.key)}
                      aria-label={`Download ${dataset.label}`}
                      aria-busy={isDownloading}
                      className="inline-flex items-center gap-2 whitespace-nowrap rounded-[4px] px-3 py-2 text-[13px] font-medium text-blue-700 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isDownloading ? <LoaderCircle size={15} aria-hidden="true" className="motion-safe:animate-spin" /> : <Download size={15} aria-hidden="true" />}
                      {isDownloading ? "Downloading" : "Download"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-xs leading-relaxed text-slate-500">
        All datasets contain synthetic transactions or simulated experimental outcomes. CSV files are reconstructed from the research API in their original column order.
      </p>
    </section>
  );
}
