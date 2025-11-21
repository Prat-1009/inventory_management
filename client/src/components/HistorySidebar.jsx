import React, { useEffect, useState } from 'react'

export default function HistorySidebar({ product, onClose, fetchHistory }){
  const [logs, setLogs] = useState([])

  useEffect(()=>{
    if (!product) return
    (async ()=>{
      const res = await fetchHistory(product.id)
      setLogs(res)
    })()
  }, [product])

  return (
    <aside className={`sidebar ${product?'open':''}`}>
      <div className="sidebar-header">
        <strong>Inventory History</strong>
        <button onClick={onClose}>Close</button>
      </div>
      {!product ? <p>Select a product</p> : (
        <>
          <p><strong>Product:</strong> {product.name}</p>
          <table className="table small">
            <thead>
              <tr>
                <th>Date</th>
                <th>Old</th>
                <th>New</th>
                <th>Changed By</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {logs.map(l=> (
                <tr key={l.id}>
                  <td>{new Date(l.timestamp).toLocaleString()}</td>
                  <td>{l.oldStock}</td>
                  <td>{l.newStock}</td>
                  <td>{l.changedBy}</td>
                  <td>{l.timestamp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </aside>
  )
}
