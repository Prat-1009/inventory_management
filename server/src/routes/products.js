import express from 'express';
import multer from 'multer';
import { db } from '../db.js';
import { stringify } from 'csv-stringify';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

function mapRow(r){
  return {
    id: r.id,
    name: r.name,
    unit: r.unit,
    category: r.category,
    brand: r.brand,
    stock: r.stock,
    status: r.status,
    image: r.image
  };
}

router.get('/', (req,res)=>{
  db.all('SELECT * FROM products', [], (err, rows)=>{
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows.map(mapRow));
  });
});

router.get('/search', (req,res)=>{
  const q = (req.query.name || '').toString();
  db.all('SELECT * FROM products WHERE LOWER(name) LIKE LOWER(?)', [`%${q}%`], (err, rows)=>{
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows.map(mapRow));
  });
});

router.get('/:id/history', (req,res)=>{
  const id = Number(req.params.id);
  db.all('SELECT * FROM inventory_logs WHERE productId = ? ORDER BY datetime(timestamp) DESC', [id], (err, rows)=>{
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

router.put('/:id', (req,res)=>{
  const id = Number(req.params.id);
  const { name, unit, category, brand, stock, status } = req.body || {};

  if (!name || !unit || !category || !brand || stock === undefined || stock === null || stock < 0 || !status) {
    return res.status(400).json({ error: 'Invalid payload' });
  }

  db.get('SELECT id FROM products WHERE LOWER(name)=LOWER(?) AND id<>?', [name, id], (err, row)=>{
    if (err) return res.status(500).json({ error: err.message });
    if (row) return res.status(400).json({ error: 'Name must be unique' });

    db.get('SELECT stock FROM products WHERE id=?', [id], (err2, existing)=>{
      if (err2) return res.status(500).json({ error: err2.message });
      const oldStock = existing?.stock ?? 0;

      db.run('UPDATE products SET name=?, unit=?, category=?, brand=?, stock=?, status=? WHERE id=?', [name, unit, category, brand, Number(stock), status, id], function(uErr){
        if (uErr) return res.status(500).json({ error: uErr.message });

        if (Number(oldStock) !== Number(stock)){
          db.run('INSERT INTO inventory_logs (productId, oldStock, newStock, changedBy, timestamp) VALUES (?,?,?,?,?)', [id, Number(oldStock), Number(stock), 'admin', new Date().toISOString()]);
        }

        db.get('SELECT * FROM products WHERE id=?', [id], (e3, updated)=>{
          if (e3) return res.status(500).json({ error: e3.message });
          res.json(mapRow(updated));
        });
      });
    });
  });
});

router.post('/import', upload.single('file'), async (req,res)=>{
  try{
    if (!req.file) return res.status(400).json({ error: 'CSV file required (field name: file)' });
    const csvText = req.file.buffer.toString('utf-8');
    const lines = csvText.split(/\r?\n/).filter(l=>l.trim().length);
    if (lines.length === 0) return res.json({ added: 0, skipped: 0, duplicates: [] });
    const header = lines.shift().split(',').map(h=>h.trim().toLowerCase());
    const need = ['name','unit','category','brand','stock','status','image'];
    for (const k of need){ if (!header.includes(k)) return res.status(400).json({ error: `Missing column: ${k}` }); }

    const idx = Object.fromEntries(header.map((h,i)=>[h,i]));
    let added=0, skipped=0; const duplicates=[];

    const insertStmt = db.prepare('INSERT INTO products (name,unit,category,brand,stock,status,image) VALUES (?,?,?,?,?,?,?)');

    for (const line of lines){
      const cols = line.split(',');
      const name = (cols[idx.name]||'').trim();
      if (!name) { skipped++; continue; }
      await new Promise((resolve)=>{
        db.get('SELECT id FROM products WHERE LOWER(name)=LOWER(?)', [name], (e,row)=>{
          if (e){ skipped++; return resolve(); }
          if (row){ duplicates.push({ name, existingId: row.id }); skipped++; return resolve(); }
          const payload = [
            name,
            (cols[idx.unit]||'').trim(),
            (cols[idx.category]||'').trim(),
            (cols[idx.brand]||'').trim(),
            Number((cols[idx.stock]||'0').trim()) || 0,
            (cols[idx.status]||'').trim() || 'In Stock',
            (cols[idx.image]||'').trim()
          ];
          insertStmt.run(payload, (ie)=>{ if (ie) { skipped++; } else { added++; } resolve(); });
        });
      });
    }
    insertStmt.finalize();
    res.json({ added, skipped, duplicates });
  }catch(err){
    res.status(500).json({ error: err.message });
  }
});

router.get('/export', (req,res)=>{
  db.all('SELECT * FROM products', [], (err, rows)=>{
    if (err) return res.status(500).json({ error: err.message });
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="products.csv"');

    const stringifier = stringify({ header: true, columns: ['name','unit','category','brand','stock','status','image'] });
    stringifier.pipe(res);
    for (const r of rows){
      stringifier.write({
        name: r.name,
        unit: r.unit,
        category: r.category,
        brand: r.brand,
        stock: r.stock,
        status: r.status,
        image: r.image || ''
      });
    }
    stringifier.end();
  });
});

router.delete('/:id', (req,res)=>{
  const id = Number(req.params.id);
  db.get('SELECT id FROM products WHERE id=?', [id], (err, row)=>{
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Not found' });
    db.run('DELETE FROM inventory_logs WHERE productId=?', [id], (e1)=>{
      if (e1) return res.status(500).json({ error: e1.message });
      db.run('DELETE FROM products WHERE id=?', [id], function(e2){
        if (e2) return res.status(500).json({ error: e2.message });
        return res.json({ deleted: true, id });
      });
    });
  });
});

export default router;
