

// YEARLY OVERVIEW
// show the 12 months of the current year, with a simple CSS bar chart

// TOTALS
// stored dates are YYYY-MM-DD, so the first 7 characters are year-month

// CALCULATE SPENDING FOR EACH MONTH
function getMonthlyTotals(expenses, year) {
  const months = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]

  // map goes through all twelve months
  return months.map(month => {

    // create a year-month string, for example 2026-12
    const yearMonth = `${year}-${String(month).padStart(2, '0')}`

    // find expenses from that month and add their amounts
    return expenses
      .filter(expense => expense.date.slice(0, 7) === yearMonth)
      .reduce((total, expense) => total + Number(expense.amount), 0)
  })
}

// receives all saved expenses from App.jsx
function YearlyOverview({ expenses }) {

  // MONTH LABELS AND CURRENT YEAR
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const currentYear = new Date().getFullYear()

  // TOTALS
  // add actual spending for each month; the biggest month sets the bar scale

  // GET ALL TWELVE MONTHLY TOTALS
  const monthlyTotals = getMonthlyTotals(expenses, currentYear)

  // FIND THE MONTH WITH THE HIGHEST SPENDING
  // use at least 1 to avoid dividing by zero when there are no expenses
  const maxAmount = Math.max(...monthlyTotals, 1)

  // CALCULATE TOTAL YEARLY SPENDING
  const total = monthlyTotals.reduce((sum, amount) => sum + amount, 0)

  return (
    <section className="card">
      <h2>Yearly Overview</h2>
      <p>Spending by month (January–December, {currentYear})</p>

      {/* DISPLAY TOTAL YEARLY SPENDING */}
      <p>Total for these months: <strong>${total.toFixed(2)}</strong></p>

      {/* EMPTY YEARLY EXPENSE STATE */}
      {total === 0 && <p role="status" className="status-msg">No expenses recorded this year.</p>}

      <p className="chart-help">Taller bars mean more spending in that month.</p>

      {/* DISPLAY THE YEARLY BAR CHART */}
      {/* map creates one bar for each of the twelve months */}
      {/* each bar's height is its monthly total divided by maxAmount, multiplied by 100 */}
      <div className="chart-wrap" role="img" aria-label={`Spending by month for ${currentYear}; totals are listed below`}>
        {months.map((month, index) => (
          <div className="bar-col" key={month}>
            <div
              className="bar"
              style={{ height: (monthlyTotals[index] / maxAmount) * 100 + '%' }}
              title={`${month}: $${monthlyTotals[index].toFixed(2)}`}
            />

            {/* DISPLAY THE MONTH BELOW ITS BAR */}
            <div className="bar-label">{month}</div>
          </div>
        ))}
      </div>

      {/* DISPLAY THE EXACT SPENDING AMOUNT FOR EACH MONTH */}
      <ul className="monthly-list">
        {months.map((month, index) => (
          <li key={month}><span>{month}</span><span>${monthlyTotals[index].toFixed(2)}</span></li>
        ))}
      </ul>
    </section>
  )
}

export default YearlyOverview
