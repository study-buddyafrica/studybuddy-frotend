import React, { useState, useEffect } from "react";
import axios from "axios";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { FHOST } from "@/lib/authHelpers";
import { authStorage } from "@/lib/authStorage";
import { formatEATDateTime } from "@/utils/dateUtils";

/** Payments active */
const _PAYMENTS_ENABLED = true;

const MyWallet = ({ userInfo }: any) => {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [historyFilter, setHistoryFilter] = useState("all");
  const [amount, setAmount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [depositAmount, setDepositAmount] = useState("");
  const [depositLoading, setDepositLoading] = useState(false);
  const [depositInfo, setDepositInfo] = useState<any>(null);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [walletError, setWalletError] = useState("");

  const formatKes = (n: any) =>
    `KES ${Number(n || 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const fetchWalletData = async () => {
    try {
      setLoading(true);
      setWalletError("");
      const token = authStorage.getAccessToken();
      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      };

      const walletResponse = await axios.get(`${FHOST}/api/wallet/`, {
        headers,
      });
      if (walletResponse.data?.results?.length > 0) {
        const wallet = walletResponse.data.results[0];
        setAmount(parseFloat(wallet.balance) || 0);
      }

      const transactionsResponse = await axios.get(
        `${FHOST}/api/transactions/`,
        { headers },
      );
      const transactions = transactionsResponse.data?.results || [];
      setTransactions(transactions);

    } catch (error: any) {
      console.error("Error fetching wallet data:", error);
      setWalletError(error.response?.data?.detail || "Could not load wallet information.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeposit = async (e: any) => {
    e.preventDefault();
    if (!depositAmount || parseFloat(depositAmount) <= 0) {
      setErrorMessage("Please enter a valid deposit amount.");
      return;
    }

    try {
      setDepositLoading(true);
      setErrorMessage("");
      const token = authStorage.getAccessToken();
      if (!token) {
        setErrorMessage("Authentication required. Please login again.");
        setDepositLoading(false);
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      };

      const payload = {
        amount: parseFloat(depositAmount),
        transaction_type: "deposit",
      };

      const response = await axios.post(
        `${FHOST}/api/transactions/paystack/initiate/`,
        payload,
        { headers },
      );

      if (response.status === 200 || response.status === 201) {
        const respData = response.data?.data || response.data;
        const checkoutUrl = respData.authorization_url || respData.checkout_url || respData.url;
        setDepositInfo({ ...respData, checkout_url: checkoutUrl });
        setShowCheckoutModal(true);
        setDepositAmount("");
        fetchWalletData();
        if (checkoutUrl) {
          window.open(checkoutUrl, "_blank");
        }
      }
    } catch (error: any) {
      console.error("Error initiating deposit:", error);
      const errorMsg =
        error.response?.data?.detail ||
        error.response?.data?.message ||
        "Failed to initiate deposit. Please try again.";
      setErrorMessage(errorMsg);
    } finally {
      setDepositLoading(false);
    }
  };

  useEffect(() => {
    if (userInfo?.id) {
      fetchWalletData();
    }
  }, [userInfo?.id]);

  const visibleTransactions = transactions.filter((transaction) => {
    if (historyFilter === "all") return true;
    if (historyFilter === "topups") return transaction.transaction_type === "deposit";
    if (historyFilter === "bookings") return transaction.transaction_type !== "deposit" && transaction.transaction_type !== "refund";
    return transaction.transaction_type === "refund";
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6 font-josefin text-[#0B2635]">
      <header className="flex items-center justify-between gap-4">
        <h1 className="font-lilita text-2xl sm:text-3xl">My Wallet</h1>
        <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-[#015575]">Student</span>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1.25fr_.9fr]">
        <section className="flex min-h-64 flex-col justify-between rounded-lg bg-[#006082] p-7 text-white shadow-sm sm:p-8">
          <div><p className="text-sm text-sky-100">Available Balance</p>
            {loading ? <div className="mt-3 h-12 w-48 animate-pulse rounded bg-white/20" /> : <p className="mt-2 text-4xl font-bold sm:text-5xl">KES {amount.toLocaleString("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>}
          </div>
          <div className="mt-10 border-t border-white/20 pt-4">
            <p className="text-sm text-sky-100">Transactions</p>
            <p className="mt-1 text-xl font-semibold">{loading ? "—" : transactions.length}</p>
          </div>
          {walletError && <div role="alert" className="mt-4 rounded-md bg-white/10 p-3 text-sm">{walletError}<button type="button" onClick={() => void fetchWalletData()} className="ml-2 underline">Retry</button></div>}
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold">Top Up Wallet</h2>
          <form className="mt-5 space-y-4" onSubmit={handleDeposit}>
            <div>
              <label className="mb-2 block text-xs font-medium text-slate-600" htmlFor="wallet-topup-amount">Amount (KES)</label>
              <div className="grid grid-cols-4 gap-2">
                {[1000, 2500, 5000].map((preset) => <button key={preset} type="button" onClick={() => setDepositAmount(String(preset))} className={`rounded-md border px-2 py-3 text-xs font-semibold ${depositAmount === String(preset) ? "border-[#006082] bg-[#006082] text-white" : "border-slate-300 text-slate-700 hover:bg-slate-50"}`}>KES {preset.toLocaleString("en-KE")}</button>)}
                <label htmlFor="wallet-topup-amount" className="flex cursor-pointer items-center justify-center rounded-md border border-slate-300 px-2 py-3 text-xs font-semibold text-slate-700 hover:bg-slate-50">Custom</label>
              </div>
              <input id="wallet-topup-amount" type="number" min="50" step="1" required value={depositAmount} onChange={(event) => setDepositAmount(event.target.value)} className="mt-3 w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm focus:border-sky-600 focus:outline-none" placeholder="Enter amount (minimum KES 50)" />
            </div>
            <div className="rounded-md border border-slate-200 bg-slate-50 p-3 text-sm"><p className="font-semibold">Payment method</p><p className="mt-1 text-slate-600">Paystack secure checkout</p></div>
            <button type="submit" disabled={depositLoading} className="w-full rounded-md bg-[#19B7EF] px-4 py-3 text-sm font-bold text-[#062B3A] hover:bg-sky-400 disabled:opacity-60">{depositLoading ? "Starting checkout…" : "Top up via Paystack"}</button>
            {errorMessage && <p role="alert" className="text-sm text-rose-700">{errorMessage}</p>}
          </form>
        </section>
      </div>

      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-5">
          <div><h2 className="text-lg font-bold">Transaction History</h2><p className="mt-1 text-xs text-slate-500">Wallet deposits and lesson transactions</p></div>
          <div className="flex flex-wrap gap-2">{[["all", "All"], ["topups", "Top-ups"], ["bookings", "Lesson Bookings"], ["refunds", "Refunds"]].map(([value, label]) => <button key={value} type="button" onClick={() => setHistoryFilter(value)} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${historyFilter === value ? "bg-[#006082] text-white" : "bg-sky-50 text-slate-700 hover:bg-sky-100"}`}>{label}</button>)}</div>
        </div>
        {loading ? <div className="space-y-3 p-5" aria-label="Loading transactions">{[0, 1, 2].map((item) => <div key={item} className="h-12 animate-pulse rounded bg-slate-100" />)}</div> : visibleTransactions.length === 0 ? <p className="p-10 text-center text-sm text-slate-500">No transactions found.</p> : (
          <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead className="bg-sky-50 text-xs text-slate-600"><tr>{["Date", "Description", "Reference", "Amount", "Status"].map((heading) => <th key={heading} className="px-4 py-3 font-semibold">{heading}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{visibleTransactions.map((transaction) => { const isDeposit = transaction.transaction_type === "deposit" || transaction.transaction_type === "refund"; return <tr key={transaction.id} className="text-slate-700"><td className="whitespace-nowrap px-4 py-4">{transaction.timestamp ? formatEATDateTime(transaction.timestamp) : "—"}</td><td className="px-4 py-4 font-medium">{transaction.description || (isDeposit ? "Wallet deposit" : "Lesson transaction")}</td><td className="px-4 py-4 text-xs text-slate-500">{transaction.reference || transaction.reference_id || "—"}</td><td className={`whitespace-nowrap px-4 py-4 font-semibold ${isDeposit ? "text-sky-700" : "text-slate-800"}`}>{isDeposit ? "+" : "−"}{formatKes(Math.abs(Number(transaction.amount || 0)))}</td><td className="px-4 py-4"><span className="rounded-full bg-sky-100 px-2.5 py-1 text-xs capitalize text-[#015575]">{transaction.status || "—"}</span></td></tr>; })}</tbody></table></div>
        )}
      </section>

      {showCheckoutModal && depositInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-xl font-semibold text-slate-700">
                Deposit initiated
              </h3>
              <button
                type="button"
                onClick={() => setShowCheckoutModal(false)}
                className="p-2 text-slate-500"
              >
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>
            {(depositInfo.checkout_url || depositInfo.authorization_url) && (
              <button
                type="button"
                onClick={() => window.open(depositInfo.checkout_url || depositInfo.authorization_url, "_blank")}
                className="w-full rounded-lg bg-[#015575] py-2 text-white hover:bg-[#01B0F1]"
              >
                Complete payment on Paystack
              </button>
            )}
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="fixed right-4 top-4 z-50 max-w-md rounded-lg bg-red-500 px-6 py-3 text-white shadow-lg">
          <div className="flex items-center justify-between gap-4">
            <span>{errorMessage}</span>
            <button type="button" onClick={() => setErrorMessage("")}>
              ×
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyWallet;
