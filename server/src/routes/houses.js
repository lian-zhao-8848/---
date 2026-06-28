import { Router } from 'express';
import { query } from '../db.js';
import { asyncHandler, pick, requireFields } from '../utils.js';

const router = Router();
const fields = [
  'house_no',
  'landlord_id',
  'type_id',
  'district_id',
  'community_name',
  'address',
  'area',
  'monthly_rent',
  'status',
  'rent_mode',
  'orientation',
  'floor_info',
  'subway_info',
  'property_type',
  'decoration',
  'remark'
];

const listSql = `
  SELECT h.*, l.name AS landlord_name, ht.type_name, d.district_name
  FROM house h
  JOIN landlord l ON h.landlord_id = l.id
  JOIN house_type ht ON h.type_id = ht.id
  JOIN district d ON h.district_id = d.id
`;

router.get('/', asyncHandler(async (req, res) => {
  const params = {};
  const where = [];
  if (req.query.keyword) {
    params.keyword = `%${req.query.keyword}%`;
    where.push('(h.house_no LIKE :keyword OR h.community_name LIKE :keyword OR h.address LIKE :keyword OR l.name LIKE :keyword OR ht.type_name LIKE :keyword OR d.district_name LIKE :keyword)');
  }
  if (req.query.status) {
    params.status = req.query.status;
    where.push('h.status = :status');
  }
  const rows = await query(`${listSql} ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY h.id DESC`, params);
  res.json(rows);
}));

router.get('/available/list', asyncHandler(async (req, res) => {
  const rows = await query(`${listSql} WHERE h.status = '空闲' ORDER BY h.id DESC`);
  res.json(rows);
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const rows = await query(`${listSql} WHERE h.id = :id`, { id: req.params.id });
  if (rows.length === 0) {
    res.status(404).json({ message: '房屋不存在' });
    return;
  }
  res.json(rows[0]);
}));

router.post('/', asyncHandler(async (req, res) => {
  requireFields(req.body, ['house_no', 'landlord_id', 'type_id', 'district_id', 'community_name', 'address', 'area', 'monthly_rent', 'status']);
  const data = pick(req.body, fields);
  const columns = Object.keys(data);
  const result = await query(
    `INSERT INTO house (${columns.join(', ')}) VALUES (${columns.map((field) => `:${field}`).join(', ')})`,
    data
  );
  res.status(201).json({ id: result.insertId, ...data });
}));

router.put('/:id', asyncHandler(async (req, res) => {
  const data = pick(req.body, fields);
  const setters = Object.keys(data).map((field) => `${field} = :${field}`);
  if (setters.length === 0) {
    res.status(400).json({ message: '没有可更新的字段' });
    return;
  }
  const result = await query(`UPDATE house SET ${setters.join(', ')} WHERE id = :id`, { ...data, id: req.params.id });
  if (result.affectedRows === 0) {
    res.status(404).json({ message: '房屋不存在' });
    return;
  }
  res.json({ id: Number(req.params.id), ...data });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  const result = await query('DELETE FROM house WHERE id = :id', { id: req.params.id });
  if (result.affectedRows === 0) {
    res.status(404).json({ message: '房屋不存在' });
    return;
  }
  res.json({ message: '删除成功' });
}));

export default router;
