"use client";

import React, { useState } from "react";
import axios from "axios";
import { FHOST } from "../constants/Functions";
import { authStorage } from "../../services/authStorage";

export interface PaystackDepositModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  defaultAmount?: string;
  title?: string;
}

export default function PaystackDepositModal({
  isOpen,
  onClose,
  onSuccess,
  defaultAmount = "",
  title = "Add Funds via Paystack",
}: PaystackDepositModalProps) {
  const [amount, setAmount] = useState(defaultAmount);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  if (!isOpen) return null;

  const handleInitiate = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount < 50) {
      setErrorMessage("Minimum deposit amount is KES 50.");
      return;
    }

    try {
      setLoading(true);
      setErrorMessage("");
      const token = authStorage.getAccessToken();
      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      };

      const response = await axios.post(
        `${FHOST}/api/transactions/paystack/initiate/`,
        {
          amount: parsedAmount,
          transaction_type: "deposit",
        },
        { headers }
      );

      const data = response.data?.data || response.data;
      const checkoutUrl = data?.authorization_url || data?.checkout_url || data?.url;

      if (checkoutUrl) {
        window.open(checkoutUrl, "_blank");
        setSuccessMessage("Checkout opened in a new tab. Complete your payment on Paystack.");
        if (onSuccess) onSuccess();
      } else {
        setErrorMessage("No checkout URL returned from payment provider.");
      }
    } catch (err: any) {
      console.error("Paystack initiation error:", err);
      setErrorMessage(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        "Failed to initiate Paystack deposit. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 font-josefin backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-100">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="font-lilita text-xl text-[#015575]">{title}</h2>
            <p className="text-xs text-slate-500 mt-0.5">Secure PCI-DSS compliant payment processing</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
          >
            ✕
          </button>
        </div>

        {errorMessage && (
          <div className="mt-4 rounded-xl bg-red-50 p-3 text-xs text-red-700 border border-red-100">
            {errorMessage}
          </div>
        )}
        {successMessage && (
          <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800 border border-emerald-100">
            {successMessage}
          </div>
        )}

        <form onSubmit={handleInitiate} className="mt-5 space-y-4">
          <div>
            <label htmlFor="deposit-amount" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Amount (KES)
            </label>
            <input
              id="deposit-amount"
              type="number"
              min="50"
              step="10"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 500"
              required
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-[#01B0F1] focus:ring-2 focus:ring-[#01B0F1]/20 transition"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-[#01B0F1] px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#0198d1] disabled:opacity-50 transition flex items-center gap-2"
            >
              {loading ? (
                <>
                  <span className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  <span>Initiating...</span>
                </>
              ) : (
                <span>Pay with Paystack</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
