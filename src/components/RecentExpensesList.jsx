// RECENT EXPENSES
// show saved purchases and let the student remove an expense

function RecentExpensesList({ expenses, hasAnyExpenses, onDelete, onClearAll }) {
  return (
    <section className="card">
      <h2>Recent Expenses</h2>
      {expenses.length === 0 ? (
        <p className="status-msg">
          {hasAnyExpenses ? 'No expenses match your filter.' : 'No expenses yet. Add one above.'}
        </p>
      ) : (
        <ul className="expense-list">
          {expenses.map(expense => (
            <li className="expense-item" key={expense.id}>
              <div className="info">
                <div className="name">{expense.name}</div>
                <div className="meta">
                  {expense.category} · {expense.date}{expense.note ? ' · ' + expense.note : ''}
                </div>
              </div>
              <div className="expense-actions">
                <span className="amount">${Number(expense.amount).toFixed(2)}</span>
                <button
                  className="delete-btn"
                  type="button"
                  onClick={() => onDelete(expense.id)}
                  aria-label={`Remove ${expense.name}`}
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {hasAnyExpenses && (
        <div className="clear-all-row">
          <button type="button" className="clear-all-btn" onClick={onClearAll}>
            Clear All Expenses
          </button>
        </div>
      )}
    </section>
  )
}

export default RecentExpensesList
