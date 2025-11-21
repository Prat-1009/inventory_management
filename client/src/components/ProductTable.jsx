import React, { useState } from 'react'

function StatusBadge({status}){
  const color = status?.toLowerCase().includes('out') ? '#ef4444' : '#22c55e'
  return <span style={{background: color, color:'#fff', padding:'2px 8px', borderRadius:12, fontSize:12}}>{status}</span>
}

export default function ProductTable({ data, onEditSave, onSelect }){
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState({})

  function startEdit(row){ setEditId(row.id); setForm(row) }
  function cancel(){ setEditId(null) }
  function save(){ onEditSave(form); setEditId(null) }

  return (
    <table className="table">
      <thead>
        <tr>
          <th>Image</th>
          <th>Name</th>
          <th>Unit</th>
          <th>Category</th>
          <th>Brand</th>
          <th>Stock</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {data.map(row=> (
          <tr key={row.id} onClick={()=>onSelect(row)}>
            <td><img alt={row.name} src={row.image||'https://via.placeholder.com/48'} width={48} height={48} style={{objectFit:'cover', borderRadius:6}}/></td>
            <td>{editId===row.id ? <input value={form.name} onChange={e=>setForm({...form, name:e.target.value})}/> : row.name}</td>
            <td>{editId===row.id ? <input value={form.unit} onChange={e=>setForm({...form, unit:e.target.value})}/> : row.unit}</td>
            <td>{editId===row.id ? <input value={form.category} onChange={e=>setForm({...form, category:e.target.value})}/> : row.category}</td>
            <td>{editId===row.id ? <input value={form.brand} onChange={e=>setForm({...form, brand:e.target.value})}/> : row.brand}</td>
            <td>{editId===row.id ? <input type="number" min="0" value={form.stock} onChange={e=>setForm({...form, stock:Number(e.target.value)})}/> : row.stock}</td>
            <td><StatusBadge status={row.status}/></td>
            <td onClick={e=>e.stopPropagation()}>
              {editId===row.id ? (
                <>
                  <button onClick={save}>Save</button>
                  <button onClick={cancel}>Cancel</button>
                </>
              ) : (
                <>
                  <button onClick={()=>startEdit(row)}>Edit</button>
                  <button onClick={()=>alert('Delete not implemented')}>Delete</button>
                </>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
