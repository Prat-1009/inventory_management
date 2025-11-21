import React, { useEffect, useMemo, useState } from 'react'
import { fetchProducts, searchProducts, exportCSV, importCSV, updateProduct, fetchHistory, deleteProduct } from './api'
import ProductTable from './components/ProductTable'
import HistorySidebar from './components/HistorySidebar'

export default function App(){
  const [products, setProducts] = useState([])
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(false)

  const categories = useMemo(()=>{
    const set = new Set(products.map(p=>p.category).filter(Boolean))
    return [''].concat([...set])
  }, [products])

  async function load(){
    setLoading(true)
    const data = query ? await searchProducts(query) : await fetchProducts()
    setProducts(category ? data.filter(p=>p.category===category) : data)
    setLoading(false)
  }
  useEffect(()=>{ load() }, [query, category])

  async function handleImport(e){
    const file = e.target.files?.[0]
    if (!file) return
    const res = await importCSV(file)
    alert(`Import: added ${res.added}, skipped ${res.skipped}`)
    setQuery('')
    setCategory('')
    await load()
  }

  async function handleExport(){
    await exportCSV()
  }

  async function onSaveRow(row){
    const updated = await updateProduct(row.id, row)
    setProducts(prev => prev.map(p=> p.id===row.id ? updated : p))
  }

  async function onDeleteRow(row){
    const ok = confirm(`Delete product "${row.name}"? This cannot be undone.`)
    if (!ok) return
    const prev = products
    setProducts(p=> p.filter(x=>x.id!==row.id))
    try{
      await deleteProduct(row.id)
      if (selected?.id === row.id) setSelected(null)
    }catch(e){
      alert('Delete failed: ' + e.message)
      setProducts(prev)
    }
  }

  return (
    <div className="container">
      <header className="header">
        <div className="left">
          <input placeholder="Search products" value={query} onChange={e=>setQuery(e.target.value)} />
          <select value={category} onChange={e=>setCategory(e.target.value)}>
            {categories.map(c=> <option key={c} value={c}>{c||'All Categories'}</option>)}
          </select>
          <button className="btn btn-primary" onClick={()=>alert('Add New Product form not implemented')}>Add New Product</button>
        </div>
        <div className="right">
          <input id="import" type="file" accept=".csv" style={{display:'none'}} onChange={handleImport} />
          <button className="btn btn-secondary" onClick={()=>document.getElementById('import').click()}>Import CSV</button>
          <button className="btn btn-outline" onClick={handleExport}>Export CSV</button>
        </div>
      </header>

      <main>
        {loading ? <p>Loading...</p> : (
          <ProductTable data={products} onEditSave={onSaveRow} onDelete={onDeleteRow} onSelect={setSelected} />
        )}
      </main>

      <HistorySidebar product={selected} onClose={()=>setSelected(null)} fetchHistory={fetchHistory} />
    </div>
  )
}
