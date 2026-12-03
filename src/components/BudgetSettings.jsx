
// BUDGET SETTINGS
// let the student set a budget on the same page as the expense form

import { useState } from 'react'

function BudgetSettings({ expenses, monthlyBudget, setMonthlyBudget }) {

  // BUDGET INPUT STATE
  // store the amount being typed before the user clicks Save Budget
  const [budgetInput, setBudgetInput] = useState(String(monthlyBudget))
  const [error, setError] = useState('')

  // CALCULATE TOTAL MONTHLY SPENDING
  // add the amounts of all expenses from the current month
  const totalSpent = expenses.reduce((total, expense) => total + Number(expense.amount), 0)

  // CALCULATE REMAINING BUDGET
  const remaining = monthlyBudget - totalSpent

  // SAVE BUDGET
  // only save a valid nonnegative number when Save Budget is clicked
  function handleSave(event) {
    event.preventDefault()

    // convert the entered budget to a number
    const amount = Number(budgetInput)

    // validate the budget before saving
    if (budgetInput.trim() === '' || !Number.isFinite(amount) || amount < 0) {
      setError('Enter a valid budget of $0 or more.')
      return
    }

    // update the shared monthly budget state in App.jsx
    // App's useEffect will then save it to localStorage
    setMonthlyBudget(amount)
    setError('')
  }

  return (
    <section className="card">
      <h2>Set a Budget</h2>

      {/* MONTHLY BUDGET FORM */}
      <form className="budget-form" onSubmit={handleSave}>
        <div>
          <label htmlFor="monthly-budget">Monthly budget ($)</label>

          {/* CONTROLLED BUDGET INPUT */}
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

        {/* SAVE MONTHLY BUDGET */}
        <button type="submit">Save Budget</button>
      </form>

      {/* DISPLAY BUDGET VALIDATION ERROR */}
      {error && <p className="error-msg" role="alert">{error}</p>}

      {/* DISPLAY MONTHLY BUDGET AND SPENDING TOTALS */}
      <div className="remaining">
        <p>Monthly budget: <strong>${monthlyBudget.toFixed(2)}</strong></p>
        <p>Spent this month: <strong>${totalSpent.toFixed(2)}</strong></p>

        {/* DISPLAY REMAINING BUDGET OR OVER-BUDGET AMOUNT */}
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
