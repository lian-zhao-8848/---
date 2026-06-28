import { createCrudRouter } from './crudFactory.js';

export default createCrudRouter({
  table: 'landlord',
  fields: ['name', 'phone', 'id_card', 'address', 'remark'],
  requiredFields: ['name', 'phone', 'id_card'],
  searchColumns: ['name', 'phone', 'id_card', 'address'],
  baseSelectSql: 'SELECT * FROM landlord',
  listSql: 'SELECT * FROM landlord',
  orderSql: 'ORDER BY id DESC'
});

