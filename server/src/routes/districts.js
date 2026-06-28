import { createCrudRouter } from './crudFactory.js';

export default createCrudRouter({
  table: 'district',
  fields: ['district_name', 'description'],
  requiredFields: ['district_name'],
  searchColumns: ['district_name', 'description'],
  baseSelectSql: 'SELECT * FROM district',
  listSql: 'SELECT * FROM district',
  orderSql: 'ORDER BY id ASC'
});

