const BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3001'

async function json(res){ if(!res.ok) throw new Error(await res.text()); return res.json() }

export async function fetchProducts(){
  return json(await fetch(`${BASE}/api/products`))
}

export async function searchProducts(q){
  return json(await fetch(`${BASE}/api/products/search?name=${encodeURIComponent(q)}`))
}

export async function fetchHistory(id){
  return json(await fetch(`${BASE}/api/products/${id}/history`))
}

export async function updateProduct(id, payload){
  return json(await fetch(`${BASE}/api/products/${id}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) }))
}

export async function deleteProduct(id){
  return json(await fetch(`${BASE}/api/products/${id}`, { method:'DELETE' }))
}

export async function exportCSV(){
  const res = await fetch(`${BASE}/api/products/export`)
  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'products.csv'
  a.click()
  URL.revokeObjectURL(url)
}

export async function importCSV(file){
  const fd = new FormData()
  fd.append('file', file)
  const res = await fetch(`${BASE}/api/products/import`, { method:'POST', body: fd })
  return json(res)
}
