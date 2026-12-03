

// CATEGORY SUMMARY
// show this month's spending and a pie chart of the budget

const CATEGORIES = ['Food', 'Gas', 'Fun', 'Other']

// BUDGET PIE CHART
// calculate category totals and what is left from this month's budget
function getBudgetBreakdown(expenses, monthlyBudget) {

  // CALCULATE SPENDING FOR EACH CATEGORY
  // filter expenses by category and use reduce to add their amounts

  // Use cents so $0.10 + $0.20 does not mistakenly count as over budget.
  const cents = CATEGORIES.map(category =>
    expenses.filter(expense => expense.category === category)
      .reduce((sum, expense) => sum + Math.round(Number(expense.amount) * 100), 0)
  )

  // CALCULATE TOTAL SPENDING
  const spentCents = cents.reduce((sum, amount) => sum + amount, 0)

  // CONVERT THE MONTHLY BUDGET TO CENTS
  const budgetCents = Math.round(monthlyBudget * 100)

  // CALCULATE REMAINING BUDGET
  // Math.max prevents a negative remaining-budget slice in the chart
  const remainingCents = Math.max(0, budgetCents - spentCents)

  // Over budget: the pie shows where spending went; remaining becomes zero.
  const chartCents = Math.max(budgetCents, spentCents)

  // CONVERT THE CALCULATED AMOUNTS BACK TO DOLLARS
  const totals = cents.map(amount => amount / 100)
  const spent = spentCents / 100
  const remaining = remainingCents / 100

  // combine the four expense categories and the remaining budget
  const amounts = [...totals, remaining]

  // CALCULATE PIE CHART PERCENTAGES
  // divide each amount by the chart total and multiply by 100
  const percentages = [...cents, remainingCents].map(amount =>
    chartCents > 0 ? amount / chartCents * 100 : 0
  )

  // return all calculated values for the component to display
  return { totals, spent, remaining, chartTotal: chartCents / 100, amounts, percentages }
}

// receives this month's expenses and the shared budget from App.jsx
function CategorySummary({ expenses, monthlyBudget }) {

  // PIE CHART CATEGORIES AND COLORS
  const categories = ['Food', 'Gas', 'Fun', 'Other', 'Remaining']
  const colors = ['#287c54', '#3266ab', '#c46b23', '#8460b5', '#d3d8e1']

  // TOTALS
  // include only this month's expenses, passed in by App.jsx
  const { totals, spent, remaining, chartTotal, amounts, percentages } =
    getBudgetBreakdown(expenses, monthlyBudget)

  // PIE CHART
  // each color fills the percentage of the budget or spending it represents

  // CALCULATE THE START AND END OF EACH PIE CHART SLICE
  let start = 0
  const slices = percentages.map((percent, index) => {
    const end = start + percent
    const slice = percent > 0 ? `${colors[index]} ${start}% ${end}%` : ''
    start = end
    return slice
  }).filter(Boolean)

  // CREATE THE CSS PIE CHART
  // conic-gradient uses the calculated percentages to draw the colored slices
  // if there is no budget or spending, display an empty gray chart
  const pieBackground = chartTotal > 0 ? `conic-gradient(${slices.join(', ')})` : '#e5e7eb'

  return (
    <section className="card">
      <h2>This Month</h2>

      {/* DISPLAY MONTHLY TOTALS FOR FOOD, GAS, FUN AND OTHER */}
      <div className="category-cards">
        {categories.slice(0, 4).map((category, index) => (
          <div className="category-card" key={category}>
            <div className="name">{category}</div>
            <div className="amount">${totals[index].toFixed(2)}</div>
          </div>
        ))}
      </div>

      <h3 className="pie-title">Spending and Remaining Budget</h3>

      {/* EMPTY CHART STATE */}
      {chartTotal === 0 && <p className="status-msg">Set a budget or add an expense to see the chart.</p>}

      {/* SPENDING WITHOUT A MONTHLY BUDGET */}
      {monthlyBudget === 0 && spent > 0 && (
        <p className="status-msg">No budget set yet. The chart shows how this month's spending is divided.</p>
      )}

      {/* OVER-BUDGET MESSAGE */}
      {monthlyBudget > 0 && spent > monthlyBudget && (
        <p className="status-msg">Spending is over budget. There is no remaining budget slice.</p>
      )}

      {/* DISPLAY THE PIE CHART */}
      {/* the background comes from the calculated gradient above */}
      <div className="pie-layout">
        <div
          className="budget-pie"
          style={{ background: pieBackground }}
          role="img"
          aria-label={`This month: ${categories.map((category, index) => `${category} $${amounts[index].toFixed(2)}`).join(', ')}`}
        />

        {/* DISPLAY THE PIE CHART LEGEND AND AMOUNTS */}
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

      {/* DISPLAY MONTHLY BUDGET, TOTAL SPENDING AND REMAINING MONEY */}
      <div className="remaining">
        <p>Monthly budget: <strong>${monthlyBudget.toFixed(2)}</strong></p>
        <p>Spent this month: <strong>${spent.toFixed(2)}</strong></p>

        {/* DISPLAY REMAINING BUDGET OR HOW MUCH THE USER WENT OVER BUDGET */}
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
