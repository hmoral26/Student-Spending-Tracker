

// ADD EXPENSE FORM
// record what was paid; product search is optional help, not required

import { useEffect, useState } from 'react'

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

// FIND PRODUCTS
// look for the typed words in the saved names, brands and package sizes

// PREPARE SEARCH TEXT
// convert text to lowercase, remove punctuation and separate it into words
function searchWords(text) {
  return String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(/\s+/).filter(Boolean)
}

// WHERE PRODUCT SEARCH HAPPENS
// search through the products already loaded from products.json
function findProducts(products, query) {
  const words = searchWords(query)
  if (words.length === 0) return []

  return products.filter(product => {
    // combine the product's information into searchable text
    const text = searchWords(`${product.name} ${product.brand || ''} ${product.size || ''} ${(product.aliases || []).join(' ')}`).join(' ')

    // check that every word in the search matches the product
    return words.every(word => {
      // Let 'noodles' find 'noodle', and 'chips' find 'chip'.
      const simple = word.endsWith('s') && word.length > 3 ? word.slice(0, -1) : word
      return text.includes(word) || text.includes(simple)
    })

    // limit the number of search results to 20
  }).slice(0, 20)
}



// CHECK DATA
// keep real, sourced USD records with clear price types and units

// VALIDATE THE JSON DATASET
// make sure the loaded data is an array and the products have valid information
function validProducts(data) {
  if (!Array.isArray(data)) throw new Error('Invalid product dataset')
  return data.filter(product =>
    product &&
    typeof product.name === 'string' && product.name.trim() &&
    typeof product.size === 'string' && product.size.trim() &&
    product.currency === 'USD' &&
    product.priceKind === 'product-price' &&
    Number.isFinite(product.price) && product.price > 0 &&
    typeof product.date === 'string' && isValidExpenseDate(product.date) &&
    typeof product.date === 'string' && isValidExpenseDate(product.date) &&
    typeof product.source === 'string' && product.source.startsWith('https://')
  )
}

function AddExpenseForm({ onAdd }) {

  // EXPENSE FORM STATE
  // store the values the user enters before saving an expense
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('Food')
  const [note, setNote] = useState('')
  const [date, setDate] = useState(getLocalDate())

  // PRODUCT SEARCH STATE
  // searchQuery is the typed text, products is the full dataset
  // searchResults contains only the products matching the search
  const [searchQuery, setSearchQuery] = useState('')
  const [products, setProducts] = useState([])
  const [searchResults, setSearchResults] = useState([])

  // LOADING, ERROR AND STATUS MESSAGES
  const [dataStatus, setDataStatus] = useState('loading')
  const [searchMessage, setSearchMessage] = useState('')
  const [priceMessage, setPriceMessage] = useState('')
  const [formError, setFormError] = useState('')

  // LOAD DATA
  // fetch the local JSON file once; students can still type expenses if it fails

  // FETCH THE LOCAL JSON DATASET
  // this useEffect runs when AddExpenseForm mounts
  // fetch makes an HTTP request to products.json, which is inside the public folder
  // the response is converted into JavaScript data and validated before saving it in state
  // the empty dependency array means typing or searching does not trigger another fetch
  // returning to the Add an Expense view can mount the component and fetch the data again
  useEffect(() => {

    // request the product dataset from the same website
    fetch('/products.json')

      .then(response => {
        // check whether the HTTP request was successful
        if (!response.ok) throw new Error('Could not load products')

        // convert the JSON response into JavaScript data
        return response.json()
      })

      .then(data => {
        // validate the records and store the products in React state
        setProducts(validProducts(data))

        // loading is complete and the search button can be used
        setDataStatus('ready')
      })

      // if fetching or processing the data fails, display an error
      // manual expense entry is still available
      .catch(() => setDataStatus('error'))

  }, [])

  // SEARCH
  // filter products already in the local file, without calling an outside API

  // WHEN THE USER CLICKS SEARCH
  function handleSearch() {
    const query = searchQuery.trim()

    // handle an empty search
    if (!query) {
      setSearchMessage('Type a product name before searching.')
      setSearchResults([])
      return
    }

    // find and display matching products
    const matches = findProducts(products, query)
    setSearchResults(matches)

    // display a message if no products match
    setSearchMessage(matches.length === 0 ? 'No match in the local catalog. Enter the name and amount you paid.' : '')
  }

  // SELECT PRODUCT
  // fill in the product name and its recorded price
  function pickProduct(product) {

    // automatically fill in the expense name and suggested amount
    // the user can still change the amount before saving
    setName(product.name)
    setAmount(product.price.toFixed(2))

    // display the recorded price, package size, date and store
    setPriceMessage(`Recorded price: $${product.price.toFixed(2)} for ${product.size} (${product.date}, ${product.store}). Check your receipt before saving.`)

    // clear the search after selecting a product
    setSearchQuery('')
    setSearchResults([])
    setSearchMessage('')
    setFormError('')
  }

  // SAVE
  // only the student's amount is included in spending totals

  // SAVE A MANUAL OR PRODUCT SEARCH EXPENSE
  // both types of expenses use this same function
  function handleSubmit(event) {
    // prevent the form from refreshing the website
    event.preventDefault()

    // convert the entered amount from a string to a number
    const price = Number(amount)

    // check that the expense has a name
    if (!name.trim()) {
      setFormError('Please enter an expense name.')
      return
    }

    // check that the date and amount are valid
    if (!isValidExpenseDate(date) || !Number.isFinite(price) || price <= 0) {
      setFormError('Enter a valid date and amount.')
      return
    }

    // send the expense object to addExpense in App.jsx
    // this updates the parent's shared expense state
    onAdd({ name: name.trim(), amount: price, category, note: note.trim(), date })

    // RESET THE FORM AFTER SAVING
    setName('')
    setAmount('')
    setNote('')
    setSearchQuery('')
    setSearchResults([])
    setDate(getLocalDate())
    setCategory('Food')
    setFormError('')
    setPriceMessage('')
  }

  // DISPLAY THE EXPENSE FORM
  return (
    <section className="card">
      <h2>Add an Expense</h2>

      {/* SEARCH INSTRUCTIONS UPDATED AFTER USER TESTING */}
      <p className="status-msg">Use the search bar to find a food product and automatically fill in its suggested price, or skip the search and enter your expense manually.</p>

      <form onSubmit={handleSubmit}>

        {/* OPTIONAL FOOD PRODUCT SEARCH */}
        {/* show the product search only when the Food category is selected */}
        {category === 'Food' && (
          <div className="product-helper">
            <label htmlFor="food-search">Find a recorded product price (optional)</label>
            <p className="status-msg">Prices are recorded examples, not live store prices. Confirm the amount you paid.</p>

            {/* PRODUCT SEARCH INPUT */}
            <div className="search-row">
              <input
                id="food-search" type="text" value={searchQuery}
                onChange={event => {
                  // update the typed search and clear the previous results
                  setSearchQuery(event.target.value)
                  setSearchResults([])
                  setSearchMessage('')
                }}
                onKeyDown={event => {
                  // allow Enter to search instead of submitting the expense
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    if (dataStatus === 'ready') handleSearch()
                  }
                }}
                placeholder="e.g. Coca-Cola"
              />

              {/* SEARCH BUTTON */}
              {/* disable searching until the dataset is ready */}
              <button type="button" onClick={handleSearch} disabled={dataStatus !== 'ready'} className="secondary-btn">Search</button>
            </div>

            {/* LOADING STATE */}
            {dataStatus === 'loading' && <p className="status-msg" role="status">Loading product dataset...</p>}

            {/* DATASET ERROR STATE */}
            {dataStatus === 'error' && <p className="error-msg" role="alert">The catalog could not be loaded. You can still enter expenses manually.</p>}

            {/* SEARCH MESSAGES AND EMPTY RESULTS */}
            {searchMessage && <p className="status-msg" role="status">{searchMessage}</p>}

            {/* DISPLAY MATCHING PRODUCTS */}
            {/* map creates a button for each product found in the search */}
            {searchResults.length > 0 && (
              <div className="search-results" aria-label="Food search results">
                {searchResults.map((product, index) => (
                  <button type="button" className="search-result" key={`${product.barcode || product.name}-${index}`} onClick={() => pickProduct(product)}>
                    {product.name} — {product.size} — ${product.price.toFixed(2)} (recorded price)
                  </button>
                ))}
              </div>
            )}

            {/* DISPLAY INFORMATION ABOUT THE SELECTED PRODUCT PRICE */}
            {priceMessage && <p className="status-msg" role="status">{priceMessage}</p>}
          </div>
        )}


        {/* MANUAL EXPENSE ENTRY */}
        {/* these inputs are also used when a product is selected from the search */}

        {/* EXPENSE NAME */}
        <label htmlFor="expense-name">Expense name</label>
        <input id="expense-name" type="text" value={name} onChange={event => {
          setName(event.target.value)
          setFormError('')
        }} placeholder="what you bought" required />

        {/* EXPENSE AMOUNT */}
        {/* the amount remains editable even after selecting a product */}
        <label htmlFor="expense-amount">Amount paid ($)</label>
        <input id="expense-amount" type="number" step="0.01" min="0.01" value={amount} onChange={event => setAmount(event.target.value)} placeholder="0.00" required />


        {/* PURCHASE DATE */}
        <label htmlFor="expense-date">Purchase date</label>
        <input id="expense-date" type="date" value={date} onChange={event => setDate(event.target.value)} required />

        {/* SELECT EXPENSE CATEGORY */}
        {/* changing category also clears the previous product search */}
        <label htmlFor="expense-category">Category</label>
        <select id="expense-category" value={category} onChange={event => {
          setCategory(event.target.value)
          setSearchQuery('')
          setSearchResults([])
          setSearchMessage('')
          setPriceMessage('')
        }}>
          <option>Food</option><option>Gas</option><option>Fun</option><option>Other</option>
        </select>

        {/* OPTIONAL EXPENSE NOTE */}
        <label htmlFor="expense-note">Note (optional)</label>
        <input id="expense-note" type="text" value={note} onChange={event => setNote(event.target.value)} placeholder="optional note" />

        {/* DISPLAY FORM VALIDATION ERRORS */}
        {formError && <p className="error-msg" role="alert">{formError}</p>}

        {/* SAVE EXPENSE BUTTON */}
        {/* submitting the form calls handleSubmit */}
        <button type="submit">Save Expense</button>
      </form>
    </section>
  )
}

export default AddExpenseForm
