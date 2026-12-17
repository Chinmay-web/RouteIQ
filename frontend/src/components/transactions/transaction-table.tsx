"use client";

import type { Transaction } from "@/lib/types";
import {
  formatCurrency,
  formatLatency,
} from "@/lib/format";

type TransactionTableProps = {
  transactions: Transaction[];
  onSelect: (transaction: Transaction) => void;
};

export default function TransactionTable({
  transactions,
  onSelect,
}: TransactionTableProps) {
  return (
    <div className="max-h-[60vh] overflow-auto bg-white">
      <table className="w-full min-w-[780px] whitespace-nowrap text-left text-[13px]">
        <thead className="sticky top-0 z-10 bg-slate-50 text-xs text-slate-700 shadow-[0_1px_0_#e2e8f0]">
          <tr>
            <th scope="col" className="px-3 py-2.5 font-medium">
              Transaction ID
            </th>
            <th scope="col" className="px-3 py-2.5 text-right font-medium">
              Amount
            </th>
            <th scope="col" className="px-3 py-2.5 font-medium">
              Network
            </th>
            <th scope="col" className="px-3 py-2.5 font-medium">
              Processor
            </th>
            <th scope="col" className="px-3 py-2.5 font-medium">
              Status
            </th>
            <th scope="col" className="px-3 py-2.5 text-right font-medium">
              Fee
            </th>
            <th scope="col" className="px-3 py-2.5 text-right font-medium">
              Contribution
            </th>
            <th scope="col" className="px-3 py-2.5 text-right font-medium">
              Latency
            </th>
          </tr>
        </thead>

        <tbody>
          {transactions.map((transaction) => (
            <tr
              key={transaction.transaction_id}
              className="border-b border-slate-100 transition-colors last:border-0 hover:bg-slate-50"
            >
              <td className="px-3 py-2.5">
                <button
                  onClick={() => onSelect(transaction)}
                  className="font-medium text-[#3158d4] hover:underline"
                >
                  {transaction.transaction_id}
                </button>
              </td>

              <td className="px-3 py-2.5 text-right tabular-nums text-slate-800">
                {formatCurrency(transaction.amount)}
              </td>

              <td className="px-3 py-2.5 text-slate-600">
                {transaction.card_network}
              </td>

              <td className="px-3 py-2.5 text-slate-700">
                Processor {transaction.processor}
              </td>

              <td className="px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      transaction.approved
                        ? "bg-emerald-600"
                        : "bg-red-600"
                    }`}
                  />

                  <span
                    className={
                      transaction.approved
                        ? "text-emerald-700"
                        : "text-red-700"
                    }
                  >
                    {transaction.approved
                      ? "Approved"
                      : "Declined"}
                  </span>
                </div>
              </td>

              <td className="px-3 py-2.5 text-right tabular-nums text-slate-700">
                {formatCurrency(transaction.fee)}
              </td>

              <td className="px-3 py-2.5 text-right tabular-nums text-slate-700">
                {formatCurrency(transaction.profit)}
              </td>

              <td className="px-3 py-2.5 text-right tabular-nums text-slate-600">
                {formatLatency(transaction.latency)}
              </td>
            </tr>
          ))}

          {transactions.length === 0 && (
            <tr>
              <td
                colSpan={8}
                className="px-4 py-12 text-center text-slate-500"
              >
                No transactions match your filters.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
