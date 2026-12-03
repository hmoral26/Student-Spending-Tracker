// BUDGET SETTINGS
// let the student set a budget on the same page as the expense form

import { useState } from 'react'

function BudgetSettings({ expenses, monthlyBudget, setMonthlyBudget }) {
  const [budgetInput, setBudgetInput] = useState(String(monthlyBudget))
  const [error, setError] = useState('')
  const totalSpent = expenses.reduce((total, expense) => total + Number(expense.amount), 0)
  const remaining = monthlyBudget - totalSpent

  // SAVE BUDGET
  // only save a valid nonnegative number when Save Budget is clicked
  function handleSave(event) {
    event.preventDefault()
    const amount = Number(budgetInput)
    if (budgetInput.trim() === '' || !Number.isFinite(amount) || amount < 0) {
      setError('Enter a valid budget of $0 or more.')
      return
    }
    setMonthlyBudget(amount)
    setError('')
  }

  return (
    <section className="card">
      <h2>Set a Budget</h2>
      <form className="budget-form" onSubmit={handleSave}>
        <div>
          <label htmlFor="monthly-budget">Monthly budget ($)</label>
          <input
            id="monthly-budget"
            type="number"
            min="0"
            step="0.01"
            required
            value={budgetInput}
            onChange={event => {
              setBudgetInput(event.target.value)
              setError('')
            }}
          />
        </div>
        <button type="submit">Save Budget</button>
      </form>
      {error && <p className="error-msg" role="alert">{error}</p>}
      <div className="remaining">
        <p>Monthly budget: <strong>${monthlyBudget.toFixed(2)}</strong></p>
        <p>Spent this month: <strong>${totalSpent.toFixed(2)}</strong></p>
        <p>
          {monthlyBudget > 0
            ? remaining >= 0
              ? <>Remaining budget: <strong>${remaining.toFixed(2)}</strong></>
              : <>Over budget by: <strong>${Math.abs(remaining).toFixed(2)}</strong></>
            : 'Set a monthly budget to see how much is left.'}
        </p>
      </div>
    </section>
  )
}

export default BudgetSettings
