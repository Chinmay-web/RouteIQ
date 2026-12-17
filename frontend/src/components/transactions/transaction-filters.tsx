"use client";

import { Search, Download } from "lucide-react";

export type FilterValues = {
  search: string;
  processor: string;
  status: string;
  network: string;
  sort: string;
};

type TransactionFiltersProps = {
  filters: FilterValues;
  onChange: (filters: FilterValues) => void;
  onExport: () => void;
  exportDisabled: boolean;
};

export default function TransactionFilters({
  filters,
  onChange,
  onExport,
  exportDisabled,
}: TransactionFiltersProps) {
  function updateFilter(
    key: keyof FilterValues,
    value: string
  ) {
    onChange({
      ...filters,
      [key]: value,
    });
  }

  const selectClass =
    "h-9 rounded-[4px] border border-slate-200 bg-white px-3 text-[13px] text-slate-700 focus:border-[#3158d4]";

  return (
    <div className="flex flex-wrap items-center gap-2 p-3">
      <div className="relative w-full sm:w-[240px] sm:shrink-0">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type="search"
          aria-label="Search transactions"
          placeholder="Search transaction ID"
          value={filters.search}
          onChange={(event) =>
            updateFilter("search", event.target.value)
          }
          className="h-9 w-full rounded-[4px] border border-slate-200 bg-white pl-9 pr-3 text-[13px] focus:border-[#3158d4]"
        />
      </div>

      <select
        aria-label="Filter by processor"
        value={filters.processor}
        onChange={(event) =>
          updateFilter("processor", event.target.value)
        }
        className={selectClass}
      >
        <option value="all">All processors</option>
        <option value="A">Processor A</option>
        <option value="B">Processor B</option>
        <option value="C">Processor C</option>
      </select>

      <select
        aria-label="Filter by status"
        value={filters.status}
        onChange={(event) =>
          updateFilter("status", event.target.value)
        }
        className={selectClass}
      >
        <option value="all">All statuses</option>
        <option value="approved">Approved</option>
        <option value="declined">Declined</option>
      </select>

      <select
        aria-label="Filter by card network"
        value={filters.network}
        onChange={(event) =>
          updateFilter("network", event.target.value)
        }
        className={selectClass}
      >
        <option value="all">All networks</option>
        <option value="Visa">Visa</option>
        <option value="Mastercard">Mastercard</option>
      </select>

      <select
        aria-label="Sort transactions"
        value={filters.sort}
        onChange={(event) =>
          updateFilter("sort", event.target.value)
        }
        className={selectClass}
      >
        <option value="sequence">Transaction order</option>
        <option value="amount-desc">Highest amount</option>
        <option value="amount-asc">Lowest amount</option>
        <option value="profit-desc">Highest contribution</option>
        <option value="profit-asc">Lowest contribution</option>
        <option value="fee-desc">Highest fee</option>
        <option value="latency-desc">Highest latency</option>
        <option value="latency-asc">Lowest latency</option>
      </select>

      <button
        onClick={onExport}
        disabled={exportDisabled}
        className="ml-auto flex h-9 items-center gap-2 rounded-[4px] border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40"
      >
        <Download size={15} />
        Export CSV
      </button>
    </div>
  );
}
