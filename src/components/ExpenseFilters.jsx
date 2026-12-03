
// EXPENSE FILTERS
// the parent app sorts and filters the list using these two choices

function ExpenseFilters({ sortBy, setSortBy, filterCategory, setFilterCategory }) {
  return (
    <section className="card">
      <h2>Sort and Filter Expenses</h2>
      <div className="filters">

        {/* SORT EXPENSES */}
        {/* changing the option updates sortBy in App.jsx */}
        {/* getVisibleExpenses in App.jsx performs the actual sorting */}
        <div>
          <label htmlFor="sort-expenses">Sort by</label>
          <select id="sort-expenses" value={sortBy} onChange={event => setSortBy(event.target.value)}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="highest">Highest price</option>
            <option value="lowest">Lowest price</option>
          </select>
        </div>

        {/* FILTER EXPENSES BY CATEGORY */}
        {/* changing the option updates filterCategory in App.jsx */}
        {/* selecting All categories displays all saved expenses */}
        <div>
          <label htmlFor="filter-expenses">Category</label>
          <select id="filter-expenses" value={filterCategory} onChange={event => setFilterCategory(event.target.value)}>
            <option value="all">All categories</option>
            <option value="Food">Food</option>
            <option value="Gas">Gas</option>
            <option value="Fun">Fun</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </div>
    </section>
  )
}

export default ExpenseFilters
