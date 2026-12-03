
// RECENT EXPENSES
// show saved purchases and let the student remove an expense

// receives the visible expenses and delete functions from App.jsx
function RecentExpensesList({ expenses, hasAnyExpenses, onDelete, onClearAll }) {
  return (
    <section className="card">
      <h2>Recent Expenses</h2>

      {/* EMPTY EXPENSE LIST */}
      {/* distinguish between having no saved expenses and no matching expenses */}
      {expenses.length === 0 ? (
        <p className="status-msg">
          {hasAnyExpenses ? 'No expenses match your filter.' : 'No expenses yet. Add one above.'}
        </p>
      ) : (

        /* DISPLAY SAVED EXPENSES */
        /* map creates a list item for each visible expense */
        <ul className="expense-list">
          {expenses.map(expense => (
            <li className="expense-item" key={expense.id}>
              <div className="info">

                {/* DISPLAY EXPENSE NAME */}
                <div className="name">{expense.name}</div>

                {/* DISPLAY CATEGORY, DATE AND OPTIONAL NOTE */}
                <div className="meta">
                  {expense.category} · {expense.date}{expense.note ? ' · ' + expense.note : ''}
                </div>
              </div>
              <div className="expense-actions">

                {/* DISPLAY EXPENSE AMOUNT WITH TWO DECIMAL PLACES */}
                <span className="amount">${Number(expense.amount).toFixed(2)}</span>

                {/* REMOVE AN EXPENSE */}
                {/* send the selected expense ID to deleteExpense in App.jsx */}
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

      {/* CLEAR ALL EXPENSES */}
      {/* only display this button when at least one saved expense exists */}
      {/* onClearAll calls clearAllExpenses in App.jsx, which asks for confirmation */}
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
