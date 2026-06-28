import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import houseTypeRoutes from './routes/houseTypes.js';
import districtRoutes from './routes/districts.js';
import landlordRoutes from './routes/landlords.js';
import tenantRoutes from './routes/tenants.js';
import houseRoutes from './routes/houses.js';
import rentRecordRoutes from './routes/rentRecords.js';
import returnRecordRoutes from './routes/returnRecords.js';
import paymentRoutes from './routes/payments.js';
import statisticRoutes from './routes/statistics.js';

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || '127.0.0.1';

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ ok: true, message: '二手房中介管理系统后端运行正常' });
});

app.use('/api/house-types', houseTypeRoutes);
app.use('/api/districts', districtRoutes);
app.use('/api/landlords', landlordRoutes);
app.use('/api/tenants', tenantRoutes);
app.use('/api/houses', houseRoutes);
app.use('/api/rent-records', rentRecordRoutes);
app.use('/api/return-records', returnRecordRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/statistics', statisticRoutes);

app.use((req, res) => {
  res.status(404).json({ message: '接口不存在' });
});

function formatErrorMessage(error) {
  if (error.code === 'ER_ROW_IS_REFERENCED_2') {
    return '删除失败：这条数据已被其他业务记录使用，不能直接删除。请先删除或修改关联的房屋、出租、归还或收费记录。';
  }
  if (error.code === 'ER_NO_REFERENCED_ROW_2') {
    return '保存失败：关联的数据不存在，请重新选择有效的房东、租客、房屋、户型或区域。';
  }
  if (error.code === 'ER_DUP_ENTRY') {
    const duplicateSource = `${error.sqlMessage || ''} ${error.message || ''}`;
    if (duplicateSource.includes('type_name')) {
      return '保存失败：户型名称已存在，请换一个户型名称，或直接编辑已有户型。';
    }
    if (duplicateSource.includes('district_name')) {
      return '保存失败：区域名称已存在，请换一个区域名称，或直接编辑已有区域。';
    }
    if (duplicateSource.includes('house_no')) {
      return '保存失败：房号已存在，请检查房屋编号是否重复。';
    }
    if (duplicateSource.includes('phone')) {
      return '保存失败：手机号已存在，请检查房东或租客电话是否重复。';
    }
    if (duplicateSource.includes('id_card')) {
      return '保存失败：身份证号已存在，请检查房东或租客信息是否重复。';
    }
    if (duplicateSource.includes('uk_payment_month')) {
      return '保存失败：该租赁记录这个月份已经收费，不能重复收费。';
    }
    if (duplicateSource.includes('username')) {
      return '保存失败：用户名已存在。';
    }
    return '保存失败：存在重复数据，请检查唯一字段是否重复。';
  }
  if (error.code === 'ER_CHECK_CONSTRAINT_VIOLATED') {
    return '保存失败：输入的数据不符合要求，请检查面积、租金、押金或日期等字段。';
  }
  if (error.code === 'WARN_DATA_TRUNCATED') {
    return '保存失败：字段内容格式不正确，请检查状态、收费方式等选项。';
  }
  return error.message || '服务器错误';
}

app.use((error, req, res, next) => {
  const status = error.status || (error.code ? 400 : 500);
  const message = formatErrorMessage(error);
  res.status(status).json({ message });
});

app.listen(port, host, () => {
  console.log(`Server running at http://${host}:${port}`);
});
