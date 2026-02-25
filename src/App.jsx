import { useState } from 'react'
import './App.css'

function App() {
  const [query, setQuery] = useState('')
  const [recipes, setRecipes] = useState([])
  const [favorites, setFavorites] = useState([])
  const [expanded, setExpanded] = useState(null)
  const [vegOnly, setVegOnly] = useState(false)
  const [loading, setLoading] = useState(false)
  const [tab, setTab] = useState('all')

  async function search() {
    if (!query.trim()) return
    setLoading(true)
    setTab('all')
    const res = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`)
    const data = await res.json()
    setRecipes(data.meals || [])
    setLoading(false)
  }

  function toggleFav(id) {
    setFavorites(prev => prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id])
  }

  function toggleExpand(id) {
    setExpanded(prev => prev === id ? null : id)
  }

  const allFiltered = vegOnly ? recipes.filter(r => r.strCategory === 'Vegetarian') : recipes
  const favRecipes = recipes.filter(r => favorites.includes(r.idMeal))
  const shown = tab === 'favorites' ? favRecipes : allFiltered

  return (
    <div className="app">
      <header>
        <h1>🍲 Recipe Finder</h1>
        <p>Search by ingredient and find meals you'll love</p>
      </header>

      <div className="search-row">
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && search()}
          placeholder="e.g. chicken, pasta, eggs..."
        />
        <button onClick={search}>Search</button>
      </div>

      <div className="tabs">
        <button className={tab === 'all' ? 'active' : ''} onClick={() => setTab('all')}>
          All Recipes
        </button>
        <button className={tab === 'favorites' ? 'active' : ''} onClick={() => setTab('favorites')}>
          ❤️ Favorites {favorites.length > 0 && <span className="badge">{favorites.length}</span>}
        </button>
        {tab === 'all' && (
          <label className="veg-label">
            <input type="checkbox" checked={vegOnly} onChange={e => setVegOnly(e.target.checked)} />
            🥦 Vegetarian only
          </label>
        )}
      </div>

      {loading && <p className="status">Looking up recipes...</p>}
      {!loading && tab === 'all' && recipes.length === 0 && query && <p className="status">No recipes found. Try something else!</p>}
      {tab === 'favorites' && favRecipes.length === 0 && <p className="status">No favorites yet — heart a recipe to save it here!</p>}

      <div className="grid">
        {shown.map(r => (
          <div className="card" key={r.idMeal}>
            <img src={r.strMealThumb} alt={r.strMeal} />
            <div className="card-body">
              <h2>{r.strMeal}</h2>
              <div className="card-actions">
                <button className="toggle-btn" onClick={() => toggleExpand(r.idMeal)}>
                  {expanded === r.idMeal ? 'Hide Details' : 'Show Details'}
                </button>
                <button className={`fav-btn ${favorites.includes(r.idMeal) ? 'active' : ''}`} onClick={() => toggleFav(r.idMeal)}>
                  {favorites.includes(r.idMeal) ? '❤️' : '🤍'}
                </button>
              </div>
              {expanded === r.idMeal && (
                <div className="details">
                  <p><strong>Category:</strong> {r.strCategory}</p>
                  <p><strong>Area:</strong> {r.strArea}</p>
                  <p>{r.strInstructions?.slice(0, 300)}...</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default App
