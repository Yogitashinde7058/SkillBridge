import { useEffect, useState } from "react";
import {
  Wallet as WalletIcon,
  TrendingUp,
  TrendingDown,
  Gift,
  RefreshCw
} from "lucide-react";

import toast from "react-hot-toast";

import WalletCard from "../components/wallet/WalletCard";
import TransactionHistory from "../components/wallet/TransactionHistory";

import {
  getWalletBalance,
  getTransactionHistory
} from "../services/walletService";

import "../wallet.css";

export default function Wallet() {
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadWallet() {
    setLoading(true);
    setError("");

    try {
      const wallet = await getWalletBalance();
      const history = await getTransactionHistory();

      setBalance(wallet.balance);
      setTransactions(history);
    } catch (error) {
      const message = error.response?.status === 401
        ? "Session expired. Please login again."
        : "Unable to load wallet";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadWallet();
  }, []);

  const earned = transactions
    .filter(item => item.type === "CREDIT")
    .reduce((total, item) => total + item.amount, 0);

  const spent = transactions
    .filter(item => item.amount < 0)
    .reduce((total, item) => total + Math.abs(item.amount), 0);

  const bonus = transactions
    .filter(item => item.type === "WELCOME")
    .reduce((total, item) => total + item.amount, 0);

  return (
    <div className="wallet-page">

      <div className="wallet-header">
        <div>
          <h1>My Wallet</h1>
          <p>Manage your SkillBridge virtual credits.</p>
        </div>

        <button
          className="wallet-refresh"
          onClick={loadWallet}
          disabled={loading}
        >
          <RefreshCw size={18} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="wallet-empty">
          Loading your wallet...
        </div>
      ) : error ? (
        <div className="wallet-empty">
          {error}
        </div>
      ) : (
        <>
          <div className="wallet-hero">
            <div>
              <p>Available Balance</p>
              <h1>{balance} Credits</h1>
              <span>Learn. Share. Grow.</span>
            </div>

            <WalletIcon size={90} strokeWidth={1.2} />
          </div>

          <div className="wallet-grid">
            <WalletCard
              title="Available Credits"
              value={balance}
              icon={WalletIcon}
              color="purple"
            />

            <WalletCard
              title="Earned Credits"
              value={earned}
              icon={TrendingUp}
              color="green"
            />

            <WalletCard
              title="Spent Credits"
              value={spent}
              icon={TrendingDown}
              color="red"
            />

            <WalletCard
              title="Welcome Bonus"
              value={bonus}
              icon={Gift}
              color="orange"
            />
          </div>

          <TransactionHistory
            transactions={transactions}
          />
        </>
      )}
    </div>
  );
}