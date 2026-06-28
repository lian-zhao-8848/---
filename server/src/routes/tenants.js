import { createCrudRouter } from './crudFactory.js';

export default createCrudRouter({
  table: 'tenant',
  fields: ['name', 'phone', 'id_card', 'work_unit', 'emergency_contact', 'emergency_phone', 'remark'],
  requiredFields: ['name', 'phone', 'id_card'],
  searchColumns: ['name', 'phone', 'id_card', 'work_unit'],
  baseSelectSql: 'SELECT * FROM tenant',
  listSql: 'SELECT * FROM tenant',
  orderSql: 'ORDER BY id DESC'
});

