
// VIEW TOGGLE
// only three buttons; recent expenses and About stay on the page

// SWITCH BETWEEN APPLICATION VIEWS
// currentView and setCurrentView are passed from App.jsx
// clicking a button updates the parent's state and changes the displayed view
function ViewToggle({ currentView, setCurrentView }) {
  return (
    <nav className="view-toggle" aria-label="Spending views">

      {/* OPEN ADD AN EXPENSE TAB */}
      {/* the active class highlights the currently selected tab */}
      <button
        className={currentView === 'add' ? 'active' : ''}
        aria-pressed={currentView === 'add'}
        onClick={() => setCurrentView('add')}
      >
        Add an Expense
      </button>

      {/* OPEN THIS MONTH TAB */}
      <button
        className={currentView === 'month' ? 'active' : ''}
        aria-pressed={currentView === 'month'}
        onClick={() => setCurrentView('month')}
      >
        This Month
      </button>

      {/* OPEN YEARLY OVERVIEW TAB */}
      <button
        className={currentView === 'yearly' ? 'active' : ''}
        aria-pressed={currentView === 'yearly'}
        onClick={() => setCurrentView('yearly')}
      >
        Yearly Overview
      </button>
    </nav>
  )
}

export default ViewToggle
