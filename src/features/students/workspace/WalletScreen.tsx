"use client";

import React, { useState } from "react";
import { ArrowDownToLine, ExternalLink, ShieldCheck, Wallet as WalletIcon } from "lucide-react";
import { studentApi, StudentApiError } from "./api";
import { useStudentResource } from "./useStudentResource";
import {
  EmptyState,
  ErrorBlock,
  FieldLabel,
  LoadingBlock,
  Modal,
  StatusPill,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "./ui";
import { formatKES, formatShortDateEAT } from "./format";
import type { DepositInitiation, WalletData } from "./types";

const QUICK_AMOUNTS = ["500", "1000", "2000", "5000"];

export default function WalletScreen() {
  const walletState = useStudentResource<WalletData>(() => studentApi.getWallet(), []);
  const [amount, setAmount] = useState("");
  const [initiating, setInitiating] = useState(false);
  const [depositError, setDepositError] = useState<string | null>(null);
  const [checkout, setCheckout] = useState<DepositInitiation | null>(null);

  const wallet = walletState.data;
  const available = wallet?.available_balance ?? wallet?.balance ?? "0.00";
  const held = wallet?.held_escrow_balance ?? "0.00";
  const transactions = wallet?.recent_transactions ?? [];

  const handleInitiate = async (event: React.FormEvent) => {
    event.preventDefault();
    setDepositError(null);
    const numeric = Number(amount);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setDepositError("Enter a valid top-up amount greater than 0.");
      return;
    }
    setInitiating(true);
    try {
      const result = await studentApi.initiateDeposit(numeric.toFixed(2));
      if (!result.checkout_url) {
        setDepositError("The payment gateway did not return a checkout link. Please try again.");
        return;
      }
      setCheckout(result);
      walletState.reload();
    } catch (error: any) {
      const apiError = error as StudentApiError;
      setDepositError(apiError?.message || "Could not start the Paystack checkout.");
    } finally {
      setInitiating(false);
    }
  };

  return (
    <div className="space-y-5">
      {walletState.error != null && (
        <ErrorBlock error={walletState.error} onRetry={walletState.reload} title="We couldn’t load your wallet" />
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Balance card */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#013349] to-[#015575] p-5 text-white shadow-sm sm:p-6">
          <div
            className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#01B0F1]/20 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative">
            <p className="flex items-center gap-2 font-josefin text-[11px] font-semibold uppercase tracking-wider text-white/70">
              <WalletIcon className="h-4 w-4" aria-hidden="true" />
              Student Wallet
            </p>
            <p className="mt-3 font-josefin text-xs text-white/70">Available balance</p>
            <p className="font-lilita text-3xl text-white">
              {walletState.loading && !wallet ? "…" : formatKES(available)}
            </p>
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-white/10 p-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#01B0F1]" aria-hidden="true" />
              <div>
                <p className="font-josefin text-xs text-white/70">Held in escrow for lessons</p>
                <p className="font-josefin text-sm font-semibold text-white">{formatKES(held)}</p>
              </div>
            </div>
            {wallet?.account_type && (
              <p className="mt-3 font-josefin text-[11px] uppercase tracking-wider text-white/50">
                Account type: {wallet.account_type}
              </p>
            )}
          </div>
        </section>

        {/* Top-up form */}
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6 lg:col-span-2">
          <h2 className="font-lilita text-xl text-[#015575]">Top up your wallet</h2>
          <p className="mt-1 font-josefin text-sm text-slate-500">
            Top-ups are processed through a Paystack hosted checkout. M-Pesa is available as a
            payment method inside Paystack&apos;s checkout page.
          </p>

          <form onSubmit={handleInitiate} className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
              <div>
                <FieldLabel htmlFor="topup-amount">Amount (KES)</FieldLabel>
                <input
                  id="topup-amount"
                  type="number"
                  min={1}
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="e.g. 2000"
                  className={inputClass}
                  disabled={initiating}
                />
              </div>
              <button type="submit" className={primaryButtonClass} disabled={initiating}>
                <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
                {initiating ? "Opening checkout…" : "Top up with Paystack"}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {QUICK_AMOUNTS.map((quick) => (
                <button
                  key={quick}
                  type="button"
                  onClick={() => setAmount(quick)}
                  className={secondaryButtonClass}
                  disabled={initiating}
                >
                  KES {Number(quick).toLocaleString()}
                </button>
              ))}
            </div>
          </form>

          {depositError && (
            <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 font-josefin text-sm text-red-700">
              {depositError}
            </p>
          )}

          <div className="mt-4 rounded-xl border border-slate-100 bg-[#F5FAFF] p-3 font-josefin text-xs text-slate-600">
            <strong className="text-[#015575]">Note:</strong> The legacy M-Pesa Express STK Push
            prompt (Figma frame 216:8890) is deferred. The backend exposes no native Safaricom
            Daraja STK endpoint — deposits use{" "}
            <code className="rounded bg-white px-1 py-0.5 text-[11px]">POST /api/wallet/deposit/</code>{" "}
            which returns a Paystack <code className="rounded bg-white px-1 py-0.5 text-[11px]">checkout_url</code>.
          </div>
        </section>
      </div>

      {/* Transactions */}
      <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-lilita text-xl text-[#015575]">Recent Transactions</h2>
            <p className="font-josefin text-xs text-slate-500">
              Your latest wallet activity (up to 10 records from GET /api/wallet/)
            </p>
          </div>
        </div>

        {walletState.loading && !wallet ? (
          <LoadingBlock label="Loading transactions…" />
        ) : transactions.length === 0 ? (
          <EmptyState
            title="No transactions yet"
            description="Wallet top-ups, escrow holds, and refunds will appear here."
          />
        ) : (
          <>
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full min-w-[640px] text-left font-josefin text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wide text-slate-400">
                    <th className="py-2 pr-3 font-semibold">Date</th>
                    <th className="py-2 pr-3 font-semibold">Type</th>
                    <th className="py-2 pr-3 font-semibold">Description</th>
                    <th className="py-2 pr-3 font-semibold">Reference</th>
                    <th className="py-2 pr-3 text-right font-semibold">Amount</th>
                    <th className="py-2 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={String(tx.id)} className="border-b border-slate-50 last:border-0">
                      <td className="py-2.5 pr-3 text-slate-500">{formatShortDateEAT(tx.created_at)}</td>
                      <td className="py-2.5 pr-3 capitalize text-[#013349]">
                        {String(tx.transaction_type || "").replace(/_/g, " ")}
                      </td>
                      <td className="max-w-[220px] truncate py-2.5 pr-3 text-slate-500">
                        {tx.description || "—"}
                      </td>
                      <td className="max-w-[180px] truncate py-2.5 pr-3 font-mono text-xs text-slate-500">
                        {tx.reference || "—"}
                      </td>
                      <td className="py-2.5 pr-3 text-right font-semibold text-[#013349]">
                        {formatKES(tx.amount)}
                      </td>
                      <td className="py-2.5">
                        <StatusPill
                          tone={
                            tx.status === "completed"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : tx.status === "pending"
                                ? "bg-amber-50 text-amber-700 border-amber-200"
                                : "bg-slate-100 text-slate-600 border-slate-200"
                          }
                        >
                          {tx.status}
                        </StatusPill>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-3 sm:hidden">
              {transactions.map((tx) => (
                <div key={String(tx.id)} className="rounded-xl border border-slate-100 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-josefin text-sm font-semibold capitalize text-[#013349]">
                      {String(tx.transaction_type || "").replace(/_/g, " ")}
                    </p>
                    <p className="font-josefin text-sm font-semibold text-[#013349]">
                      {formatKES(tx.amount)}
                    </p>
                  </div>
                  <p className="mt-1 font-josefin text-xs text-slate-500">
                    {formatShortDateEAT(tx.created_at)} · {tx.status}
                  </p>
                  {tx.description && (
                    <p className="mt-1 font-josefin text-xs text-slate-500">{tx.description}</p>
                  )}
                  <p className="mt-1 truncate font-mono text-[11px] text-slate-400">{tx.reference}</p>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      <Modal
        open={Boolean(checkout)}
        onClose={() => setCheckout(null)}
        title="Complete top-up on Paystack"
        subtitle="Paystack hosts the secure checkout page where you can pay with M-Pesa or card."
        testId="paystack-checkout-modal"
      >
        {checkout && (
          <div className="space-y-4">
            <dl className="grid gap-3 rounded-2xl border border-slate-100 bg-[#F5FAFF] p-4 sm:grid-cols-2">
              <div>
                <dt className="font-josefin text-[11px] uppercase tracking-wide text-slate-500">Top-up amount</dt>
                <dd className="font-josefin text-sm font-semibold text-[#013349]">
                  {formatKES(checkout.amount)}
                </dd>
              </div>
              <div>
                <dt className="font-josefin text-[11px] uppercase tracking-wide text-slate-500">Transaction fee</dt>
                <dd className="font-josefin text-sm font-semibold text-[#013349]">
                  {formatKES(checkout.fee)}
                </dd>
              </div>
              <div>
                <dt className="font-josefin text-[11px] uppercase tracking-wide text-slate-500">Total charged</dt>
                <dd className="font-lilita text-lg text-[#015575]">{formatKES(checkout.total_charged)}</dd>
              </div>
              {checkout.transaction_id && (
                <div className="min-w-0">
                  <dt className="font-josefin text-[11px] uppercase tracking-wide text-slate-500">Reference</dt>
                  <dd className="truncate font-mono text-xs text-slate-600">{checkout.transaction_id}</dd>
                </div>
              )}
            </dl>
            <p className="font-josefin text-sm text-slate-600">
              Click below to open the secure Paystack checkout in a new tab. Your wallet is
              credited after Paystack confirms the payment via webhook.
            </p>
            {checkout.checkout_url && (
              <a
                href={checkout.checkout_url}
                target="_blank"
                rel="noopener noreferrer"
                className={primaryButtonClass}
              >
                Continue to Paystack checkout
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            <div className="flex justify-end">
              <button type="button" onClick={() => setCheckout(null)} className={secondaryButtonClass}>
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
