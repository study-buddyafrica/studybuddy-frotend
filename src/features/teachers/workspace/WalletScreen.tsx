"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowDownToLine, Info, ShieldCheck, Wallet as WalletIcon } from "lucide-react";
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
} from "@/features/students/workspace/ui";
import { teacherApi } from "./api";
import { useTeacherResource } from "./useTeacherResource";
import { useTeacherWorkspace } from "./TeacherShell";
import {
  bookingAmount,
  bookingDisplayTitle,
  bookingSecondaryLabel,
  escrowStatusLabel,
  formatKES,
  formatShortDateEAT,
  splitSeventyThirty,
  teacherStatusLabel,
  teacherStatusTone,
} from "./format";
import type { SessionBooking, WalletData } from "./types";

const PHONE_RE = /^(\+?[1-9]\d{6,14}|0[17]\d{8})$/;

export default function TeacherWalletScreen() {
  const { profile } = useTeacherWorkspace();
  const walletState = useTeacherResource<WalletData>(() => teacherApi.getWallet(), []);
  const bookingsState = useTeacherResource<SessionBooking[]>(() => teacherApi.getSessionBookings(), []);

  const [amount, setAmount] = useState("");
  const [phone, setPhone] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    transaction_id?: string;
    status?: string;
    requested_amount?: number;
    payout_channel?: string;
    mpesa_phone?: string | null;
  } | null>(null);

  const wallet = walletState.data;
  const available = Number(wallet?.available_balance ?? wallet?.balance ?? 0);
  const held = wallet?.held_escrow_balance ?? "0.00";
  const pendingNet70 = wallet?.teacher_pending_net_70 ?? "0.00";
  const transactions = wallet?.recent_transactions ?? [];

  const bookings = useMemo(() => bookingsState.data || [], [bookingsState.data]);
  const ledgerRows = useMemo(
    () =>
      bookings
        .filter((b) => {
          const status = String(b.status || "").toLowerCase();
          return ["confirmed", "completed", "accepted", "pending"].includes(status);
        })
        .sort((a, b) => new Date(b.scheduled_start).getTime() - new Date(a.scheduled_start).getTime()),
    [bookings],
  );

  const openConfirm = (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    setResult(null);
    const numeric = Number(amount);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setFormError("Enter a withdrawal amount greater than 0.");
      return;
    }
    if (numeric > available) {
      setFormError("Withdrawal amount exceeds your available balance.");
      return;
    }
    const trimmedPhone = phone.trim().replace(/[\s\-()]/g, "");
    if (trimmedPhone && !PHONE_RE.test(trimmedPhone)) {
      setFormError("Enter a valid Kenyan M-Pesa number (07…/01…) or E.164 (+254…).");
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmWithdraw = async () => {
    setSubmitting(true);
    setFormError(null);
    try {
      const trimmedPhone = phone.trim().replace(/[\s\-()]/g, "");
      const response = await teacherApi.withdraw({
        amount: Number(amount).toFixed(2),
        ...(trimmedPhone ? { mpesa_phone: trimmedPhone } : {}),
      });
      setResult({
        transaction_id: response.transaction_id,
        status: response.status || "pending",
        requested_amount: response.requested_amount,
        payout_channel: response.payout_channel,
        mpesa_phone: response.mpesa_phone ?? (trimmedPhone || null),
      });
      setConfirmOpen(false);
      setAmount("");
      setPhone("");
      walletState.reload();
    } catch (error: any) {
      setFormError(error?.message || "Could not create the payout request.");
      setConfirmOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {walletState.error != null && (
        <ErrorBlock error={walletState.error} onRetry={walletState.reload} title="We couldn’t load your wallet" />
      )}
      {bookingsState.error != null && (
        <ErrorBlock error={bookingsState.error} onRetry={bookingsState.reload} title="We couldn’t load your lesson ledger" />
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#013349] to-[#015575] p-5 text-white shadow-sm sm:p-6 lg:col-span-2">
          <div
            className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#01B0F1]/20 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative">
            <p className="flex items-center gap-2 font-josefin text-[11px] font-semibold uppercase tracking-wider text-white/70">
              <WalletIcon className="h-4 w-4" aria-hidden="true" />
              Available for Withdrawal
            </p>
            <p className="mt-2 font-lilita text-4xl text-white">
              {walletState.loading && !wallet ? "…" : formatKES(available)}
            </p>
            <span className="mt-2 inline-flex rounded-full bg-white/10 px-3 py-1 font-josefin text-[11px] font-semibold text-white/90">
              70% Educator / 30% Platform Fee
            </span>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-white/10 p-4">
                <p className="font-josefin text-xs text-white/70">Held in escrow</p>
                <p className="font-josefin text-lg font-semibold text-white">
                  {walletState.loading && !wallet ? "…" : formatKES(held)}
                </p>
                <p className="font-josefin text-[11px] text-white/60">
                  Estimated educator net (70%): {formatKES(pendingNet70)}
                </p>
              </div>
              <div className="rounded-xl bg-white/10 p-4">
                <p className="font-josefin text-xs text-white/70">Payout recipient</p>
                <p className="font-josefin text-sm font-semibold text-white">
                  {profile?.paystack_recipient_code
                    ? "Paystack recipient configured"
                    : "Not configured yet"}
                </p>
                <p className="font-josefin text-[11px] text-white/60">
                  {profile?.paystack_recipient_code
                    ? "Payouts queue as pending Paystack transfers."
                    : "Payout requests stay pending until a recipient is set by the platform."}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="font-lilita text-xl text-[#015575]">Withdraw via M-Pesa / Paystack</h2>
          <p className="mt-1 font-josefin text-xs text-slate-500">
            Payout requests are queued for Paystack transfer. They are not an instant M-Pesa
            B2C payout and only change state after explicit confirmation.
          </p>
          <form onSubmit={openConfirm} className="mt-4 space-y-3">
            <div>
              <FieldLabel htmlFor="withdraw-amount">Withdrawal amount (KES)</FieldLabel>
              <div className="relative">
                <input
                  id="withdraw-amount"
                  type="number"
                  min={1}
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className={inputClass}
                  disabled={submitting}
                />
                <button
                  type="button"
                  onClick={() => setAmount(String(available))}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 font-josefin text-xs font-semibold text-[#01B0F1] hover:bg-slate-50"
                  disabled={submitting}
                >
                  MAX
                </button>
              </div>
            </div>
            <div>
              <FieldLabel htmlFor="withdraw-phone">M-Pesa number (optional)</FieldLabel>
              <input
                id="withdraw-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+2547…"
                className={inputClass}
                disabled={submitting}
                maxLength={20}
              />
            </div>
            {formError && (
              <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 font-josefin text-sm text-red-700">
                {formError}
              </p>
            )}
            <button type="submit" className={`${primaryButtonClass} w-full`} disabled={submitting || available <= 0}>
              <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
              Request payout
            </button>
          </form>
          <p className="mt-3 flex items-start gap-2 font-josefin text-[11px] text-slate-500">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#01B0F1]" aria-hidden="true" />
            The legacy M-Pesa Instant Payout modal (Stitch 329ee7120cd64e8bb42aa8e21a4df538) is a
            visual reference only. Native Daraja B2C payouts do not exist in the backend.
          </p>
        </section>
      </div>

      {result && (
        <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 font-josefin text-sm text-emerald-800">
          <p className="font-semibold">Payout request created</p>
          <p className="mt-1">
            Status: <strong>{result.status || "pending"}</strong>
            {result.transaction_id ? ` · Reference ${result.transaction_id}` : ""}
            {result.requested_amount !== undefined ? ` · ${formatKES(result.requested_amount)}` : ""}
          </p>
          <p className="mt-1 text-xs text-emerald-700">
            The amount was deducted from your available balance and recorded as a pending
            withdrawal. No provider transfer was dispatched by this screen.
          </p>
        </div>
      )}

      <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <h2 className="font-lilita text-xl text-[#015575]">Escrow Release Rules</h2>
        <p className="mt-1 flex items-start gap-2 font-josefin text-sm text-slate-600">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#01B0F1]" aria-hidden="true" />
          Escrow funds release automatically after session completion when attendance reaches ≥80%.
          Per-session attendance percentages are tracked during the live class and are not
          persisted as a dashboard metric, so this ledger does not display an attendance column.
        </p>
      </section>

      <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="font-lilita text-xl text-[#015575]">Lesson Escrow Ledger</h2>
          <p className="font-josefin text-xs text-slate-500">
            Built from your real bookings: lesson cost, estimated 70% educator net, escrow state,
            and booking status.
          </p>
        </div>

        {bookingsState.loading && !bookingsState.data ? (
          <LoadingBlock label="Loading lesson ledger…" />
        ) : ledgerRows.length === 0 ? (
          <EmptyState
            title="No escrow-backed lessons yet"
            description="Accepted, confirmed, and completed lessons will appear in this ledger."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left font-josefin text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wide text-slate-400">
                  <th className="py-2 pr-3 font-semibold">Date</th>
                  <th className="py-2 pr-3 font-semibold">Student &amp; Subject</th>
                  <th className="py-2 pr-3 text-right font-semibold">Lesson Cost</th>
                  <th className="py-2 pr-3 text-right font-semibold">Est. Educator Net (70%)</th>
                  <th className="py-2 pr-3 font-semibold">Escrow Status</th>
                  <th className="py-2 font-semibold">Booking</th>
                </tr>
              </thead>
              <tbody>
                {ledgerRows.slice(0, 20).map((booking) => {
                  const status = String(booking.status || "").toLowerCase();
                  const cost = bookingAmount(booking);
                  const split = splitSeventyThirty(cost);
                  return (
                    <tr key={booking.id} className="border-b border-slate-50 last:border-0">
                      <td className="py-2.5 pr-3 text-slate-500">
                        {formatShortDateEAT(booking.scheduled_start)}
                      </td>
                      <td className="py-2.5 pr-3">
                        <p className="font-semibold text-[#013349]">{booking.student_name || "Student"}</p>
                        <p className="text-xs text-slate-500">
                          {[bookingDisplayTitle(booking), bookingSecondaryLabel(booking)]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      </td>
                      <td className="py-2.5 pr-3 text-right font-semibold text-[#013349]">
                        {cost > 0 ? formatKES(cost) : "—"}
                      </td>
                      <td className="py-2.5 pr-3 text-right text-slate-600">
                        {cost > 0 ? formatKES(split.educator) : "—"}
                      </td>
                      <td className="py-2.5 pr-3">
                        <StatusPill
                          tone={
                            booking.escrow_status === "held"
                              ? "bg-amber-50 text-amber-700 border-amber-200"
                              : booking.escrow_status === "released"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-slate-100 text-slate-600 border-slate-200"
                          }
                        >
                          {escrowStatusLabel(booking.escrow_status, status)}
                        </StatusPill>
                      </td>
                      <td className="py-2.5">
                        <StatusPill tone={teacherStatusTone(status)}>
                          {teacherStatusLabel(status)}
                        </StatusPill>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <h2 className="font-lilita text-xl text-[#015575]">Recent Wallet Transactions</h2>
        <p className="font-josefin text-xs text-slate-500">
          Latest records from GET /api/wallet/ (up to 10)
        </p>
        {walletState.loading && !wallet ? (
          <LoadingBlock label="Loading transactions…" />
        ) : transactions.length === 0 ? (
          <EmptyState
            title="No wallet transactions yet"
            description="Escrow releases, credits, and withdrawal requests will appear here."
          />
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {transactions.map((tx) => (
              <li key={String(tx.id)} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="font-josefin text-sm font-semibold capitalize text-[#013349]">
                    {String(tx.transaction_type || "").replace(/_/g, " ")}
                  </p>
                  <p className="font-josefin text-xs text-slate-500">
                    {formatShortDateEAT(tx.created_at)} · {tx.reference || "—"}
                  </p>
                  {tx.description && (
                    <p className="truncate font-josefin text-xs text-slate-500">{tx.description}</p>
                  )}
                </div>
                <div className="text-right">
                  <p className="font-josefin text-sm font-semibold text-[#013349]">{formatKES(tx.amount)}</p>
                  <p className="font-josefin text-xs text-slate-500">{tx.status}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Confirm payout request"
        subtitle="This queues a pending Paystack transfer request. No instant M-Pesa B2C payout is dispatched."
        testId="withdraw-confirm-modal"
      >
        <div className="space-y-4">
          <dl className="grid gap-3 rounded-2xl border border-slate-100 bg-[#F5FAFF] p-4 sm:grid-cols-2">
            <div>
              <dt className="font-josefin text-[11px] uppercase tracking-wide text-slate-500">Amount</dt>
              <dd className="font-lilita text-xl text-[#015575]">{formatKES(amount)}</dd>
            </div>
            <div>
              <dt className="font-josefin text-[11px] uppercase tracking-wide text-slate-500">Payout channel</dt>
              <dd className="font-josefin text-sm font-semibold text-[#013349]">
                {phone.trim() ? "M-Pesa phone on Paystack transfer queue" : "Paystack transfer queue"}
              </dd>
            </div>
            {phone.trim() && (
              <div>
                <dt className="font-josefin text-[11px] uppercase tracking-wide text-slate-500">M-Pesa number</dt>
                <dd className="font-josefin text-sm font-semibold text-[#013349]">{phone.trim()}</dd>
              </div>
            )}
            <div>
              <dt className="font-josefin text-[11px] uppercase tracking-wide text-slate-500">Platform cut on withdrawal</dt>
              <dd className="font-josefin text-sm font-semibold text-[#013349]">KES 0.00 (70/30 already applied)</dd>
            </div>
          </dl>
          <p className="font-josefin text-sm text-slate-600">
            On confirmation, {formatKES(amount)} is deducted from your available balance and a
            pending withdrawal transaction is recorded. Your requested M-Pesa number is stored on
            the payout request; the provider transfer remains queued.
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setConfirmOpen(false)}
              className={secondaryButtonClass}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmWithdraw}
              className={primaryButtonClass}
              disabled={submitting}
            >
              {submitting ? "Submitting…" : "Confirm payout request"}
            </button>
          </div>
        </div>
      </Modal>

      <p className="font-josefin text-xs text-slate-400">
        Need to update your profile?{" "}
        <Link href="/teacher-dashboard/profile" className="font-semibold text-[#01B0F1] hover:text-[#015575]">
          Open Profile &amp; Verification
        </Link>
      </p>
    </div>
  );
}
