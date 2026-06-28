import { Router } from 'express';
import { query } from '../db.js';
import { asyncHandler } from '../utils.js';

const router = Router();

router.get('/house-type-rent-count', asyncHandler(async (req, res) => {
  const rows = await query('CALL sp_count_rented_by_type()');
  res.json(rows[0]);
}));

router.get('/house-status-view', asyncHandler(async (req, res) => {
  const rows = await query('SELECT * FROM v_house_status ORDER BY id DESC');
  res.json(rows);
}));

router.get('/dashboard', asyncHandler(async (req, res) => {
  const [summary] = await query(`
    SELECT
      (SELECT COUNT(*) FROM landlord) AS landlord_count,
      (SELECT COUNT(*) FROM tenant) AS tenant_count,
      (SELECT COUNT(*) FROM house) AS house_count,
      (SELECT COUNT(*) FROM house WHERE status = '空闲') AS available_house_count,
      (SELECT COUNT(*) FROM rent_record WHERE status = '租赁中') AS active_rent_count,
      (SELECT COALESCE(SUM(amount), 0) FROM payment) AS payment_total
  `);
  res.json(summary);
}));

export default router;

