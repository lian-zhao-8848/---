import { Router } from 'express';
import { query } from '../db.js';
import { asyncHandler, pick, requireFields } from '../utils.js';

function buildWhere(searchColumns, keyword) {
  if (!keyword || searchColumns.length === 0) {
    return { clause: '', params: {} };
  }
  const parts = searchColumns.map((column, index) => `${column} LIKE :keyword${index}`);
  const params = {};
  searchColumns.forEach((column, index) => {
    params[`keyword${index}`] = `%${keyword}%`;
  });
  return { clause: `WHERE ${parts.join(' OR ')}`, params };
}

export function createCrudRouter(config) {
  const router = Router();
  const fields = config.fields;

  router.get('/', asyncHandler(async (req, res) => {
    const { clause, params } = buildWhere(config.searchColumns || [], req.query.keyword);
    const rows = await query(`${config.listSql} ${clause} ${config.orderSql || 'ORDER BY id DESC'}`, params);
    res.json(rows);
  }));

  router.get('/:id', asyncHandler(async (req, res) => {
    const rows = await query(`${config.baseSelectSql} WHERE id = :id`, { id: req.params.id });
    if (rows.length === 0) {
      res.status(404).json({ message: '数据不存在' });
      return;
    }
    res.json(rows[0]);
  }));

  router.post('/', asyncHandler(async (req, res) => {
    requireFields(req.body, config.requiredFields);
    const data = pick(req.body, fields);
    const columns = Object.keys(data);
    const placeholders = columns.map((field) => `:${field}`);
    const result = await query(
      `INSERT INTO ${config.table} (${columns.join(', ')}) VALUES (${placeholders.join(', ')})`,
      data
    );
    res.status(201).json({ id: result.insertId, ...data });
  }));

  router.put('/:id', asyncHandler(async (req, res) => {
    const data = pick(req.body, fields);
    if (Object.keys(data).length === 0) {
      res.status(400).json({ message: '没有可更新的字段' });
      return;
    }
    const setters = Object.keys(data).map((field) => `${field} = :${field}`);
    const result = await query(
      `UPDATE ${config.table} SET ${setters.join(', ')} WHERE id = :id`,
      { ...data, id: req.params.id }
    );
    if (result.affectedRows === 0) {
      res.status(404).json({ message: '数据不存在' });
      return;
    }
    res.json({ id: Number(req.params.id), ...data });
  }));

  router.delete('/:id', asyncHandler(async (req, res) => {
    const result = await query(`DELETE FROM ${config.table} WHERE id = :id`, { id: req.params.id });
    if (result.affectedRows === 0) {
      res.status(404).json({ message: '数据不存在' });
      return;
    }
    res.json({ message: '删除成功' });
  }));

  return router;
}

