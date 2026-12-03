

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
    // show all expenses or only the selected category
    .filter(expense => category === 'all' || expense.category === category)

    // sort the filtered list by date or amount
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

// LOAD SAVED EXPENSES FROM LOCAL STORAGE
function loadExpenses(storage) {
  try {
    // convert the saved JSON string back into an array
    const saved = JSON.parse(storage.getItem('spending-expenses') || '[]')
    if (!Array.isArray(saved)) return []

    // only keep expenses with valid information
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

// LOAD SAVED MONTHLY BUDGET FROM LOCAL STORAGE
function loadBudget(storage) {
  try {
    const saved = storage.getItem('spending-budget')
    if (saved === null) return 0 // no made-up starting budget

    // localStorage stores strings, so convert the budget back to a number
    const amount = Number(saved)
    return Number.isFinite(amount) && amount >= 0 ? amount : 0
  } catch {
    return 0
  }
}

function App() {
  // STATE
  // load saved values before the first render so we do not overwrite them

  // SHARED EXPENSE STATE
  // all saved expenses are stored here and shared with child components
  const [expenses, setExpenses] = useState(() => {
    try { return loadExpenses(localStorage) } catch { return [] }
  })

  // SHARED MONTHLY BUDGET STATE
  const [monthlyBudget, setMonthlyBudget] = useState(() => {
    try { return loadBudget(localStorage) } catch { return 0 }
  })

  // VIEW, SORTING AND FILTERING STATE
  const [currentView, setCurrentView] = useState('add') // the landing page
  const [sortBy, setSortBy] = useState('newest')
  const [filterCategory, setFilterCategory] = useState('all')
  const [saveError, setSaveError] = useState(false)

  // SAVE
  // save expenses and budget in this browser whenever they change

  // SAVE DATA TO LOCAL STORAGE
  // this useEffect runs after App mounts and whenever expenses or monthlyBudget changes
  // it keeps saved data available even after refreshing or closing the website
  // the dependency array contains expenses and monthlyBudget because those are
  // the only two state values that need to be saved permanently
  // switching views, sorting or filtering does not require saving the data again
  useEffect(() => {
    try {
      // localStorage only stores strings, so convert the expense array to JSON
      localStorage.setItem('spending-expenses', JSON.stringify(expenses))

      // convert the monthly budget to a string before saving
      localStorage.setItem('spending-budget', String(monthlyBudget))

      // saving was successful
      setSaveError(false)
    } catch {
      // display an error if the browser cannot save the data
      setSaveError(true)
    }
  }, [expenses, monthlyBudget])

  // ADD / DELETE
  // a unique ID lets us remove the correct expense

  // ADD AN EXPENSE
  // receives the expense from AddExpenseForm through the onAdd prop
  function addExpense(newExpense) {
    const saved = {
      ...newExpense,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    }

    // create a new array with the new expense and all previous expenses
    // updating state also causes the expense list and totals to update
    setExpenses(previous => [saved, ...previous])
  }

  // REMOVE AN EXPENSE
  // keep every expense except the one with the selected ID
  function deleteExpense(id) {
    setExpenses(previous => previous.filter(expense => expense.id !== id))
  }

  // CLEAR ALL
  // ask first because deleting every saved expense cannot be undone
  function clearAllExpenses() {
    const confirmed = window.confirm(
      'Delete all saved expenses, including those hidden by filters? This cannot be undone. Your monthly budget will stay the same.'
    )

    // stop the function if the user selects Cancel
    if (!confirmed) return

    // clear all expenses and reset the filter without changing the budget
    setExpenses([])
    setFilterCategory('all')
  }

  // FILTER + SORT
  // use the user's choices to decide which expenses appear in the list
  const shownExpenses = getVisibleExpenses(expenses, sortBy, filterCategory)

  // THIS MONTH
  // comparing YYYY-MM avoids shifting dates between time zones

  // GET EXPENSES FROM THE CURRENT MONTH
  // used by BudgetSettings and CategorySummary
  const currentMonth = getLocalDate().slice(0, 7)
  const thisMonthExpenses = expenses.filter(expense =>
    expense.date.slice(0, 7) === currentMonth
  )

  // DISPLAY THE APPLICATION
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

      {/* SWITCH BETWEEN THE THREE VIEWS */}
      <ViewToggle currentView={currentView} setCurrentView={setCurrentView} />

      {/* DISPLAY AN ERROR IF LOCAL STORAGE FAILS */}
      {saveError && (
        <p className="error-msg" role="alert">
          Your browser could not save changes. Please check your storage settings.
        </p>
      )}

      <main>
        {/* LANDING PAGE: budget, form, and recent expenses together */}
        {currentView === 'add' && (
          <>
            {/* SET A MONTHLY BUDGET */}
            {/* pass the budget, monthly expenses and budget setter to the child */}
            <BudgetSettings
              expenses={thisMonthExpenses}
              monthlyBudget={monthlyBudget}
              setMonthlyBudget={setMonthlyBudget}
            />

            {/* MANUAL EXPENSE ENTRY AND PRODUCT SEARCH */}
            {/* onAdd allows the child to call the parent's addExpense function */}
            <AddExpenseForm onAdd={addExpense} />

            {/* SORT AND FILTER EXPENSES */}
            <ExpenseFilters
              sortBy={sortBy}
              setSortBy={setSortBy}
              filterCategory={filterCategory}
              setFilterCategory={setFilterCategory}
            />

            {/* DISPLAY, REMOVE AND CLEAR EXPENSES */}
            {/* pass the filtered list and the parent's delete functions */}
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

        {/* THIS MONTH TAB: monthly totals, remaining budget and pie chart */}
        {currentView === 'month' && (
          <CategorySummary
            expenses={thisMonthExpenses}
            monthlyBudget={monthlyBudget}
          />
        )}

        {/* YEARLY OVERVIEW TAB: pass all saved expenses to the yearly chart */}
        {currentView === 'yearly' && <YearlyOverview expenses={expenses} />}
      </main>

      <footer>Student Spending Tracker</footer>
    </div>
  )
}

export default App
