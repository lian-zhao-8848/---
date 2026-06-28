import { Router } from 'express';
import { pool, query } from '../db.js';
import { asyncHandler, pick, requireFields } from '../utils.js';

const router = Router();

const listSql = `
  SELECT
    rr.*,
    h.house_no,
    h.address AS house_address,
    t.name AS tenant_name,
    t.phone AS tenant_phone
  FROM rent_record rr
  JOIN house h ON rr.house_id = h.id
  JOIN tenant t ON rr.tenant_id = t.id
`;

router.get('/', asyncHandler(async (req, res) => {
  const params = {};
  const where = [];
  if (req.query.keyword) {
    params.keyword = `%${req.query.keyword}%`;
    where.push('(h.house_no LIKE :keyword OR t.name LIKE :keyword OR t.phone LIKE :keyword)');
  }
  if (req.query.status) {
    params.status = req.query.status;
    where.push('rr.status = :status');
  }
  const rows = await query(`${listSql} ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY rr.id DESC`, params);
  res.json(rows);
}));

router.get('/active/list', asyncHandler(async (req, res) => {
  const rows = await query(`${listSql} WHERE rr.status = '租赁中' ORDER BY rr.id DESC`);
  res.json(rows);
}));

router.post('/', asyncHandler(async (req, res) => {
  requireFields(req.body, ['house_id', 'tenant_id', 'start_date', 'end_date', 'monthly_rent', 'deposit']);
  const data = pick(req.body, ['house_id', 'tenant_id', 'start_date', 'end_date', 'monthly_rent', 'deposit', 'remark']);
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [houses] = await connection.execute('SELECT status FROM house WHERE id = ? FOR UPDATE', [data.house_id]);
    if (houses.length === 0) {
      const error = new Error('房屋不存在');
      error.status = 404;
      throw error;
    }
    if (houses[0].status !== '空闲') {
      const error = new Error('该房屋当前不是空闲状态，不能出租');
      error.status = 400;
      throw error;
    }
    const [result] = await connection.execute(
      `INSERT INTO rent_record (house_id, tenant_id, start_date, end_date, monthly_rent, deposit, remark)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [data.house_id, data.tenant_id, data.start_date, data.end_date, data.monthly_rent, data.deposit, data.remark || null]
    );
    await connection.commit();
    res.status(201).json({ id: result.insertId, ...data, status: '租赁中' });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}));

router.put('/:id', asyncHandler(async (req, res) => {
  const data = pick(req.body, ['start_date', 'end_date', 'monthly_rent', 'deposit', 'remark']);
  const setters = Object.keys(data).map((field) => `${field} = :${field}`);
  if (setters.length === 0) {
    res.status(400).json({ message: '没有可更新的字段' });
    return;
  }
  const result = await query(`UPDATE rent_record SET ${setters.join(', ')} WHERE id = :id AND status = '租赁中'`, {
    ...data,
    id: req.params.id
  });
  if (result.affectedRows === 0) {
    res.status(404).json({ message: '租赁记录不存在或已归还' });
    return;
  }
  res.json({ id: Number(req.params.id), ...data });
}));

export default router;

