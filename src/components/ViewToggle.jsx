// VIEW TOGGLE
// only three buttons; recent expenses and About stay on the page

function ViewToggle({ currentView, setCurrentView }) {
  return (
    <nav className="view-toggle" aria-label="Spending views">
      <button
        className={currentView === 'add' ? 'active' : ''}
        aria-pressed={currentView === 'add'}
        onClick={() => setCurrentView('add')}
      >
        Add an Expense
      </button>
      <button
        className={currentView === 'month' ? 'active' : ''}
        aria-pressed={currentView === 'month'}
        onClick={() => setCurrentView('month')}
      >
        This Month
      </button>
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
