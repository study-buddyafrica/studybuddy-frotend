import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { authStorage } from "../../services/authStorage";
import { authService } from "../../services/authService";
import { getApiErrorMessage as getErrorMessage } from "../../utils/errorMessages";
import DashboardPageShell, {
  DashboardCard,
} from "../layout/DashboardPageShell";

const FHOST =
  process.env.REACT_APP_API_URL ||
  "https://studybuddy-backend-6vya.onrender.com";

/* ---------- Helpers ---------- */
const formatKES = (amount) => {
  if (amount == null || isNaN(amount)) return "KES 0";
  return `KES ${Number(amount).toLocaleString("en-KE", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
};

const formatEAT = (value) => {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleString("en-KE", {
      timeZone: "Africa/Nairobi",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return "—";
  }
};

/* ---------- Component ---------- */
const TeacherMyWallet = () => {
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Forms
  const [showWithdrawForm, setShowWithdrawForm] = useState(false);
  const [showDepositForm, setShowDepositForm] = useState(false);
  const [amount, setAmount] = useState("");

  /* ---------- Fetch wallet + ledger ---------- */
  const fetchWalletData = useCallback(async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    let token = authStorage.getAccessToken();
    if (!token && authStorage.getRefreshToken()) {
      try {
        token = await authService.refreshToken();
      } catch (e) {
        console.error("Token refresh failed", e);
      }
    }

    if (!token) {
      setError("Your session has expired. Please sign in again.");
      setLoading(false);
      return;
    }

    try {
      const [walletRes, txRes] = await Promise.all([
        axios.get(`${FHOST}/api/wallet/`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios
          .get(`${FHOST}/api/wallet/transactions/`, {
            headers: { Authorization: `Bearer ${token}` },
          })
          .catch(() => ({ data: [] })),
      ]);

      const walletData = walletRes.data?.results
        ? walletRes.data.results[0]
        : walletRes.data;

      setWallet(walletData || { balance: 0, pending_balance: 0 });

      const txList = txRes.data?.results || txRes.data || [];
      setTransactions(Array.isArray(txList) ? txList : []);
    } catch (err) {
      console.error("Wallet fetch error:", err);
      setError(getErrorMessage(err, "Could not load wallet data."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWalletData();
  }, [fetchWalletData]);

  /* ---------- Shared money action (deposit or withdraw) ---------- */
  const handleMoneyAction = async (e, type) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const value = parseFloat(amount);
    if (!value || value <= 0) {
      setError("Please enter a valid amount greater than zero.");
      return;
    }

    setProcessing(true);

    let token = authStorage.getAccessToken();
    if (!token && authStorage.getRefreshToken()) {
      try {
        token = await authService.refreshToken();
      } catch (e) {
        console.error(e);
      }
    }

    if (!token) {
      setError("Your session has expired. Please sign in again.");
      setProcessing(false);
      return;
    }

    const endpoint =
      type === "withdraw"
        ? `${FHOST}/api/wallet/withdraw/`
        : `${FHOST}/api/wallet/deposit/`;

    try {
      const res = await axios.post(
        endpoint,
        { amount: value },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      setSuccess(
        res.data?.message ||
          (type === "withdraw"
            ? `Withdrawal of ${formatKES(value)} requested successfully.`
            : `Successfully deposited ${formatKES(value)}.`),
      );
      setAmount("");
      setShowWithdrawForm(false);
      setShowDepositForm(false);

      // Refresh balance + ledger
      await fetchWalletData();
    } catch (err) {
      console.error(`${type} error:`, err);
      setError(
        getErrorMessage(
          err,
          type === "withdraw"
            ? "Withdrawal failed. Please try again."
            : "Deposit failed. Please try again.",
        ),
      );
    } finally {
      setProcessing(false);
    }
  };

  /* ---------- Transaction type badge ---------- */
  const getTxBadge = (tx) => {
    const type = (tx.type || tx.transaction_type || "").toLowerCase();

    if (
      type.includes("deposit") ||
      type.includes("credit") ||
      type.includes("earning")
    ) {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
          Earning / Deposit
        </span>
      );
    }
    if (type.includes("withdraw") || type.includes("payout")) {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
          Withdrawal
        </span>
      );
    }
    if (
      type.includes("payment") ||
      type.includes("debit") ||
      type.includes("session")
    ) {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
          Session Payment
        </span>
      );
    }
    return (
      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
        {type || "Transaction"}
      </span>
    );
  };

  const isCredit = (tx) => {
    const type = (tx.type || tx.transaction_type || "").toLowerCase();
    return (
      type.includes("deposit") ||
      type.includes("credit") ||
      type.includes("earning") ||
      type.includes("session")
    );
  };

  /* ---------- Render ---------- */
  return (
    <DashboardPageShell
      title="My Wallet"
      subtitle="View earnings, withdraw funds and track your transaction history"
    >
      {/* Alerts */}
      {error && (
        <div className="mb-4 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 font-josefin text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-4 p-4 rounded-xl bg-green-50 border border-green-200 text-green-700 font-josefin text-sm">
          {success}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#015575]" />
        </div>
      ) : (
        <>
          {/* Balance Cards */}
          <div className="grid gap-4 md:grid-cols-2 mb-6">
            <DashboardCard>
              <p className="font-josefin text-sm text-gray-500 mb-1">
                Available Balance
              </p>
              <h2 className="text-3xl md:text-4xl font-semibold text-[#015575]">
                {formatKES(wallet?.balance ?? 0)}
              </h2>
            </DashboardCard>

            <DashboardCard>
              <p className="font-josefin text-sm text-gray-500 mb-1">
                Pending / In Escrow
              </p>
              <h2 className="text-3xl md:text-4xl font-semibold text-[#015575]">
                {formatKES(wallet?.pending_balance ?? wallet?.escrow ?? 0)}
              </h2>
            </DashboardCard>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3 mb-6">
            <button
              onClick={() => {
                setShowWithdrawForm((v) => !v);
                setShowDepositForm(false);
              }}
              className="px-6 py-3 rounded-xl bg-[#015575] hover:bg-[#01445c] text-white font-josefin font-medium transition"
            >
              {showWithdrawForm ? "Cancel" : "Withdraw Funds"}
            </button>

            <button
              onClick={() => {
                setShowDepositForm((v) => !v);
                setShowWithdrawForm(false);
              }}
              className="px-6 py-3 rounded-xl border-2 border-[#015575] text-[#015575] hover:bg-[#015575] hover:text-white font-josefin font-medium transition"
            >
              {showDepositForm ? "Cancel" : "Deposit Funds"}
            </button>
          </div>

          {/* Withdraw Form */}
          {showWithdrawForm && (
            <DashboardCard className="mb-6">
              <h3 className="mb-4 text-lg font-semibold text-[#015575]">
                Request Withdrawal
              </h3>
              <form onSubmit={(e) => handleMoneyAction(e, "withdraw")}>
                <label className="block text-sm font-josefin font-medium text-gray-700 mb-2">
                  Amount (KES)
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="e.g. 1000"
                    className="flex-1 rounded-xl border border-gray-300 px-4 py-2.5 font-josefin focus:ring-2 focus:ring-[#01B0F1] focus:border-transparent"
                    required
                  />
                  <button
                    type="submit"
                    disabled={processing}
                    className="px-6 py-2.5 rounded-xl bg-[#015575] hover:bg-[#01445c] text-white font-josefin font-medium transition disabled:opacity-60"
                  >
                    {processing ? "Processing…" : "Request Withdrawal"}
                  </button>
                </div>
                <p className="mt-2 text-xs text-gray-500 font-josefin">
                  Withdrawals are usually processed within 1–3 business days.
                </p>
              </form>
            </DashboardCard>
          )}

          {/* Deposit Form */}
          {showDepositForm && (
            <DashboardCard className="mb-6">
              <h3 className="mb-4 text-lg font-semibold text-[#015575]">
                Deposit Funds
              </h3>
              <form onSubmit={(e) => handleMoneyAction(e, "deposit")}>
                <label className="block text-sm font-josefin font-medium text-gray-700 mb-2">
                  Amount (KES)
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="e.g. 500"
                    className="flex-1 rounded-xl border border-gray-300 px-4 py-2.5 font-josefin focus:ring-2 focus:ring-[#01B0F1] focus:border-transparent"
                    required
                  />
                  <button
                    type="submit"
                    disabled={processing}
                    className="px-6 py-2.5 rounded-xl bg-[#01B0F1] hover:bg-[#0199d4] text-white font-josefin font-medium transition disabled:opacity-60"
                  >
                    {processing ? "Processing…" : "Confirm Deposit"}
                  </button>
                </div>
              </form>
            </DashboardCard>
          )}

          {/* Transaction History */}
          <h3 className="mb-4 text-xl font-semibold text-[#015575]">
            Transaction History
          </h3>

          {transactions.length === 0 ? (
            <DashboardCard>
              <p className="text-center py-12 font-josefin text-gray-500">
                No transactions yet.
              </p>
            </DashboardCard>
          ) : (
            <div className="space-y-3">
              {transactions.map((tx) => (
                <DashboardCard key={tx.id || tx.reference} className="!p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        {getTxBadge(tx)}
                        <span className="font-josefin text-sm text-gray-500">
                          {formatEAT(tx.created_at || tx.timestamp || tx.date)}
                        </span>
                      </div>
                      <p className="font-josefin text-gray-800">
                        {tx.description ||
                          tx.narrative ||
                          tx.reference ||
                          "Wallet transaction"}
                      </p>
                    </div>

                    <div className="text-right">
                      <p
                        className={`font-lilita text-lg ${
                          isCredit(tx) ? "text-green-600" : "text-red-600"
                        }`}
                      >
                        {isCredit(tx) ? "+" : "-"}
                        {formatKES(Math.abs(tx.amount || tx.value || 0))}
                      </p>
                      {tx.balance_after != null && (
                        <p className="text-xs text-gray-500 font-josefin">
                          Balance: {formatKES(tx.balance_after)}
                        </p>
                      )}
                    </div>
                  </div>
                </DashboardCard>
              ))}
            </div>
          )}

          <div className="mt-6 text-center">
            <button
              onClick={fetchWalletData}
              className="text-sm font-josefin text-[#015575] hover:underline"
            >
              Refresh wallet
            </button>
          </div>
        </>
      )}
    </DashboardPageShell>
  );
};

export default TeacherMyWallet;
