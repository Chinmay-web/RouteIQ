"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import type { Transaction } from "@/lib/types";
import {
  formatCurrency,
  formatLatency,
} from "@/lib/format";

type TransactionDetailProps = {
  transaction: Transaction | null;
  onClose: () => void;
};

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-2 text-[13px]">
      <span className="text-slate-600">{label}</span>
      <span className="text-right font-medium tabular-nums text-slate-800">
        {value}
      </span>
    </div>
  );
}

export default function TransactionDetail({
  transaction,
  onClose,
}: TransactionDetailProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (transaction && dialog && !dialog.open) {
      dialog.showModal();
    } else if (!transaction && dialog?.open) {
      dialog.close();
    }
  }, [transaction]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="transaction-detail-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-[440px] border-0 bg-white p-0 shadow-xl backdrop:bg-slate-900/30"
    >
      {transaction && (
        <div className="h-full overflow-y-auto">
          <header className="sticky top-0 z-10 flex items-center justify-between bg-white border-b border-slate-200 px-5 py-3">
            <h2
              id="transaction-detail-title"
              className="text-lg font-semibold text-slate-900"
            >
              Transaction details
            </h2>

            <button
              onClick={onClose}
              aria-label="Close transaction details"
              className="rounded p-2 text-slate-500 hover:bg-slate-100"
            >
              <X size={20} />
            </button>
          </header>

          <div className="space-y-5 p-5">
            <div>
              <p className="text-sm text-slate-500">
                {transaction.transaction_id}
              </p>

              <p className="mt-2 text-3xl font-semibold tabular-nums text-slate-900">
                {formatCurrency(transaction.amount)}
              </p>

              <div className="mt-3 flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${
                    transaction.approved
                      ? "bg-emerald-600"
                      : "bg-red-600"
                  }`}
                />

                <span
                  className={`text-sm font-medium ${
                    transaction.approved
                      ? "text-emerald-700"
                      : "text-red-700"
                  }`}
                >
                  {transaction.approved
                    ? "Approved"
                    : "Declined"}
                </span>
              </div>
            </div>

            <section className="border-t border-slate-200 pt-4">
              <h3 className="mb-2 text-sm font-semibold text-slate-900">
                Financial breakdown
              </h3>

              <DetailRow
                label="Transaction amount"
                value={formatCurrency(transaction.amount)}
              />

              <DetailRow
                label="Contribution margin"
                value={`${(
                  transaction.contribution_margin * 100
                ).toFixed(1)}%`}
              />

              <DetailRow
                label="Potential gross contribution"
                value={formatCurrency(
                  transaction.gross_contribution
                )}
              />

              <DetailRow
                label="Processing fee"
                value={formatCurrency(transaction.fee)}
              />

              <DetailRow
                label="Net contribution"
                value={formatCurrency(transaction.profit)}
              />
            </section>

            <section className="border-t border-slate-200 pt-4">
              <h3 className="mb-2 text-sm font-semibold text-slate-900">
                Routing information
              </h3>

              <DetailRow
                label="Selected processor"
                value={`Processor ${transaction.processor}`}
              />

              <DetailRow
                label="Simulated approval probability"
                value={`${(
                  transaction.approval_probability * 100
                ).toFixed(2)}%`}
              />

              <DetailRow
                label="Processing latency"
                value={formatLatency(transaction.latency)}
              />

              <DetailRow
                label="Transaction sequence"
                value={String(
                  transaction.transaction_index + 1
                )}
              />
            </section>

            <section className="border-t border-slate-200 pt-4">
              <h3 className="mb-2 text-sm font-semibold text-slate-900">
                Payment information
              </h3>

              <DetailRow
                label="Card network"
                value={transaction.card_network}
              />

              <DetailRow
                label="Card type"
                value={transaction.card_type}
              />

              <DetailRow
                label="Merchant category"
                value={transaction.merchant_category}
              />

              <DetailRow
                label="Currency"
                value={transaction.currency}
              />

              <DetailRow
                label="Country"
                value={transaction.country}
              />

              <DetailRow
                label="Transaction hour"
                value={`${String(transaction.hour).padStart(
                  2,
                  "0"
                )}:00`}
              />
            </section>

            <p className="text-xs leading-relaxed text-slate-500">
              This transaction was generated in a simulated
              payment environment. No real payment was processed.
            </p>
          </div>
        </div>
      )}
    </dialog>
  );
}
