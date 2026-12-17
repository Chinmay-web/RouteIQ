export interface SimulationConfig {
  algorithm: string;
  scenario: string;
  n: number;
  seed: number;
}

export interface Transaction {
  transaction_id: string;
  amount: number;
  currency: string;
  country: string;
  card_network: string;
  card_type: string;
  merchant_category: string;
  contribution_margin: number;
  hour: number;
  gross_contribution: number;
  transaction_index: number;
  processor: string;
  approved: boolean;
  fee: number;
  profit: number;
  latency: number;
  approval_probability: number;
}

export interface SimulationMetrics {
  total_transactions: number;
  approved_transactions: number;
  declined_transactions: number;
  approval_rate: number;
  total_fees: number;
  total_profit: number;
  average_profit: number;
  total_volume: number;
  approved_volume: number;
  average_latency: number;
}

export interface ProcessorMetrics
  extends Omit<
    SimulationMetrics,
    "approval_rate" | "average_profit" | "average_latency"
  > {
  approval_rate: number | null;
  average_profit: number | null;
  average_latency: number | null;
  routing_share: number;
}

export interface SimulationResponse {
  configuration: SimulationConfig;
  metrics: SimulationMetrics;
  processor_metrics: Record<string, ProcessorMetrics>;
  transactions: Transaction[];
}
export interface ComparisonConfig {
  algorithms: string[];
  scenario: string;
  n: number;
  seed: number;
}

export interface ComparisonResult {
  algorithm: string;
  metrics: SimulationMetrics;
  processor_metrics: Record<string, ProcessorMetrics>;
  rank: number;
}

export interface ComparisonResponse {
  configuration: ComparisonConfig;
  winner: string;
  comparison: ComparisonResult[];
}
export type ResearchDataset =
  | "transactions"
  | "benchmarks"
  | "algorithms"
  | "scenarios"
  | "adaptive_significance"
  | "static_significance"
  | "hyperparameters"
  | "validation";

export interface ResearchDatasetMetadata {
  filename: string;
  rows: number;
  columns: string[];
}

export interface ResearchMetadata {
  source: string;
  datasets: Record<
    ResearchDataset,
    ResearchDatasetMetadata
  >;
}

export interface ResearchResponse<T> {
  dataset: string;
  records: T[];
}

export interface BenchmarkRecord {
  scenario: string;
  seed: number;
  algorithm: string;
  profit: number;
  approval_rate: number;
  fees: number;
  latency: number;
}

export interface AlgorithmResearchRecord {
  algorithm: string;
  mean_profit: number;
  mean_approval: number;
  mean_fees: number;
  mean_latency: number;
}

export interface HyperparameterRecord {
  epsilon: number;
  window_size: number;
  mean_profit: number;
  mean_approval: number;
  std_profit: number;
}

export interface ValidationRecord {
  seed: number;
  algorithm: string;
  profit: number;
  approval_rate: number;
  fees: number;
  latency: number;
}

export interface AdaptiveSignificanceRecord {
  scenario: string;
  baseline: string;
  mean_improvement: number;
  t_statistic: number;
  p_value: number;
  significant: boolean;
}

export interface StaticSignificanceRecord {
  scenario: string;
  baseline: string;
  mean_difference: number;
  t_statistic: number;
  p_value: number;
  significant: boolean;
}