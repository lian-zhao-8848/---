import { Router } from 'express';
import { query } from '../db.js';
import { asyncHandler, pick, requireFields } from '../utils.js';

const router = Router();

router.get('/', asyncHandler(async (req, res) => {
  const params = {};
  const where = [];
  if (req.query.keyword) {
    params.keyword = `%${req.query.keyword}%`;
    where.push('(h.house_no LIKE :keyword OR t.name LIKE :keyword OR p.pay_month LIKE :keyword OR p.pay_method LIKE :keyword OR p.remark LIKE :keyword)');
  }
  const rows = await query(`
    SELECT p.*, rr.house_id, h.house_no, t.name AS tenant_name
    FROM payment p
    JOIN rent_record rr ON p.rent_record_id = rr.id
    JOIN house h ON rr.house_id = h.id
    JOIN tenant t ON rr.tenant_id = t.id
    ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
    ORDER BY p.id DESC
  `, params);
  res.json(rows);
}));

router.post('/', asyncHandler(async (req, res) => {
  requireFields(req.body, ['rent_record_id', 'pay_month', 'amount', 'pay_date', 'pay_method']);
  const data = pick(req.body, ['rent_record_id', 'pay_month', 'amount', 'pay_date', 'pay_method', 'remark']);
  const activeRows = await query('SELECT id FROM rent_record WHERE id = :id', { id: data.rent_record_id });
  if (activeRows.length === 0) {
    res.status(400).json({ message: '租赁记录不存在' });
    return;
  }
  const columns = Object.keys(data);
  const result = await query(
    `INSERT INTO payment (${columns.join(', ')}) VALUES (${columns.map((field) => `:${field}`).join(', ')})`,
    data
  );
  res.status(201).json({ id: result.insertId, ...data });
}));

export default router;
