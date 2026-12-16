import React, { useState, useEffect } from "react";
import axios from "axios";
import { FHOST } from "@/lib/authHelpers";
import { formatEATDate } from "@/utils/dateUtils";
import { XMarkIcon } from '@heroicons/react/24/outline';
import { 
  FaMobileAlt, 
  FaDownload, 
  FaTimes
} from 'react-icons/fa';
import { authStorage } from "@/lib/authStorage";

const MyWallet = ({ userInfo }: any) => {
  const [showPopup, setShowPopup] = useState(false);
  const [showWithdrawalModal, setShowWithdrawalModal] = useState(false);
  const [topupHistory, setTopupHistory] = useState<any[]>([]);
  const [withdrawalHistory, setWithdrawalHistory] = useState<any[]>([]);
  const [amount, setAmount] = useState(0);
  const [withdrawalAmount, setWithdrawalAmount] = useState('');
  const [mpesaNumber, setMpesaNumber] = useState('');
  const [depositAmount, setDepositAmount] = useState('');
  const [depositLoading, setDepositLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [depositInfo, setDepositInfo] = useState<any>(null);
  const [_showDepositInfoModal, _setShowDepositInfoModal] = useState(false);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);


  const parseDetails = (details: any) => {
    if (!details) return {};
    if (typeof details === 'object') return details;
    try {
      return JSON.parse(details);
    } catch {
      return { raw: details };
    }
  };

 const fetchTransactionHistory = async () => {
   try {
     setLoading(true);
     setErrorMessage("");
     const token = authStorage.getAccessToken(); // ← changed
     if (!token) {
       setErrorMessage("No authentication token found. Please login again.");
       return;
     }

     const headers = {
       Authorization: `Bearer ${token}`,
       "Content-Type": "application/json",
     };

     console.log("Fetching wallet data for user:", userInfo?.id);

     // Fetch wallet info using new API
     try {
       const walletResponse = await axios.get(`${FHOST}/api/wallet/`, {
         headers,
       });
       console.log("Wallet API response:", walletResponse.data);

       if (walletResponse.data?.results?.length > 0) {
         // Find wallet for current user (in case multiple wallets returned)
         const userWallet =
           walletResponse.data.results.find((w: any) => w.user === userInfo?.id) ||
           walletResponse.data.results[0];
         const currentBalance = parseFloat(userWallet.balance) || 0;
         console.log(
           "Current wallet balance:",
           currentBalance,
           "Wallet data:",
           userWallet,
         );
         setAmount(currentBalance);
       } else {
         console.warn(
           "No wallet found in response. Creating wallet might be needed.",
         );
         setAmount(0);
       }
     } catch (walletError: any) {
       console.error("Error fetching wallet:", walletError);
       setErrorMessage(
         `Wallet error: ${walletError.response?.data?.detail || walletError.message}`,
       );
     }

     // Fetch transactions using new API
     try {
       const transactionsResponse = await axios.get(
         `${FHOST}/api/transactions/`,
         { headers },
       );
       console.log("Transactions API response:", transactionsResponse.data);
       const transactions = (transactionsResponse.data?.results || []).map(
         (t: any) => ({
           ...t,
           details: parseDetails(t.details || t.metadata || t.metadata_info),
         }),
       );

       const deposits = transactions.filter(
         (t: any) => t.transaction_type === "deposit",
       );
       const withdrawals = transactions.filter(
         (t: any) => t.transaction_type === "withdrawal",
       );

       console.log(
         "Deposits found:",
         deposits.length,
         "Withdrawals found:",
         withdrawals.length,
       );
       setTopupHistory(deposits);
       setWithdrawalHistory(withdrawals);
     } catch (transError: any) {
       console.error("Error fetching transactions:", transError);
       setErrorMessage(
         `Transactions error: ${transError.response?.data?.detail || transError.message}`,
       );
       setTopupHistory([]);
       setWithdrawalHistory([]);
     }

   } catch (err: any) {
     console.error("Error fetching transaction history:", err);
     const errorMsg =
       err.response?.data?.detail ||
       err.response?.data?.message ||
       err.message ||
       "Failed to load wallet data.";
     setErrorMessage(`Error: ${errorMsg}`);
     setTopupHistory([]);
     setWithdrawalHistory([]);
   } finally {
     setLoading(false);
   }
 };

const handleWithdrawal = async (e: any) => {
  e.preventDefault();
  if (!withdrawalAmount || !mpesaNumber) {
    setErrorMessage("Please fill in all fields");
    return;
  }

  if (parseFloat(withdrawalAmount) > amount) {
    setErrorMessage("Withdrawal amount cannot exceed available earnings");
    return;
  }

  try {
    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");
    const token = authStorage.getAccessToken(); // ← changed
    const headers = {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };

    // Use new withdrawal API endpoint
    const response = await axios.post(
      `${FHOST}/api/withdraw/`,
      {
        amount: parseFloat(withdrawalAmount),
        account_number: mpesaNumber,
        payment_method: "mpesa",
      },
      { headers },
    );

    if (response.status === 200 || response.status === 201) {
      setSuccessMessage(
        "Withdrawal initiated successfully! You will receive the funds in your M-Pesa account shortly.",
      );
      setShowWithdrawalModal(false);
      setWithdrawalAmount("");
      setMpesaNumber("");
      fetchTransactionHistory();
    }
  } catch (error: any) {
    console.error("Error initiating withdrawal:", error);
    const errorMsg =
      error.response?.data?.detail ||
      error.response?.data?.message ||
      "Failed to initiate withdrawal. Please try again.";
    setErrorMessage(errorMsg);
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
    setSuccessMessage("");
    const token = authStorage.getAccessToken(); // ← changed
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
      payment_method: "mpesa",
    };

    const response = await axios.post(`${FHOST}/api/wallet/deposit/`, payload, {
      headers,
    });

    if (response.status === 200 || response.status === 201) {
      const data = response.data;

      // store deposit info
      setDepositInfo(data);
      setShowCheckoutModal(true);

      // close amount modal
      setShowPopup(false);

      // clear fields
      setDepositAmount("");

      fetchTransactionHistory();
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
      fetchTransactionHistory();
    }
  }, [userInfo?.id]);

  return (
    <div className="mx-auto max-w-6xl space-y-6 font-josefin text-[#0B2635]">
      <header className="flex items-center justify-between gap-4"><h1 className="font-lilita text-2xl sm:text-3xl">Wallet &amp; Escrow</h1><span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-[#015575]">Teacher</span></header>

      <section className="grid gap-5 lg:grid-cols-[1fr_.8fr_.9fr]">
        <article className="flex min-h-48 flex-col justify-between rounded-lg bg-[#006082] p-6 text-white shadow-sm"><div><p className="text-sm text-sky-100">Available Payout</p><p className="mt-2 text-4xl font-bold">{loading ? "—" : `KES ${amount.toLocaleString("en-KE")}`}</p></div><p className="text-sm text-sky-100">Balance reported by your wallet</p></article>
        <article className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm"><p className="text-sm text-slate-500">Held in Escrow</p><p className="mt-3 text-3xl font-bold text-[#0B2635]">—</p><p className="mt-2 text-xs text-slate-500">Escrow balance is not provided by the current wallet response.</p></article>
        <article className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm"><h2 className="font-bold">Wallet actions</h2><div className="mt-4 grid gap-3"><button type="button" onClick={() => setShowPopup(true)} className="w-full rounded-md border border-slate-300 px-4 py-3 text-sm font-semibold text-[#015575] hover:bg-slate-50">Fund wallet</button><button type="button" onClick={() => setShowWithdrawalModal(true)} disabled={amount <= 0} className="w-full rounded-md bg-[#19B7EF] px-4 py-3 text-sm font-bold text-[#062B3A] hover:bg-sky-300 disabled:cursor-not-allowed disabled:opacity-50"><FaDownload className="mr-2 inline" />Withdraw to M-Pesa</button></div></article>
      </section>

      {errorMessage && <div role="alert" className="rounded-md bg-rose-50 p-4 text-sm text-rose-700">{errorMessage}<button type="button" onClick={() => setErrorMessage("")} className="ml-3 underline">Dismiss</button></div>}

      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-5"><h2 className="font-bold">Withdrawal History</h2><p className="mt-1 text-xs text-slate-500">Past payout requests and their current status</p></div>
        {loading ? <p className="p-8 text-center text-sm text-slate-500">Loading transaction history…</p> : withdrawalHistory.length === 0 ? <p className="p-10 text-center text-sm text-slate-500">No withdrawals found.</p> : <div className="divide-y divide-slate-100">{withdrawalHistory.slice(0, 20).map((transaction, index) => {
          const details = transaction.details || {};
          const method = transaction.payment_method || details.payment_method || "M-Pesa";
          const status = String(transaction.status || details.status || "—").toUpperCase();
          const reference = transaction.transaction_identifier || details.reference || transaction.id || "—";
          return <article key={transaction.id || index} className="grid gap-2 px-5 py-4 text-sm sm:grid-cols-[1fr_1.2fr_1fr_auto] sm:items-center"><div><p className="font-medium">{formatEATDate(transaction.timestamp || transaction.created_at)}</p><p className="mt-1 text-xs text-slate-500">{method}</p></div><p className="text-xs text-slate-500">Reference: {reference}</p><p className="font-semibold">−{transaction.amount_currency || "KES"} {Number(transaction.amount || 0).toLocaleString("en-KE")}</p><span className={`w-fit rounded-full px-2.5 py-1 text-xs font-semibold ${status === "COMPLETED" ? "bg-emerald-100 text-emerald-800" : status === "FAILED" ? "bg-rose-100 text-rose-800" : "bg-amber-100 text-amber-800"}`}>{status}</span></article>;
        })}</div>}
      </section>

        {/* Add Funds Modal */}
        {showPopup && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold text-[#015575]">Deposit Funds</h3>
                <button 
                  onClick={() => setShowPopup(false)}
                  className="p-2 text-gray-500 hover:text-gray-700"
                >
                  <XMarkIcon className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={handleDeposit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Amount (KES) *
                  </label>
                  <input
                    type="number"
                    min="50"
                    step="1"
                    required
                    value={depositAmount}
                    onChange={(e: any) => setDepositAmount(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#01B0F1] focus:border-transparent"
                    placeholder="Enter amount e.g. 500"
                  />
                </div>
                <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 text-sm text-blue-700">
                  You&apos;ll receive an STK push on the number linked to your wallet. Confirm on your phone to complete the deposit.
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!depositLoading) {
                        setShowPopup(false);
                        setDepositAmount('');
                      }
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                    disabled={depositLoading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={depositLoading}
                    className="px-4 py-2 bg-[#01B0F1] text-white rounded-lg hover:bg-[#0199d4] disabled:opacity-70"
                  >
                    {depositLoading ? 'Processing...' : 'Deposit'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Withdrawal Modal */}
        {showWithdrawalModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold text-[#015575] flex items-center">
                  <FaMobileAlt className="mr-2" />
                  Withdraw to M-Pesa
                </h3>
                <button 
                  onClick={() => setShowWithdrawalModal(false)}
                  className="p-2 text-gray-500 hover:text-gray-700"
                >
                  <FaTimes className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={handleWithdrawal} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Available Earnings
                  </label>
                  <div className="text-2xl font-bold text-green-600">
                    Ksh {amount.toLocaleString()}
                  </div>
                  <p className="text-xs text-gray-500">Current wallet balance</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Withdrawal Amount *
                  </label>
                  <input
                    type="number"
                    required
                    min="100"
                    max={amount}
                    value={withdrawalAmount}
                    onChange={(e: any) => setWithdrawalAmount(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#01B0F1] focus:border-transparent"
                    placeholder="Enter amount"
                  />
                  <p className="text-xs text-gray-500 mt-1">Minimum: Ksh 100</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    M-Pesa Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={mpesaNumber}
                    onChange={(e: any) => setMpesaNumber(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#01B0F1] focus:border-transparent"
                    placeholder="e.g., 254700000000"
                  />
                  <p className="text-xs text-gray-500 mt-1">Enter your M-Pesa number</p>
                </div>
                
                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowWithdrawalModal(false)}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 bg-[#01B0F1] text-white rounded-lg hover:bg-[#0199d4] disabled:opacity-70"
                  >
                    {loading ? 'Processing...' : 'Withdraw Funds'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {/* Checkout Modal */}
  {showCheckoutModal && depositInfo && (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-[#015575]">
            Deposit Initiated
          </h3>
          <button
            onClick={() => setShowCheckoutModal(false)}
            className="p-2 text-gray-500 hover:text-gray-700"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>
  
        <div className="space-y-4 text-sm">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-green-800 font-medium">{depositInfo.message}</p>
          </div>
  
          <div className="bg-gray-50 p-4 rounded-lg space-y-2">
            <h4 className="font-semibold text-gray-800">Payment Details</h4>
            <div className="space-y-1 text-sm">
              <p><strong>Amount:</strong> Ksh {depositInfo.amount_details.original_amount}</p>
              <p><strong>Fee:</strong> Ksh {depositInfo.amount_details.fee_amount}</p>
              <p><strong>Total to Pay:</strong> Ksh {depositInfo.amount_details.you_pay}</p>
              <p><strong>You Get:</strong> Ksh {depositInfo.amount_details.you_get}</p>
              <p><strong>Transaction ID:</strong> {depositInfo.transaction_id}</p>
            </div>
          </div>
  
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-blue-800 text-sm">
              Click the button below to complete your payment. You&apos;ll receive an STK push on your M-Pesa number.
            </p>
          </div>
        </div>
  
        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={() => setShowCheckoutModal(false)}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
          >
            Close
          </button>
          <button
            onClick={() => window.open(depositInfo.checkout_url, '_blank')}
            className="px-4 py-2 bg-[#01B0F1] text-white rounded-lg hover:bg-[#0199d4]"
          >
            Complete Payment
          </button>
        </div>
      </div>
    </div>
  )}


        {/* Success/Error Messages */}
        {successMessage && (
          <div className="fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 max-w-md">
            {successMessage}
          </div>
        )}
        {errorMessage && (
          <div className="fixed top-4 right-4 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 max-w-md">
            <div className="flex items-center justify-between">
              <span>{errorMessage}</span>
              <button
                onClick={() => setErrorMessage('')}
                className="ml-4 text-white hover:text-gray-200"
              >
                ×
              </button>
            </div>
          </div>
        )}
        
        {/* Debug Info (only in development) */}
        {process.env.NODE_ENV === 'development' && (
          <div className="mt-4 p-4 bg-gray-100 rounded-lg text-xs">
            <p><strong>User ID:</strong> {userInfo?.id}</p>
            <p><strong>Balance:</strong> {amount}</p>
            <p><strong>Deposits:</strong> {topupHistory.length}</p>
            <p><strong>Withdrawals:</strong> {withdrawalHistory.length}</p>
          </div>
        )}
    </div>
  );
};

export default MyWallet;
