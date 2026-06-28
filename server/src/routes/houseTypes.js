import { createCrudRouter } from './crudFactory.js';

export default createCrudRouter({
  table: 'house_type',
  fields: ['type_name', 'room_count', 'hall_count', 'toilet_count', 'description'],
  requiredFields: ['type_name', 'room_count', 'hall_count', 'toilet_count'],
  searchColumns: ['type_name', 'description'],
  baseSelectSql: 'SELECT * FROM house_type',
  listSql: 'SELECT * FROM house_type',
  orderSql: 'ORDER BY id ASC'
});

