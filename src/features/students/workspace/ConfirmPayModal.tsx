"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { studentApi, StudentApiError } from "./api";
import {
  Modal,
  primaryButtonClass,
  secondaryButtonClass,
} from "./ui";
import {
  bookingDisplayTitle,
  formatBookingWindow,
  formatKES,
} from "./format";
import type { SessionBooking, WalletData } from "./types";

interface ConfirmPayModalProps {
  booking: SessionBooking | null;
  wallet: WalletData | null;
  onClose: () => void;
  onPaid: (booking: SessionBooking) => void;
}

export default function ConfirmPayModal({
  booking,
  wallet,
  onClose,
  onPaid,
}: ConfirmPayModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);

  if (!booking) return null;

  const cost = Number(booking.total_amount ?? booking.cost ?? 0);
  const available = Number(wallet?.available_balance ?? wallet?.balance ?? 0);
  const shortfall = Number.isFinite(cost) && Number.isFinite(available) && cost > available;

  const handleConfirm = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const updated = await studentApi.confirmPay(booking.id);
      onPaid(updated);
    } catch (err: any) {
      const apiError = err as StudentApiError;
      setError({
        message: apiError?.message || "Could not confirm and pay for this lesson.",
        code: apiError?.code,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={Boolean(booking)}
      onClose={onClose}
      title="Confirm & pay escrow"
      subtitle="Funds are held in escrow until the lesson is completed and attendance is confirmed."
      testId="confirm-pay-modal"
    >
      <div className="space-y-4">
        <dl className="grid gap-3 rounded-2xl border border-slate-100 bg-[#F5FAFF] p-4 sm:grid-cols-2">
          <div>
            <dt className="font-josefin text-[11px] uppercase tracking-wide text-slate-500">Lesson</dt>
            <dd className="font-josefin text-sm font-semibold text-[#013349]">
              {bookingDisplayTitle(booking)}
            </dd>
          </div>
          <div>
            <dt className="font-josefin text-[11px] uppercase tracking-wide text-slate-500">Tutor</dt>
            <dd className="font-josefin text-sm font-semibold text-[#013349]">
              {booking.teacher_name || "Tutor"}
            </dd>
          </div>
          <div>
            <dt className="font-josefin text-[11px] uppercase tracking-wide text-slate-500">Scheduled slot</dt>
            <dd className="font-josefin text-sm font-semibold text-[#013349]">
              {formatBookingWindow(booking)}
            </dd>
          </div>
          <div>
            <dt className="font-josefin text-[11px] uppercase tracking-wide text-slate-500">Escrow amount</dt>
            <dd className="font-lilita text-lg text-[#015575]">{formatKES(cost)}</dd>
          </div>
        </dl>

        <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-white px-4 py-3">
          <span className="font-josefin text-sm text-slate-500">Wallet available</span>
          <span className="font-josefin text-sm font-semibold text-[#013349]">
            {wallet ? formatKES(available) : "Unavailable"}
          </span>
        </div>

        {shortfall && (
          <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-3 font-josefin text-sm text-amber-800">
            <p className="font-semibold">Insufficient wallet balance</p>
            <p className="mt-1">
              You need {formatKES(cost - available)} more to pay for this lesson.
            </p>
            <Link
              href="/student-dashboard/wallet"
              onClick={onClose}
              className="mt-2 inline-block font-josefin text-sm font-semibold text-[#015575] underline"
            >
              Top up your wallet
            </Link>
          </div>
        )}

        <p className="flex items-start gap-2 font-josefin text-xs text-slate-600">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#01B0F1]" aria-hidden="true" />
          On confirmation, {formatKES(cost)} moves from your wallet into escrow. The tutor
          receives their share only after the session is marked complete and attendance meets
          the 80% release threshold; otherwise the escrow is refunded.
        </p>

        {error && (
          <div role="alert" className="rounded-xl bg-red-50 px-3 py-2 font-josefin text-sm text-red-700">
            {error.message}
            {error.code === "INSUFFICIENT_FUNDS" && (
              <>
                {" "}
                <Link
                  href="/student-dashboard/wallet"
                  onClick={onClose}
                  className="font-semibold underline"
                >
                  Go to Wallet
                </Link>
              </>
            )}
          </div>
        )}

        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" onClick={onClose} className={secondaryButtonClass} disabled={submitting}>
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className={primaryButtonClass}
            disabled={submitting || shortfall}
          >
            {submitting ? "Locking escrow…" : `Confirm & pay ${formatKES(cost)}`}
          </button>
        </div>
      </div>
    </Modal>
  );
}
