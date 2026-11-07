import { Button } from "../../components/Button.jsx";
import { TRANSACTION_TYPES } from "../../utils/constants.js";
import { formatDate } from "../../utils/dates.js";
import { formatCurrency } from "../../utils/format.js";

export function TransactionTable({ transactions, onEdit, onDelete }) {
  return (
    <table className="table">
      <thead>
        <tr>
          <th>Date</th>
          <th>Description</th>
          <th>Category</th>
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
              <td data-label="Date">{formatDate(transaction.date)}</td>
              <td data-label="Description">{transaction.description || "-"}</td>
              <td data-label="Category">{transaction.category}</td>
              <td data-label="Amount" className={`table__amount amount--${transaction.type}`}>
                {isIncome ? "+" : "-"}
                {formatCurrency(transaction.amount)}
              </td>
              <td className="table__actions">
                <Button variant="secondary" onClick={() => onEdit(transaction)}>
                  Edit
                </Button>
                <Button variant="danger" onClick={() => onDelete(transaction)}>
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
