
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
function searchWords(text) {
  return String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(/\s+/).filter(Boolean)
}

function findProducts(products, query) {
  const words = searchWords(query)
  if (words.length === 0) return []
  return products.filter(product => {
    const text = searchWords(`${product.name} ${product.brand || ''} ${product.size || ''} ${(product.aliases || []).join(' ')}`).join(' ')
    return words.every(word => {
      // Let 'noodles' find 'noodle', and 'chips' find 'chip'.
      const simple = word.endsWith('s') && word.length > 3 ? word.slice(0, -1) : word
      return text.includes(word) || text.includes(simple)
    })
  }).slice(0, 20)
}



// CHECK DATA
// keep real, sourced USD records with clear price types and units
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
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('Food')
  const [note, setNote] = useState('')
  const [date, setDate] = useState(getLocalDate())
  const [searchQuery, setSearchQuery] = useState('')
  const [products, setProducts] = useState([])
  const [searchResults, setSearchResults] = useState([])
  const [dataStatus, setDataStatus] = useState('loading')
  const [searchMessage, setSearchMessage] = useState('')
  const [priceMessage, setPriceMessage] = useState('')
  const [formError, setFormError] = useState('')

  // LOAD DATA
  // fetch the local JSON file once; students can still type expenses if it fails
  useEffect(() => {
    fetch('/products.json')
      .then(response => {
        if (!response.ok) throw new Error('Could not load products')
        return response.json()
      })
      .then(data => {
        setProducts(validProducts(data))
        setDataStatus('ready')
      })
      .catch(() => setDataStatus('error'))
  }, [])

  // SEARCH
  // filter products already in the local file, without calling an outside API
  function handleSearch() {
    const query = searchQuery.trim()
    if (!query) {
      setSearchMessage('Type a product name before searching.')
      setSearchResults([])
      return
    }
    const matches = findProducts(products, query)
    setSearchResults(matches)
    setSearchMessage(matches.length === 0 ? 'No match in the local catalog. Enter the name and amount you paid.' : '')
  }

  // SELECT PRODUCT
// fill in the product name and its recorded price
function pickProduct(product) {
  setName(product.name)
  setAmount(product.price.toFixed(2))
  setPriceMessage(`Recorded price: $${product.price.toFixed(2)} for ${product.size} (${product.date}, ${product.store}). Check your receipt before saving.`)
  setSearchQuery('')
  setSearchResults([])
  setSearchMessage('')
  setFormError('')
}

  // SAVE
  // only the student's amount is included in spending totals
  function handleSubmit(event) {
    event.preventDefault()
    const price = Number(amount)
    if (!name.trim()) {
      setFormError('Please enter an expense name.')
      return
    }
    if (!isValidExpenseDate(date) || !Number.isFinite(price) || price <= 0) {
      setFormError('Enter a valid date and amount.')
      return
    }
    onAdd({ name: name.trim(), amount: price, category, note: note.trim(), date })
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

  return (
    <section className="card">
      <h2>Add an Expense</h2>
      <p className="status-msg">Use the search bar to find a food product and automatically fill in its suggested price, or skip the search and enter your expense manually.</p>

      <form onSubmit={handleSubmit}>
        {category === 'Food' && (
          <div className="product-helper">
            <label htmlFor="food-search">Find a recorded product price (optional)</label>
            <p className="status-msg">Prices are recorded examples, not live store prices. Confirm the amount you paid.</p>
            <div className="search-row">
              <input
                id="food-search" type="text" value={searchQuery}
                onChange={event => {
                  setSearchQuery(event.target.value)
                  setSearchResults([])
                  setSearchMessage('')
                }}
                onKeyDown={event => {
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    if (dataStatus === 'ready') handleSearch()
                  }
                }}
                placeholder="e.g. Coca-Cola"
              />
              <button type="button" onClick={handleSearch} disabled={dataStatus !== 'ready'} className="secondary-btn">Search</button>
            </div>
            {dataStatus === 'loading' && <p className="status-msg" role="status">Loading product dataset...</p>}
            {dataStatus === 'error' && <p className="error-msg" role="alert">The catalog could not be loaded. You can still enter expenses manually.</p>}
            {searchMessage && <p className="status-msg" role="status">{searchMessage}</p>}
            {searchResults.length > 0 && (
              <div className="search-results" aria-label="Food search results">
                {searchResults.map((product, index) => (
                  <button type="button" className="search-result" key={`${product.barcode || product.name}-${index}`} onClick={() => pickProduct(product)}>
                    {product.name} — {product.size} — ${product.price.toFixed(2)} (recorded price)
                  </button>
                ))}
              </div>
            )}
            {priceMessage && <p className="status-msg" role="status">{priceMessage}</p>}
          </div>
        )}


        <label htmlFor="expense-name">Expense name</label>
        <input id="expense-name" type="text" value={name} onChange={event => {
          setName(event.target.value)
          setFormError('')
        }} placeholder="what you bought" required />

        <label htmlFor="expense-amount">Amount paid ($)</label>
        <input id="expense-amount" type="number" step="0.01" min="0.01" value={amount} onChange={event => setAmount(event.target.value)} placeholder="0.00" required />


        <label htmlFor="expense-date">Purchase date</label>
        <input id="expense-date" type="date" value={date} onChange={event => setDate(event.target.value)} required />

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

        <label htmlFor="expense-note">Note (optional)</label>
        <input id="expense-note" type="text" value={note} onChange={event => setNote(event.target.value)} placeholder="optional note" />
        {formError && <p className="error-msg" role="alert">{formError}</p>}
        <button type="submit">Save Expense</button>
      </form>
    </section>
  )
}

export default AddExpenseForm
