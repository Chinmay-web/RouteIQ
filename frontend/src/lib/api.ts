import type {
  SimulationConfig,
  SimulationResponse,
  ComparisonConfig,
  ComparisonResponse,
  ResearchDataset,
ResearchMetadata,
ResearchResponse,
BenchmarkRecord,
AlgorithmResearchRecord,
HyperparameterRecord,
ValidationRecord,
AdaptiveSignificanceRecord,
StaticSignificanceRecord,
} from "./types";

const API_BASE = "/api";

export async function apiRequest<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export function getProcessors() {
  return apiRequest<
    Record<
      string,
      {
        fee_rate: number;
        fixed_fee: number;
        approval_rate: number;
        latency: number;
      }
    >
  >("/processors");
}

export function getAlgorithms() {
  return apiRequest("/algorithms");
}

export function getScenarios() {
  return apiRequest("/scenarios");
}

export function runSimulation(config: SimulationConfig) {
  return apiRequest<SimulationResponse>("/simulate", {
    method: "POST",
    body: JSON.stringify(config),
  });
}
type ResearchAlgorithm = {
  algorithm: string;
  mean_profit: number;
  mean_approval: number;
  mean_fees: number;
  mean_latency: number;
};

export async function getAlgorithmResearch() {
  const response = await apiRequest<
    Record<string, unknown>
  >("/research/algorithms");

  const records = Object.values(response).find(
    (value): value is ResearchAlgorithm[] =>
      Array.isArray(value) &&
      value.length > 0 &&
      typeof value[0]?.mean_profit === "number"
  );

  if (!records) {
    throw new Error("Invalid algorithm research response.");
  }

  return records.map((record) => ({
    algorithm: record.algorithm,
    profit: record.mean_profit,
    approval_rate: record.mean_approval,
    fees: record.mean_fees,
    latency: record.mean_latency,
  }));
}
export function getScenarioResearch() {
  return apiRequest<{
    dataset: string;
    records: Record<string, string | number>[];
  }>("/research/scenarios");
}
export function runComparison(config: ComparisonConfig) {
  return apiRequest<ComparisonResponse>("/compare", {
    method: "POST",
    body: JSON.stringify(config),
  });
}
export function getResearchMetadata() {
  return apiRequest<ResearchMetadata>("/research");
}

export async function getResearchDataset<T>(
  dataset: ResearchDataset
): Promise<T[]> {
  const response = await apiRequest<ResearchResponse<T>>(
    `/research/${dataset}`
  );

  return response.records;
}

export function getBenchmarkRecords() {
  return getResearchDataset<BenchmarkRecord>(
    "benchmarks"
  );
}

export function getAlgorithmRecords() {
  return getResearchDataset<AlgorithmResearchRecord>(
    "algorithms"
  );
}

export function getHyperparameterRecords() {
  return getResearchDataset<HyperparameterRecord>(
    "hyperparameters"
  );
}

export function getValidationRecords() {
  return getResearchDataset<ValidationRecord>(
    "validation"
  );
}

export function getAdaptiveSignificanceRecords() {
  return getResearchDataset<AdaptiveSignificanceRecord>(
    "adaptive_significance"
  );
}

export function getStaticSignificanceRecords() {
  return getResearchDataset<StaticSignificanceRecord>(
    "static_significance"
  );
}