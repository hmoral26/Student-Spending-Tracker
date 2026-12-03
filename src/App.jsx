
// APP
// keep shared state here so all views use the same saved expenses

import { useState, useEffect } from 'react'
import Header from './components/Header'
import ViewToggle from './components/ViewToggle'
import BudgetSettings from './components/BudgetSettings'
import CategorySummary from './components/CategorySummary'
import RecentExpensesList from './components/RecentExpensesList'
import ExpenseFilters from './components/ExpenseFilters'
import AddExpenseForm from './components/AddExpenseForm'
import YearlyOverview from './components/YearlyOverview'
import About from './components/About'

const CATEGORIES = ['Food', 'Gas', 'Fun', 'Other']

// DATE
// use the student's local date instead of UTC, so months do not shift
function getLocalDate(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}


// VALID DATE
// check that the date is not empty and is valid
function isValidExpenseDate(value) {
  return typeof value === 'string' &&
    value !== '' &&
    !isNaN(new Date(value).getTime())
}


// FILTER + SORT
// make a new list without changing the original expenses in state
function getVisibleExpenses(expenses, sortBy, category) {
  return expenses
    .filter(expense => category === 'all' || expense.category === category)
    .sort((a, b) => {
      if (sortBy === 'newest') return b.date.localeCompare(a.date)
      if (sortBy === 'oldest') return a.date.localeCompare(b.date)
      if (sortBy === 'highest') return Number(b.amount) - Number(a.amount)
      if (sortBy === 'lowest') return Number(a.amount) - Number(b.amount)
      return 0
    })
}

// LOAD
// read existing expenses safely, including expenses saved by the old version
function loadExpenses(storage) {
  try {
    const saved = JSON.parse(storage.getItem('spending-expenses') || '[]')
    if (!Array.isArray(saved)) return []
    return saved.filter(expense =>
      expense &&
      expense.id != null &&
      typeof expense.name === 'string' &&
      isValidExpenseDate(expense.date) &&
      CATEGORIES.includes(expense.category) &&
      Number.isFinite(Number(expense.amount)) &&
      Number(expense.amount) > 0
    )
  } catch {
    return []
  }
}

function loadBudget(storage) {
  try {
    const saved = storage.getItem('spending-budget')
    if (saved === null) return 0 // no made-up starting budget
    const amount = Number(saved)
    return Number.isFinite(amount) && amount >= 0 ? amount : 0
  } catch {
    return 0
  }
}

function App() {
  // STATE
  // load saved values before the first render so we do not overwrite them
  const [expenses, setExpenses] = useState(() => {
    try { return loadExpenses(localStorage) } catch { return [] }
  })
  const [monthlyBudget, setMonthlyBudget] = useState(() => {
    try { return loadBudget(localStorage) } catch { return 0 }
  })
  const [currentView, setCurrentView] = useState('add') // the landing page
  const [sortBy, setSortBy] = useState('newest')
  const [filterCategory, setFilterCategory] = useState('all')
  const [saveError, setSaveError] = useState(false)

  // SAVE
  // save expenses and budget in this browser whenever they change
  useEffect(() => {
    try {
      localStorage.setItem('spending-expenses', JSON.stringify(expenses))
      localStorage.setItem('spending-budget', String(monthlyBudget))
      setSaveError(false)
    } catch {
      setSaveError(true)
    }
  }, [expenses, monthlyBudget])

  // ADD / DELETE
  // a unique ID lets us remove the correct expense
  function addExpense(newExpense) {
    const saved = {
      ...newExpense,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    }
    setExpenses(previous => [saved, ...previous])
  }

  function deleteExpense(id) {
    setExpenses(previous => previous.filter(expense => expense.id !== id))
  }

  // CLEAR ALL
  // ask first because deleting every saved expense cannot be undone
  function clearAllExpenses() {
    const confirmed = window.confirm(
      'Delete all saved expenses, including those hidden by filters? This cannot be undone. Your monthly budget will stay the same.'
    )
    if (!confirmed) return
    setExpenses([])
    setFilterCategory('all')
  }

  // FILTER + SORT
  // use the user's choices to decide which expenses appear in the list
  const shownExpenses = getVisibleExpenses(expenses, sortBy, filterCategory)

  // THIS MONTH
  // comparing YYYY-MM avoids shifting dates between time zones
  const currentMonth = getLocalDate().slice(0, 7)
  const thisMonthExpenses = expenses.filter(expense =>
    expense.date.slice(0, 7) === currentMonth
  )

  return (
    <div className="app">
      <Header />
      {/* HOW TO USE: short instructions under the title, on the landing page only */}
      {currentView === 'add' && (
        <section className="card how-to-use">
          <h2>How to Use</h2>
          <p>Set a budget, add an expense with its price and date, and save it. Use Sort and Filter for your expense history, or check the monthly and yearly totals.</p>
        </section>
      )}
      <ViewToggle currentView={currentView} setCurrentView={setCurrentView} />

      {saveError && (
        <p className="error-msg" role="alert">
          Your browser could not save changes. Please check your storage settings.
        </p>
      )}

      <main>
        {/* LANDING PAGE: budget, form, and recent expenses together */}
        {currentView === 'add' && (
          <>
            <BudgetSettings
              expenses={thisMonthExpenses}
              monthlyBudget={monthlyBudget}
              setMonthlyBudget={setMonthlyBudget}
            />
            <AddExpenseForm onAdd={addExpense} />
            <ExpenseFilters
              sortBy={sortBy}
              setSortBy={setSortBy}
              filterCategory={filterCategory}
              setFilterCategory={setFilterCategory}
            />
            <RecentExpensesList
              expenses={shownExpenses}
              hasAnyExpenses={expenses.length > 0}
              onDelete={deleteExpense}
              onClearAll={clearAllExpenses}
            />
            {/* ABOUT: problem, persona, and brief instructions (landing page only) */}
            <About />
          </>
        )}

        {/* OTHER VIEWS: show summaries without repeating the expense form */}
        {currentView === 'month' && (
          <CategorySummary
            expenses={thisMonthExpenses}
            monthlyBudget={monthlyBudget}
          />
        )}
        {currentView === 'yearly' && <YearlyOverview expenses={expenses} />}
      </main>

      <footer>Student Spending Tracker</footer>
    </div>
  )
}

export default App
