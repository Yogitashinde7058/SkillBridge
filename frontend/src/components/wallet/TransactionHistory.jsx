import { ArrowDownLeft, ArrowUpRight } from "lucide-react";

export default function TransactionHistory({ transactions }) {
  return (
    <div className="transaction-panel">
      <h2>Transaction History</h2>
      <p className="wallet-subtitle">
        Track all your credit activities.
      </p>

      {transactions.length === 0 ? (
        <div className="wallet-empty">
          No transactions available.
        </div>
      ) : (
        <div className="transaction-table-wrapper">
          <table className="transaction-table">
            <thead>
              <tr>
                <th>Transaction</th>
                <th>Type</th>
                <th>Date</th>
                <th>Credits</th>
              </tr>
            </thead>

            <tbody>
              {transactions.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="transaction-name">
                      <span className={
                        item.amount > 0
                          ? "transaction-in"
                          : "transaction-out"
                      }>
                        {item.amount > 0
                          ? <ArrowDownLeft size={18} />
                          : <ArrowUpRight size={18} />
                        }
                      </span>

                      {item.description || item.type}
                    </div>
                  </td>

                  <td>
                    <span className="transaction-type">
                      {item.type}
                    </span>
                  </td>

                  <td>
                    {new Date(item.createdAt).toLocaleDateString()}
                  </td>

                  <td className={
                    item.amount > 0
                      ? "credit-positive"
                      : "credit-negative"
                  }>
                    {item.amount > 0 ? "+" : ""}
                    {item.amount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}