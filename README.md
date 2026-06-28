# 二手房中介管理系统

数据库课程设计项目，使用 Vue 3 + Element Plus + Node.js/Express + MySQL 实现。

## 功能

- 房屋户型管理
- 房东信息管理
- 租客信息管理
- 房屋信息管理
- 房屋出租登记
- 房屋归还登记
- 租金收费管理
- 各户型出租数量统计
- MySQL 视图、触发器、存储过程、外键约束

## 目录

```text
client/     Vue 3 前端
server/     Express 后端
database/   MySQL 建库脚本
docs/       课程设计报告
```

## 启动步骤

1. 创建数据库并导入脚本：

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

2. 配置后端环境变量：

```bash
cp server/.env.example server/.env
```

根据自己的 MySQL 用户名和密码修改 `server/.env`。

3. 安装依赖并启动：

```bash
npm install
npm run dev
```

前端默认地址：`http://localhost:5173`

后端默认地址：`http://localhost:3000`

