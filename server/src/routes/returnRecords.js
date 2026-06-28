import { Router } from 'express';
import { query } from '../db.js';
import { asyncHandler, pick, requireFields } from '../utils.js';

const router = Router();

router.get('/', asyncHandler(async (req, res) => {
  const params = {};
  const where = [];
  if (req.query.keyword) {
    params.keyword = `%${req.query.keyword}%`;
    where.push('(h.house_no LIKE :keyword OR t.name LIKE :keyword OR ret.remark LIKE :keyword)');
  }
  const rows = await query(`
    SELECT ret.*, rr.house_id, h.house_no, t.name AS tenant_name
    FROM return_record ret
    JOIN rent_record rr ON ret.rent_record_id = rr.id
    JOIN house h ON rr.house_id = h.id
    JOIN tenant t ON rr.tenant_id = t.id
    ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
    ORDER BY ret.id DESC
  `, params);
  res.json(rows);
}));

router.post('/', asyncHandler(async (req, res) => {
  requireFields(req.body, ['rent_record_id', 'return_date']);
  const data = pick(req.body, ['rent_record_id', 'return_date', 'water_fee', 'electricity_fee', 'damage_fee', 'remark']);
  const activeRows = await query('SELECT id FROM rent_record WHERE id = :id AND status = \'租赁中\'', {
    id: data.rent_record_id
  });
  if (activeRows.length === 0) {
    res.status(400).json({ message: '只能归还租赁中的记录' });
    return;
  }
  const columns = Object.keys(data);
  const result = await query(
    `INSERT INTO return_record (${columns.join(', ')}) VALUES (${columns.map((field) => `:${field}`).join(', ')})`,
    data
  );
  res.status(201).json({ id: result.insertId, ...data });
}));

export default router;
