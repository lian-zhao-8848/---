<template>
  <el-container class="app-shell">
    <el-aside class="sidebar">
      <div class="sidebar-glow" />
      <div class="brand">
        <span class="brand-icon">
          <img class="brand-logo" src="/brand-logo.png" alt="" />
        </span>
        <span class="brand-copy">
          <span class="brand-text">二手房中介管理</span>
          <span class="brand-subtitle">Xi'an Rental Studio</span>
        </span>
      </div>
      <el-menu
        :default-active="activePage"
        class="side-menu"
        @select="changePage"
      >
        <el-menu-item index="dashboard"><el-icon><DataBoard /></el-icon><span>系统首页</span></el-menu-item>
        <el-menu-item index="houseTypes"><el-icon><Grid /></el-icon><span>户型管理</span></el-menu-item>
        <el-menu-item index="landlords"><el-icon><User /></el-icon><span>房东管理</span></el-menu-item>
        <el-menu-item index="tenants"><el-icon><Avatar /></el-icon><span>租客管理</span></el-menu-item>
        <el-menu-item index="houses"><el-icon><OfficeBuilding /></el-icon><span>房屋管理</span></el-menu-item>
        <el-menu-item index="rent"><el-icon><Key /></el-icon><span>出租登记</span></el-menu-item>
        <el-menu-item index="returns"><el-icon><RefreshLeft /></el-icon><span>归还登记</span></el-menu-item>
        <el-menu-item index="payments"><el-icon><Money /></el-icon><span>租金收费</span></el-menu-item>
        <el-menu-item index="statistics"><el-icon><TrendCharts /></el-icon><span>统计查询</span></el-menu-item>
      </el-menu>
    </el-aside>

    <el-container class="main">
      <el-header class="topbar">
        <div class="topbar-title">
          <p>House Agency</p>
          <h1>{{ pageTitle }}</h1>
        </div>
      </el-header>

      <el-main class="page">
        <div class="page-content">
        <template v-if="activePage === 'dashboard'">
          <section class="overview hero-panel">
            <div>
              <p class="eyebrow">Rental Management</p>
              <h2>房源运营概览</h2>
            </div>
            <el-button type="primary" plain @click="changePage('statistics')">详细信息</el-button>
          </section>
          <section class="metric-grid">
            <div v-for="(item, index) in metrics" :key="item.label" class="metric glass-panel" :style="{ '--metric-index': index }">
              <div class="metric-label">{{ item.label }}</div>
              <div class="metric-value">{{ item.value }}</div>
            </div>
          </section>
        </template>

        <template v-else-if="crudConfig">
          <section class="toolbar">
            <div class="toolbar-left">
              <el-input
                v-model="keyword"
                clearable
                placeholder="输入关键字搜索"
                style="width: 260px"
                @keyup.enter="loadCurrentPage"
              />
              <el-button :icon="Search" @click="loadCurrentPage">查询</el-button>
            </div>
            <el-button type="primary" :icon="Plus" @click="openCrudDialog()">新增</el-button>
          </section>

          <section class="panel data-panel">
            <el-table v-loading="loading" :data="tableData" class="apple-table">
              <el-table-column type="index" width="56" label="#" />
              <el-table-column
                v-for="column in crudConfig.columns"
                :key="column.prop"
                :prop="column.prop"
                :label="column.label"
                :min-width="column.width || 120"
              >
                <template #default="{ row }">
                  <el-tag v-if="column.prop === 'status'" :type="statusType(row.status)">
                    {{ row.status }}
                  </el-tag>
                  <span v-else>{{ row[column.prop] }}</span>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="170" class-name="action-column">
                <template #default="{ row }">
                  <div class="row-actions">
                    <el-button link type="primary" :icon="Edit" @click="openCrudDialog(row)">编辑</el-button>
                    <el-button link type="danger" :icon="Delete" @click="removeCrud(row)">删除</el-button>
                  </div>
                </template>
              </el-table-column>
            </el-table>
          </section>
        </template>

        <template v-else-if="activePage === 'rent'">
          <section class="toolbar">
            <div class="toolbar-left">
              <el-input v-model="keyword" clearable placeholder="搜索房号、租客" style="width: 260px" @keyup.enter="loadRentRecords" />
              <el-select v-model="rentStatus" clearable placeholder="请选择" style="width: 140px" @change="loadRentRecords">
                <el-option label="租赁中" value="租赁中" />
                <el-option label="已归还" value="已归还" />
              </el-select>
              <el-button :icon="Search" @click="loadRentRecords">查询</el-button>
            </div>
            <el-button type="primary" :icon="Plus" @click="openRentDialog">办理出租</el-button>
          </section>
          <section class="panel data-panel">
            <el-table v-loading="loading" :data="rentRecords" class="apple-table">
              <el-table-column prop="house_no" label="房号" width="100" />
              <el-table-column prop="tenant_name" label="租客" width="100" />
              <el-table-column prop="tenant_phone" label="租客电话" width="130" />
              <el-table-column prop="start_date" label="开始日期" width="120">
                <template #default="{ row }">{{ formatDate(row.start_date) }}</template>
              </el-table-column>
              <el-table-column prop="end_date" label="结束日期" width="120">
                <template #default="{ row }">{{ formatDate(row.end_date) }}</template>
              </el-table-column>
              <el-table-column prop="monthly_rent" label="月租金" width="100" />
              <el-table-column prop="deposit" label="押金" width="100" />
              <el-table-column prop="status" label="状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="statusType(row.status)">{{ row.status }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="remark" label="备注" min-width="150" />
            </el-table>
          </section>
        </template>

        <template v-else-if="activePage === 'returns'">
          <section class="toolbar">
            <div class="toolbar-left">
              <el-input v-model="keyword" clearable placeholder="搜索房号、租客、备注" style="width: 260px" @keyup.enter="loadReturnRecords" />
              <el-button :icon="Search" @click="loadReturnRecords">查询</el-button>
            </div>
            <el-button type="primary" :icon="Plus" @click="openReturnDialog">办理归还</el-button>
          </section>
          <section class="panel data-panel">
            <el-table v-loading="loading" :data="returnRecords" class="apple-table">
              <el-table-column prop="house_no" label="房号" width="100" />
              <el-table-column prop="tenant_name" label="租客" width="100" />
              <el-table-column prop="return_date" label="归还日期" width="120">
                <template #default="{ row }">{{ formatDate(row.return_date) }}</template>
              </el-table-column>
              <el-table-column prop="water_fee" label="水费" width="90" />
              <el-table-column prop="electricity_fee" label="电费" width="90" />
              <el-table-column prop="damage_fee" label="赔偿费" width="90" />
              <el-table-column prop="remark" label="备注" min-width="160" />
            </el-table>
          </section>
        </template>

        <template v-else-if="activePage === 'payments'">
          <section class="toolbar">
            <div class="toolbar-left">
              <el-input v-model="keyword" clearable placeholder="搜索房号、租客、月份" style="width: 260px" @keyup.enter="loadPayments" />
              <el-button :icon="Search" @click="loadPayments">查询</el-button>
            </div>
            <el-button type="primary" :icon="Plus" @click="openPaymentDialog">新增收费</el-button>
          </section>
          <section class="panel data-panel">
            <el-table v-loading="loading" :data="payments" class="apple-table">
              <el-table-column prop="house_no" label="房号" width="100" />
              <el-table-column prop="tenant_name" label="租客" width="100" />
              <el-table-column prop="pay_month" label="收费月份" width="110" />
              <el-table-column prop="amount" label="金额" width="100" />
              <el-table-column prop="pay_date" label="收费日期" width="120">
                <template #default="{ row }">{{ formatDate(row.pay_date) }}</template>
              </el-table-column>
              <el-table-column prop="pay_method" label="方式" width="100" />
              <el-table-column prop="remark" label="备注" min-width="160" />
            </el-table>
          </section>
        </template>

        <template v-else-if="activePage === 'statistics'">
          <section class="panel chart-panel" style="margin-bottom: 16px">
            <h3>各户型出租数量统计</h3>
            <div class="chart-bars">
              <div v-for="item in typeStats" :key="item.type_id" class="chart-row">
                <span>{{ item.type_name }}</span>
                <div class="bar-track">
                  <div class="bar-fill" :style="{ width: `${barPercent(item)}%` }" />
                </div>
                <strong>{{ item.rented_count }} / {{ item.total_count }} 套</strong>
              </div>
            </div>
          </section>
          <section class="panel data-panel">
            <h3>房屋状态视图</h3>
            <el-table v-loading="loading" :data="houseStatusView" class="apple-table">
              <el-table-column prop="house_no" label="房号" width="100" />
              <el-table-column prop="landlord_name" label="房东" width="100" />
              <el-table-column prop="landlord_phone" label="房东电话" width="130" />
              <el-table-column prop="type_name" label="户型" width="120" />
              <el-table-column prop="status" label="状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="statusType(row.status)">{{ row.status }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="address" label="地址" min-width="180" />
            </el-table>
          </section>
        </template>
        </div>
      </el-main>
    </el-container>
  </el-container>

  <el-dialog v-model="crudDialogVisible" class="apple-dialog" :title="crudForm.id ? '编辑信息' : '新增信息'" width="720px">
    <el-form :model="crudForm" label-width="100px">
      <div class="form-grid">
        <el-form-item
          v-for="field in crudConfig?.fields || []"
          :key="field.prop"
          :label="field.label"
          :class="{ full: field.type === 'textarea' }"
        >
          <el-select v-if="field.type === 'select'" v-model="crudForm[field.prop]" filterable placeholder="请选择" style="width: 100%">
            <el-option v-for="option in fieldOptions(field)" :key="option.value" :label="option.label" :value="option.value" />
          </el-select>
          <el-input-number v-else-if="field.type === 'number'" v-model="crudForm[field.prop]" :min="field.min ?? 0" :controls="false" placeholder="请输入" style="width: 100%" />
          <el-input v-else-if="field.type === 'textarea'" v-model="crudForm[field.prop]" type="textarea" :rows="3" />
          <el-input v-else v-model="crudForm[field.prop]" />
        </el-form-item>
      </div>
    </el-form>
    <template #footer>
      <el-button @click="crudDialogVisible = false">取消</el-button>
      <el-button type="primary" @click="saveCrud">保存</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="rentDialogVisible" class="apple-dialog" title="办理出租" width="720px">
    <el-form :model="rentForm" label-width="100px">
      <div class="form-grid">
        <el-form-item label="空闲房屋">
          <el-select v-model="rentForm.house_id" filterable placeholder="请选择" style="width: 100%" @change="fillRentByHouse">
            <el-option v-for="house in availableHouses" :key="house.id" :label="`${house.house_no} - ${house.address}`" :value="house.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="租客">
          <el-select v-model="rentForm.tenant_id" filterable placeholder="请选择" style="width: 100%">
            <el-option v-for="tenant in tenants" :key="tenant.id" :label="`${tenant.name} - ${tenant.phone}`" :value="tenant.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="开始日期"><el-date-picker v-model="rentForm.start_date" value-format="YYYY-MM-DD" type="date" style="width: 100%" /></el-form-item>
        <el-form-item label="结束日期"><el-date-picker v-model="rentForm.end_date" value-format="YYYY-MM-DD" type="date" style="width: 100%" /></el-form-item>
        <el-form-item label="月租金"><el-input-number v-model="rentForm.monthly_rent" :min="0" :controls="false" placeholder="请输入" style="width: 100%" /></el-form-item>
        <el-form-item label="押金"><el-input-number v-model="rentForm.deposit" :min="0" :controls="false" placeholder="请输入" style="width: 100%" /></el-form-item>
        <el-form-item label="备注" class="full"><el-input v-model="rentForm.remark" type="textarea" :rows="3" /></el-form-item>
      </div>
    </el-form>
    <template #footer>
      <el-button @click="rentDialogVisible = false">取消</el-button>
      <el-button type="primary" @click="saveRent">保存</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="returnDialogVisible" class="apple-dialog" title="办理归还" width="680px">
    <el-form :model="returnForm" label-width="100px">
      <div class="form-grid">
        <el-form-item label="租赁记录" class="full">
          <el-select v-model="returnForm.rent_record_id" filterable placeholder="请选择" style="width: 100%">
            <el-option v-for="record in activeRentRecords" :key="record.id" :label="`${record.house_no} - ${record.tenant_name}`" :value="record.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="归还日期"><el-date-picker v-model="returnForm.return_date" value-format="YYYY-MM-DD" type="date" style="width: 100%" /></el-form-item>
        <el-form-item label="水费"><el-input-number v-model="returnForm.water_fee" :min="0" :controls="false" placeholder="请输入" style="width: 100%" /></el-form-item>
        <el-form-item label="电费"><el-input-number v-model="returnForm.electricity_fee" :min="0" :controls="false" placeholder="请输入" style="width: 100%" /></el-form-item>
        <el-form-item label="赔偿费"><el-input-number v-model="returnForm.damage_fee" :min="0" :controls="false" placeholder="请输入" style="width: 100%" /></el-form-item>
        <el-form-item label="备注" class="full"><el-input v-model="returnForm.remark" type="textarea" :rows="3" /></el-form-item>
      </div>
    </el-form>
    <template #footer>
      <el-button @click="returnDialogVisible = false">取消</el-button>
      <el-button type="primary" @click="saveReturn">保存</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="paymentDialogVisible" class="apple-dialog" title="新增收费" width="680px">
    <el-form :model="paymentForm" label-width="100px">
      <div class="form-grid">
        <el-form-item label="租赁记录" class="full">
          <el-select v-model="paymentForm.rent_record_id" filterable placeholder="请选择" style="width: 100%">
            <el-option v-for="record in rentRecords" :key="record.id" :label="`${record.house_no} - ${record.tenant_name}`" :value="record.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="收费月份"><el-input v-model="paymentForm.pay_month" placeholder="2026-06" /></el-form-item>
        <el-form-item label="金额"><el-input-number v-model="paymentForm.amount" :min="0" :controls="false" placeholder="请输入" style="width: 100%" /></el-form-item>
        <el-form-item label="收费日期"><el-date-picker v-model="paymentForm.pay_date" value-format="YYYY-MM-DD" type="date" style="width: 100%" /></el-form-item>
        <el-form-item label="收费方式">
          <el-select v-model="paymentForm.pay_method" placeholder="请选择" style="width: 100%">
            <el-option label="现金" value="现金" />
            <el-option label="微信" value="微信" />
            <el-option label="支付宝" value="支付宝" />
            <el-option label="银行卡" value="银行卡" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注" class="full"><el-input v-model="paymentForm.remark" type="textarea" :rows="3" /></el-form-item>
      </div>
    </el-form>
    <template #footer>
      <el-button @click="paymentDialogVisible = false">取消</el-button>
      <el-button type="primary" @click="savePayment">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Delete, Edit, Plus, Search } from '@element-plus/icons-vue';
import { api, createItem, deleteItem, getList, updateItem } from './api';

const activePage = ref('dashboard');
const loading = ref(false);
const keyword = ref('');
const tableData = ref([]);
const rentRecords = ref([]);
const activeRentRecords = ref([]);
const returnRecords = ref([]);
const payments = ref([]);
const houseStatusView = ref([]);
const typeStats = ref([]);
const dashboard = ref({});
const rentStatus = ref('');

const landlords = ref([]);
const tenants = ref([]);
const houseTypes = ref([]);
const districts = ref([]);
const availableHouses = ref([]);

const crudDialogVisible = ref(false);
const rentDialogVisible = ref(false);
const returnDialogVisible = ref(false);
const paymentDialogVisible = ref(false);

const crudForm = reactive({});
const rentForm = reactive({});
const returnForm = reactive({});
const paymentForm = reactive({});

const today = new Date().toISOString().slice(0, 10);

const crudConfigs = {
  houseTypes: {
    title: '户型管理',
    url: '/house-types',
    columns: [
      { prop: 'type_name', label: '户型名称' },
      { prop: 'room_count', label: '室' },
      { prop: 'hall_count', label: '厅' },
      { prop: 'toilet_count', label: '卫' },
      { prop: 'description', label: '说明', width: 180 }
    ],
    fields: [
      { prop: 'type_name', label: '户型名称' },
      { prop: 'room_count', label: '室', type: 'number', min: 1 },
      { prop: 'hall_count', label: '厅', type: 'number' },
      { prop: 'toilet_count', label: '卫', type: 'number', min: 1 },
      { prop: 'description', label: '说明', type: 'textarea' }
    ]
  },
  landlords: {
    title: '房东管理',
    url: '/landlords',
    columns: [
      { prop: 'name', label: '姓名' },
      { prop: 'phone', label: '电话' },
      { prop: 'id_card', label: '身份证号', width: 180 },
      { prop: 'address', label: '地址', width: 180 },
      { prop: 'remark', label: '备注', width: 160 }
    ],
    fields: [
      { prop: 'name', label: '姓名' },
      { prop: 'phone', label: '电话' },
      { prop: 'id_card', label: '身份证号' },
      { prop: 'address', label: '地址' },
      { prop: 'remark', label: '备注', type: 'textarea' }
    ]
  },
  tenants: {
    title: '租客管理',
    url: '/tenants',
    columns: [
      { prop: 'name', label: '姓名' },
      { prop: 'phone', label: '电话' },
      { prop: 'id_card', label: '身份证号', width: 180 },
      { prop: 'work_unit', label: '工作单位', width: 160 },
      { prop: 'emergency_contact', label: '紧急联系人' },
      { prop: 'emergency_phone', label: '紧急电话' }
    ],
    fields: [
      { prop: 'name', label: '姓名' },
      { prop: 'phone', label: '电话' },
      { prop: 'id_card', label: '身份证号' },
      { prop: 'work_unit', label: '工作单位' },
      { prop: 'emergency_contact', label: '紧急联系人' },
      { prop: 'emergency_phone', label: '紧急电话' },
      { prop: 'remark', label: '备注', type: 'textarea' }
    ]
  },
  houses: {
    title: '房屋管理',
    url: '/houses',
    columns: [
      { prop: 'house_no', label: '房号' },
      { prop: 'district_name', label: '区域', width: 110 },
      { prop: 'community_name', label: '小区', width: 170 },
      { prop: 'landlord_name', label: '房东', width: 100 },
      { prop: 'type_name', label: '户型', width: 120 },
      { prop: 'address', label: '地址', width: 260 },
      { prop: 'area', label: '面积', width: 95 },
      { prop: 'monthly_rent', label: '月租金', width: 110 },
      { prop: 'rent_mode', label: '方式', width: 90 },
      { prop: 'status', label: '状态', width: 100 }
    ],
    fields: [
      { prop: 'house_no', label: '房号' },
      { prop: 'landlord_id', label: '房东', type: 'select', source: 'landlords' },
      { prop: 'type_id', label: '户型', type: 'select', source: 'houseTypes' },
      { prop: 'district_id', label: '区域', type: 'select', source: 'districts' },
      { prop: 'community_name', label: '小区' },
      { prop: 'address', label: '地址' },
      { prop: 'area', label: '面积', type: 'number' },
      { prop: 'monthly_rent', label: '月租金', type: 'number' },
      { prop: 'rent_mode', label: '租赁方式', type: 'select', options: ['整租', '合租'] },
      { prop: 'status', label: '状态', type: 'select', options: ['空闲', '已出租', '维修中'] },
      { prop: 'orientation', label: '朝向' },
      { prop: 'floor_info', label: '楼层' },
      { prop: 'subway_info', label: '地铁' },
      { prop: 'property_type', label: '物业类型' },
      { prop: 'decoration', label: '装修' },
      { prop: 'remark', label: '备注', type: 'textarea' }
    ]
  }
};

const pageNames = {
  dashboard: '系统首页',
  rent: '出租登记',
  returns: '归还登记',
  payments: '租金收费',
  statistics: '统计查询'
};

const crudConfig = computed(() => crudConfigs[activePage.value]);
const pageTitle = computed(() => crudConfig.value?.title || pageNames[activePage.value]);
const metrics = computed(() => [
  { label: '房东数量', value: dashboard.value.landlord_count ?? 0 },
  { label: '租客数量', value: dashboard.value.tenant_count ?? 0 },
  { label: '房屋总数', value: dashboard.value.house_count ?? 0 },
  { label: '空闲房屋', value: dashboard.value.available_house_count ?? 0 },
  { label: '租赁中', value: dashboard.value.active_rent_count ?? 0 },
  { label: '收费总额', value: dashboard.value.payment_total ?? 0 }
]);

function statusType(status) {
  if (status === '空闲') return 'success';
  if (status === '已出租' || status === '租赁中') return 'warning';
  if (status === '维修中') return 'danger';
  return 'info';
}

function formatDate(value) {
  if (!value) return '';
  if (typeof value === 'string') {
    return value.includes('T') ? value.slice(0, 10) : value;
  }
  return new Date(value).toISOString().slice(0, 10);
}

function resetObject(target, value = {}) {
  Object.keys(target).forEach((key) => delete target[key]);
  Object.assign(target, value);
}

function fieldOptions(field) {
  if (field.options) {
    return field.options.map((item) => ({ label: item, value: item }));
  }
  if (field.source === 'landlords') {
    return landlords.value.map((item) => ({ label: `${item.name} - ${item.phone}`, value: item.id }));
  }
  if (field.source === 'houseTypes') {
    return houseTypes.value.map((item) => ({ label: item.type_name, value: item.id }));
  }
  if (field.source === 'districts') {
    return districts.value.map((item) => ({ label: item.district_name, value: item.id }));
  }
  return [];
}

async function changePage(page) {
  activePage.value = page;
  keyword.value = '';
  await loadCurrentPage();
}

async function loadDependencies() {
  const [landlordRows, tenantRows, typeRows, districtRows] = await Promise.all([
    getList('/landlords'),
    getList('/tenants'),
    getList('/house-types'),
    getList('/districts')
  ]);
  landlords.value = landlordRows;
  tenants.value = tenantRows;
  houseTypes.value = typeRows;
  districts.value = districtRows;
}

async function loadDashboard() {
  dashboard.value = await getList('/statistics/dashboard');
}

async function loadCurrentPage() {
  loading.value = true;
  try {
    if (activePage.value === 'dashboard') await loadDashboard();
    else if (crudConfig.value) tableData.value = await getList(crudConfig.value.url, { keyword: keyword.value });
    else if (activePage.value === 'rent') await loadRentRecords();
    else if (activePage.value === 'returns') await loadReturnRecords();
    else if (activePage.value === 'payments') await loadPayments();
    else if (activePage.value === 'statistics') await loadStatistics();
  } catch (error) {
    ElMessage.error(error.response?.data?.message || '加载失败');
  } finally {
    loading.value = false;
  }
}

function openCrudDialog(row) {
  resetObject(crudForm, row ? { ...row } : { status: '空闲', rent_mode: '整租', property_type: '普通住宅' });
  crudDialogVisible.value = true;
}

async function saveCrud() {
  try {
    if (crudForm.id) await updateItem(crudConfig.value.url, crudForm.id, crudForm);
    else await createItem(crudConfig.value.url, crudForm);
    ElMessage.success('保存成功');
    crudDialogVisible.value = false;
    await loadDependencies();
    await loadCurrentPage();
  } catch (error) {
    ElMessage.error(error.response?.data?.message || '保存失败');
  }
}

async function removeCrud(row) {
  try {
    await ElMessageBox.confirm('确认删除这条数据吗？如果已被业务记录引用，数据库外键会阻止删除。', '删除确认', {
      type: 'warning',
      confirmButtonText: '确定',
      cancelButtonText: '取消'
    });
    await deleteItem(crudConfig.value.url, row.id);
    ElMessage.success('删除成功');
    await loadCurrentPage();
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.response?.data?.message || '删除失败');
    }
  }
}

async function loadRentRecords() {
  rentRecords.value = await getList('/rent-records', { keyword: keyword.value, status: rentStatus.value });
}

async function openRentDialog() {
  await loadDependencies();
  availableHouses.value = await getList('/houses/available/list');
  resetObject(rentForm, {
    start_date: today,
    end_date: '',
    monthly_rent: null,
    deposit: null,
    remark: ''
  });
  rentDialogVisible.value = true;
}

function fillRentByHouse(houseId) {
  const house = availableHouses.value.find((item) => item.id === houseId);
  if (house) {
    rentForm.monthly_rent = Number(house.monthly_rent);
    rentForm.deposit = Number(house.monthly_rent);
  }
}

async function saveRent() {
  try {
    await createItem('/rent-records', rentForm);
    ElMessage.success('出租登记成功，触发器已自动修改房屋状态');
    rentDialogVisible.value = false;
    await loadRentRecords();
    await loadDashboard();
  } catch (error) {
    ElMessage.error(error.response?.data?.message || '出租登记失败');
  }
}

async function openReturnDialog() {
  activeRentRecords.value = await getList('/rent-records/active/list');
  resetObject(returnForm, {
    return_date: today,
    water_fee: null,
    electricity_fee: null,
    damage_fee: null,
    remark: ''
  });
  returnDialogVisible.value = true;
}

async function loadReturnRecords() {
  returnRecords.value = await getList('/return-records', { keyword: keyword.value });
}

async function saveReturn() {
  try {
    await createItem('/return-records', {
      ...returnForm,
      water_fee: returnForm.water_fee ?? 0,
      electricity_fee: returnForm.electricity_fee ?? 0,
      damage_fee: returnForm.damage_fee ?? 0
    });
    ElMessage.success('归还成功，触发器已自动释放房屋');
    returnDialogVisible.value = false;
    await loadCurrentPage();
  } catch (error) {
    ElMessage.error(error.response?.data?.message || '归还失败');
  }
}

async function loadPayments() {
  payments.value = await getList('/payments', { keyword: keyword.value });
  rentRecords.value = await getList('/rent-records');
}

async function openPaymentDialog() {
  rentRecords.value = await getList('/rent-records');
  resetObject(paymentForm, {
    pay_month: today.slice(0, 7),
    amount: null,
    pay_date: today,
    pay_method: '微信',
    remark: ''
  });
  paymentDialogVisible.value = true;
}

async function savePayment() {
  try {
    await createItem('/payments', paymentForm);
    ElMessage.success('收费记录保存成功');
    paymentDialogVisible.value = false;
    await loadPayments();
    await loadDashboard();
  } catch (error) {
    ElMessage.error(error.response?.data?.message || '收费失败');
  }
}

async function loadStatistics() {
  const [stats, viewRows] = await Promise.all([
    getList('/statistics/house-type-rent-count'),
    getList('/statistics/house-status-view')
  ]);
  typeStats.value = stats;
  houseStatusView.value = viewRows;
}

function barPercent(item) {
  const total = Number(item.total_count);
  if (!total) return 0;
  return (Number(item.rented_count) / total) * 100;
}

onMounted(async () => {
  await loadDependencies();
  await loadCurrentPage();
});
</script>
