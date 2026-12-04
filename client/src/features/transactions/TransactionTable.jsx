// Table of transactions with edit and delete buttons.

import { Badge } from "../../components/Badge.jsx";
import { Button } from "../../components/Button.jsx";
import { TRANSACTION_TYPES } from "../../utils/constants.js";
import { formatTransactionDate, formatTransactionTime } from "../../utils/dates.js";
import { formatCurrency } from "../../utils/format.js";

const TYPE_TONE = {
  [TRANSACTION_TYPES.INCOME]: "success",
  [TRANSACTION_TYPES.EXPENSE]: "danger",
};

export function TransactionTable({ transactions, onEdit, onDelete, deletingId }) {
  return (
    <table className="table">
      <thead>
        <tr>
          <th>Description</th>
          <th>Category</th>
          <th>Type</th>
          <th>Date</th>
          <th>Time</th>
          <th className="table__amount">Amount</th>
          <th>
            <span className="visually-hidden">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {transactions.map((transaction) => {
          const isIncome = transaction.type === TRANSACTION_TYPES.INCOME;
          return (
            <tr key={transaction.id}>
              <td data-label="Description" className="table__name">
                {transaction.description || "-"}
              </td>
              <td data-label="Category" className="table__category table__muted">
                {transaction.category}
              </td>
              <td data-label="Type" className="table__type">
                <Badge tone={TYPE_TONE[transaction.type]}>{transaction.type}</Badge>
              </td>
              <td data-label="Date" className="table__date table__muted mono">
                {formatTransactionDate(transaction.date)}
              </td>
              <td data-label="Time" className="table__time table__muted mono">
                {formatTransactionTime(transaction)}
              </td>
              <td data-label="Amount" className={`table__amount mono amount--${transaction.type}`}>
                {isIncome ? "+" : "-"}
                {formatCurrency(transaction.amount)}
              </td>
              <td className="table__actions">
                <Button variant="secondary" onClick={() => onEdit(transaction)}>
                  Edit
                </Button>
                <Button
                  variant="secondary"
                  isLoading={deletingId === transaction.id}
                  onClick={() => onDelete(transaction)}
                >
                  Delete
                </Button>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
