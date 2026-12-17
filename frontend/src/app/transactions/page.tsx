"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import {
  useSimulation,
  defaultConfig,
} from "@/context/simulation-context";

import type { Transaction } from "@/lib/types";
import { formatNumber } from "@/lib/format";

import MetricCard from "@/components/dashboard/metric-card";
import TransactionTable from "@/components/transactions/transaction-table";
import TransactionFilters, {
  type FilterValues,
} from "@/components/transactions/transaction-filters";
import TransactionDetail from "@/components/transactions/transaction-detail";

const PAGE_SIZE = 25;

const initialFilters: FilterValues = {
  search: "",
  processor: "all",
  status: "all",
  network: "all",
  sort: "sequence",
};

export default function TransactionsPage() {
const {
  simulation: data,
  loading,
  error,
  executeSimulation,
} = useSimulation();

  const [filters, setFilters] = useState<FilterValues>(initialFilters);
  const [page, setPage] = useState(1);

  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null);

  async function loadTransactions() {
  await executeSimulation(
    data?.configuration ?? defaultConfig
  );
}

  const [previousData, setPreviousData] = useState(data);

  if (data !== previousData) {
    setPreviousData(data);
    setPage(1);
    setSelectedTransaction(null);
  }

  const filteredTransactions = useMemo(() => {
    if (!data) return [];

    const search = filters.search.trim().toLowerCase();

    const results = data.transactions.filter((transaction) => {
      const matchesSearch = transaction.transaction_id
        .toLowerCase()
        .includes(search);

      const matchesProcessor =
        filters.processor === "all" ||
        transaction.processor === filters.processor;

      const matchesStatus =
        filters.status === "all" ||
        (filters.status === "approved" && transaction.approved) ||
        (filters.status === "declined" && !transaction.approved);

      const matchesNetwork =
        filters.network === "all" ||
        transaction.card_network === filters.network;

      return (
        matchesSearch &&
        matchesProcessor &&
        matchesStatus &&
        matchesNetwork
      );
    });

    results.sort((a, b) => {
      switch (filters.sort) {
        case "amount-desc":
          return b.amount - a.amount;

        case "amount-asc":
          return a.amount - b.amount;

        case "profit-desc":
          return b.profit - a.profit;

        case "profit-asc":
          return a.profit - b.profit;

        case "fee-desc":
          return b.fee - a.fee;

        case "latency-desc":
          return b.latency - a.latency;

        case "latency-asc":
          return a.latency - b.latency;

        default:
          return a.transaction_index - b.transaction_index;
      }
    });

    return results;
  }, [data, filters]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTransactions.length / PAGE_SIZE)
  );

  const startIndex = (page - 1) * PAGE_SIZE;

  const visibleTransactions = filteredTransactions.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  function handleFilterChange(nextFilters: FilterValues) {
    setFilters(nextFilters);
    setPage(1);
  }

  function exportTransactions() {
    if (filteredTransactions.length === 0) return;

    const columns = Object.keys(
      filteredTransactions[0]
    ) as (keyof Transaction)[];

    function escapeCSV(value: unknown) {
      return `"${String(value ?? "").replace(/"/g, '""')}"`;
    }

    const rows = filteredTransactions.map((transaction) =>
      columns
        .map((column) => escapeCSV(transaction[column]))
        .join(",")
    );

    const csv = [columns.join(","), ...rows].join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "routeiq-transactions.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  }

  const paginationButton =
    "flex h-8 w-8 items-center justify-center rounded-[4px] border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[26px] font-semibold text-slate-900">
          Transactions
        </h1>

        <button
          onClick={loadTransactions}
          disabled={loading}
          className="rounded-[4px] border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          {loading ? "Loading..." : "Refresh data"}
        </button>
      </header>

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}

      {loading && !data && (
        <p role="status" className="text-sm text-slate-500">
          Loading transactions...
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

<span>Seed {data.configuration.seed}</span>
          </div>

          <section
            aria-label="Transaction summary"
            className="grid grid-cols-1 gap-px overflow-hidden rounded-[5px] border border-slate-200 bg-slate-200 sm:grid-cols-3"
          >
            <MetricCard
              label="Total transactions"
              value={formatNumber(data.metrics.total_transactions)}
              description="All payment attempts"
            />

            <MetricCard
              label="Approved"
              value={formatNumber(data.metrics.approved_transactions)}
              description="Successful payment attempts"
            />

            <MetricCard
              label="Declined"
              value={formatNumber(data.metrics.declined_transactions)}
              description="Unsuccessful payment attempts"
            />
          </section>

          <div className="overflow-hidden rounded-[5px] border border-slate-200 bg-white">
          <TransactionFilters
            filters={filters}
            onChange={handleFilterChange}
            onExport={exportTransactions}
            exportDisabled={filteredTransactions.length === 0}
          />



            <div className="flex flex-wrap items-center justify-between gap-3 border-y border-slate-200 px-4 py-2">
              <p
                aria-live="polite"
                className="text-[13px] text-slate-500"
              >
                Showing{" "}
                {filteredTransactions.length === 0
                  ? 0
                  : formatNumber(startIndex + 1)}
                {" – "}
                {formatNumber(
                  Math.min(
                    startIndex + PAGE_SIZE,
                    filteredTransactions.length
                  )
                )}{" "}
                of {formatNumber(filteredTransactions.length)} transactions
              </p>

              <div className="flex items-center gap-3">
                <button
                  aria-label="Previous page"
                  disabled={page === 1}
                  onClick={() => setPage((current) => current - 1)}
                  className={paginationButton}
                >
                  <ChevronLeft size={16} />
                </button>

                <span className="text-[13px] tabular-nums text-slate-600">
                  {page} / {totalPages}
                </span>

                <button
                  aria-label="Next page"
                  disabled={page >= totalPages}
                  onClick={() => setPage((current) => current + 1)}
                  className={paginationButton}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
            <TransactionTable
              transactions={visibleTransactions}
              onSelect={setSelectedTransaction}
            />
          </div>
        </>
      )}

      <TransactionDetail
        transaction={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
      />
    </div>
  );
}
