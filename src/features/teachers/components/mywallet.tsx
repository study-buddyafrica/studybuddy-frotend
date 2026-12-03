import React, { useState, useEffect } from "react";
import axios from "axios";
import { FHOST } from "@/lib/authHelpers";
import { formatEATDate } from "@/utils/dateUtils";
import { XMarkIcon } from '@heroicons/react/24/outline';
import { Line } from 'react-chartjs-2';
import { 
  FaMoneyBillWave, 
  FaMobileAlt, 
  FaChartLine, 
  FaDownload, 
  FaTimes
} from 'react-icons/fa';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { authStorage } from "@/lib/authStorage";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const MyWallet = ({ userInfo }: any) => {
  const [showPopup, setShowPopup] = useState(false);
  const [showWithdrawalModal, setShowWithdrawalModal] = useState(false);
  const [topupHistory, setTopupHistory] = useState<any[]>([]);
  const [withdrawalHistory, setWithdrawalHistory] = useState<any[]>([]);
  const [lessonPayments, setLessonPayments] = useState<any[]>([]);
  const [amount, setAmount] = useState(0);
  const [teacherEarnings, setTeacherEarnings] = useState(0);
  const [pendingEarnings, setPendingEarnings] = useState(0);
  const [withdrawalAmount, setWithdrawalAmount] = useState('');
  const [mpesaNumber, setMpesaNumber] = useState('');
  const [depositAmount, setDepositAmount] = useState('');
  const [depositLoading, setDepositLoading] = useState(false);
  const [loading, setLoading] = useState(false);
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

  const chartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Teacher Earnings (70%)',
        data: [3500, 10500, 5600, 8400, 7000, 12600],
        borderColor: '#015575',
        tension: 0.4,
        fill: false,
        pointBackgroundColor: '#fff',
        pointBorderColor: '#015575',
      },
      {
        label: 'Total Lesson Payments',
        data: [5000, 15000, 8000, 12000, 10000, 18000],
        borderColor: '#01B0F1',
        tension: 0.4,
        fill: false,
        pointBackgroundColor: '#fff',
        pointBorderColor: '#01B0F1',
      },
    ],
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
         setTeacherEarnings(currentBalance);
         setPendingEarnings(0);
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

     // Lesson payments feed (optional; keep empty until backend provides)
     setLessonPayments([]);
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
     setLessonPayments([]);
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
    <div className="min-h-screen bg-gray-50 font-josefin">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-lilita text-[#015575]">
            My Wallet
          </h1>
        </div>

        {/* Wallet Summary Grid */}
        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {/* Total Balance Card */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border-l-4 border-[#015575]">
            <h2 className="text-gray-500 text-sm">Total Balance</h2>
            <p className="text-3xl font-bold text-[#015575] mt-2">
              Ksh {amount.toLocaleString()}
            </p>
            <p className="text-gray-500 text-sm mt-2">Available funds</p>
          </div>

          {/* Teacher Earnings Card */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border-l-4 border-green-500">
            <h2 className="text-gray-500 text-sm">Teacher Earnings (70%)</h2>
            <p className="text-3xl font-bold text-green-600 mt-2">
              Ksh {teacherEarnings.toLocaleString()}
            </p>
            <p className="text-gray-500 text-sm mt-2">From lesson payments</p>
          </div>

          {/* Pending Earnings Card */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border-l-4 border-yellow-500">
            <h2 className="text-gray-500 text-sm">Pending Earnings</h2>
            <p className="text-3xl font-bold text-yellow-600 mt-2">
              Ksh {pendingEarnings.toLocaleString()}
            </p>
            <p className="text-gray-500 text-sm mt-2">From completed lessons</p>
          </div>

          {/* Wallet Actions */}
          <div className="bg-white p-6 rounded-2xl shadow-sm">
            <h2 className="text-gray-500 text-sm">Wallet Actions</h2>
            <div className="mt-4 grid grid-cols-1 gap-3">
              <button 
                onClick={() => setShowPopup(true)}
                className="w-full border border-[#01B0F1] text-[#015575] py-3 rounded-xl hover:bg-[#f0f9ff] transition flex items-center justify-center"
              >
                <span className="text-sm">Fund Wallet</span>
              </button>
              <button 
                onClick={() => setShowWithdrawalModal(true)}
                disabled={amount <= 0}
                className="w-full bg-[#01B0F1] text-white py-3 rounded-xl hover:bg-[#0199d4] transition flex items-center justify-center disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                <FaDownload className="mr-2" />
                <span className="text-sm">Withdraw Funds</span>
              </button>
            </div>
          </div>
        </div>

        {/* Chart Section */}
        <div className="mt-8 bg-white p-6 rounded-2xl shadow-sm">
          <h3 className="text-xl font-semibold text-[#015575] mb-4 flex items-center">
            <FaChartLine className="mr-2" />
            Earnings Overview
          </h3>
          <div className="h-80">
            <Line 
              data={chartData} 
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { position: 'top' },
                },
                scales: {
                  y: {
                    grid: { color: '#e5e7eb' },
                    ticks: { callback: value => `Ksh ${value}` }
                  },
                  x: { grid: { display: false } }
                }
              }} 
            />
          </div>
        </div>

        {/* Transaction History Section */}
        <div className="mt-8 grid gap-6 grid-cols-1 lg:grid-cols-2">
          {/* Lesson Payments */}
          <div className="bg-white p-6 rounded-2xl shadow-sm">
            <h3 className="text-xl font-semibold text-[#015575] mb-4 flex items-center">
              <FaMoneyBillWave className="mr-2" />
              Recent Lesson Payments
            </h3>
            <div className="space-y-4">
              {lessonPayments.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No lesson payments yet</p>
              ) : (
                lessonPayments.slice(0, 5).map((payment) => (
                  <div key={payment.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <div>
                      <p className="font-medium text-sm">{payment.lesson_title}</p>
                      <p className="text-xs text-gray-500">{payment.student_name}</p>
                      <p className="text-xs text-gray-500">
                        {formatEATDate(payment.date)}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-green-600 font-semibold text-sm">
                        Ksh {payment.teacher_earnings.toLocaleString()}
                      </span>
                      <div className="text-xs text-gray-500">
                        (70% of Ksh {payment.amount.toLocaleString()})
                      </div>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        payment.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {payment.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Withdrawal History */}
          <div className="bg-white p-6 rounded-2xl shadow-sm">
            <h3 className="text-xl font-semibold text-[#015575] mb-4 flex items-center">
              <FaDownload className="mr-2" />
              Withdrawal History
            </h3>
            <div className="space-y-4">
              {withdrawalHistory.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No withdrawals yet</p>
              ) : (
                withdrawalHistory.slice(0, 5).map((transaction, index) => {
                  const details = transaction.details || {};
                  const accountDisplay = details.mpesa_number || details.account_number || transaction.account_number || 'N/A';
                  const method = transaction.payment_method || details.payment_method || 'M-Pesa';
                  const status = (transaction.status || details.status || 'processing').toUpperCase();
                  const reference = transaction.transaction_identifier || details.reference || transaction.id || `REF-${index + 1}`;
                  return (
                    <div key={index} className="p-4 bg-gray-50 rounded-xl space-y-1 border border-gray-100">
                      <div className="flex justify-between text-sm font-medium text-gray-800">
                        <span>{formatEATDate(transaction.timestamp || transaction.created_at || Date.now())}</span>
                        <span className="text-red-600">
                          -{transaction.amount_currency || "Ksh"} {parseFloat(transaction.amount || 0).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500">Method: {method}</p>
                      <p className="text-xs text-gray-500">Account: {accountDisplay}</p>
                      <p className="text-xs text-gray-500">Reference: {reference}</p>
                      <p className="text-xs">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          status === 'COMPLETED'
                            ? 'bg-green-100 text-green-700'
                            : status === 'FAILED'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {status}
                        </span>
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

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
                  <p className="text-xs text-gray-500">70% of your lesson payments</p>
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
    </div>
  );
};

export default MyWallet;