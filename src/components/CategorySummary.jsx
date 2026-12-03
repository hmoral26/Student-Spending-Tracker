
// CATEGORY SUMMARY
// show this month's spending and a pie chart of the budget

const CATEGORIES = ['Food', 'Gas', 'Fun', 'Other']

// BUDGET PIE CHART
// calculate category totals and what is left from this month's budget
function getBudgetBreakdown(expenses, monthlyBudget) {
  // Use cents so $0.10 + $0.20 does not mistakenly count as over budget.
  const cents = CATEGORIES.map(category =>
    expenses.filter(expense => expense.category === category)
      .reduce((sum, expense) => sum + Math.round(Number(expense.amount) * 100), 0)
  )
  const spentCents = cents.reduce((sum, amount) => sum + amount, 0)
  const budgetCents = Math.round(monthlyBudget * 100)
  const remainingCents = Math.max(0, budgetCents - spentCents)
  // Over budget: the pie shows where spending went; remaining becomes zero.
  const chartCents = Math.max(budgetCents, spentCents)
  const totals = cents.map(amount => amount / 100)
  const spent = spentCents / 100
  const remaining = remainingCents / 100
  const amounts = [...totals, remaining]
  const percentages = [...cents, remainingCents].map(amount =>
    chartCents > 0 ? amount / chartCents * 100 : 0
  )
  return { totals, spent, remaining, chartTotal: chartCents / 100, amounts, percentages }
}

function CategorySummary({ expenses, monthlyBudget }) {
  const categories = ['Food', 'Gas', 'Fun', 'Other', 'Remaining']
  const colors = ['#287c54', '#3266ab', '#c46b23', '#8460b5', '#d3d8e1']

  // TOTALS
  // include only this month's expenses, passed in by App.jsx
  const { totals, spent, remaining, chartTotal, amounts, percentages } =
    getBudgetBreakdown(expenses, monthlyBudget)

  // PIE CHART
  // each color fills the percentage of the budget or spending it represents
  let start = 0
  const slices = percentages.map((percent, index) => {
    const end = start + percent
    const slice = percent > 0 ? `${colors[index]} ${start}% ${end}%` : ''
    start = end
    return slice
  }).filter(Boolean)
  const pieBackground = chartTotal > 0 ? `conic-gradient(${slices.join(', ')})` : '#e5e7eb'

  return (
    <section className="card">
      <h2>This Month</h2>
      <div className="category-cards">
        {categories.slice(0, 4).map((category, index) => (
          <div className="category-card" key={category}>
            <div className="name">{category}</div>
            <div className="amount">${totals[index].toFixed(2)}</div>
          </div>
        ))}
      </div>

      <h3 className="pie-title">Spending and Remaining Budget</h3>
      {chartTotal === 0 && <p className="status-msg">Set a budget or add an expense to see the chart.</p>}
      {monthlyBudget === 0 && spent > 0 && (
        <p className="status-msg">No budget set yet. The chart shows how this month's spending is divided.</p>
      )}
      {monthlyBudget > 0 && spent > monthlyBudget && (
        <p className="status-msg">Spending is over budget. There is no remaining budget slice.</p>
      )}
      <div className="pie-layout">
        <div
          className="budget-pie"
          style={{ background: pieBackground }}
          role="img"
          aria-label={`This month: ${categories.map((category, index) => `${category} $${amounts[index].toFixed(2)}`).join(', ')}`}
        />
        <ul className="pie-legend">
          {categories.map((category, index) => (
            <li key={category}>
              <span className="pie-key" style={{ backgroundColor: colors[index] }} aria-hidden="true" />
              <span>{category}</span>
              <strong>${amounts[index].toFixed(2)}</strong>
            </li>
          ))}
        </ul>
      </div>

      <div className="remaining">
        <p>Monthly budget: <strong>${monthlyBudget.toFixed(2)}</strong></p>
        <p>Spent this month: <strong>${spent.toFixed(2)}</strong></p>
        <p>
          {monthlyBudget > 0
            ? remaining > 0 || spent === monthlyBudget
              ? <>Remaining budget: <strong>${remaining.toFixed(2)}</strong></>
              : <>Over budget by: <strong>${(spent - monthlyBudget).toFixed(2)}</strong></>
            : 'Set your budget on the Add an Expense page to track what is left.'}
        </p>
      </div>
    </section>
  )
}

export default CategorySummary
