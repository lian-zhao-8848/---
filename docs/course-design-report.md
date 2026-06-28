# 数据库课程设计报告：二手房中介管理系统

## 1. 设计题目

二手房中介管理系统。

## 2. 任务要求

本系统需要完成房屋户型、房东信息、租房客户信息、房屋出租归还登记和租金收费管理。数据库部分需要建立规范化程度较高的关系模型，设置主键、外键、非空、唯一和状态约束，并创建视图、触发器和存储过程。

## 3. 需求分析

二手房中介在日常业务中需要登记房东提供的房源，维护租客资料，在房屋出租时生成出租记录，在租客退房时登记归还信息，同时记录租金收费情况。系统面向管理员或中介工作人员，主要功能如下：

- 房屋户型管理：维护一室一厅、两室一厅、三室两厅等户型资料。
- 房东管理：维护房东姓名、电话、身份证号、地址和备注。
- 租客管理：维护租客姓名、电话、身份证号、工作单位和紧急联系人。
- 房屋管理：维护房号、房东、户型、地址、面积、租金和状态。
- 出租登记：选择空闲房屋和租客，填写租期、月租金、押金。
- 归还登记：选择租赁中的记录，填写归还日期、水电费和赔偿费。
- 租金收费：记录每月租金收取情况。
- 统计查询：统计各户型正在出租的房屋数量，查询房屋状态视图。

## 4. 系统总体方案

系统采用前后端分离结构：

- 前端：Vue 3 + Element Plus，实现管理后台页面。
- 后端：Node.js + Express，提供 REST API。
- 数据库：MySQL，保存系统业务数据并实现约束、视图、触发器和存储过程。

业务流程：

1. 管理员维护房东、租客、户型和房屋基础数据。
2. 出租房屋时，只能选择状态为“空闲”的房屋。
3. 新增出租记录后，数据库触发器自动将房屋状态改为“已出租”。
4. 办理归还登记后，数据库触发器自动将出租记录改为“已归还”，并将房屋状态改为“空闲”。
5. 收费模块记录指定租赁记录的月租金收取情况。

## 5. 概念结构设计

主要实体包括：房东、租客、房屋、房屋户型、出租记录、归还记录、收费记录。

实体关系：

- 一个房东可以拥有多套房屋。
- 一个户型可以对应多套房屋。
- 一个租客可以产生多条出租记录。
- 一套房屋可以产生多条历史出租记录，但同一时间只能有一条租赁中的记录。
- 一条出租记录可以对应多条收费记录。
- 一条出租记录最多对应一条归还记录。

```mermaid
erDiagram
  landlord ||--o{ house : owns
  house_type ||--o{ house : classifies
  tenant ||--o{ rent_record : rents
  house ||--o{ rent_record : is_rented
  rent_record ||--o{ payment : has
  rent_record ||--o| return_record : returns
```

## 6. 逻辑结构设计

主要关系模式：

- 房屋户型表 `house_type(id, type_name, room_count, hall_count, toilet_count, description)`
- 房东表 `landlord(id, name, phone, id_card, address, remark)`
- 租客表 `tenant(id, name, phone, id_card, work_unit, emergency_contact, emergency_phone, remark)`
- 房屋表 `house(id, house_no, landlord_id, type_id, address, area, monthly_rent, status, decoration, remark)`
- 出租登记表 `rent_record(id, house_id, tenant_id, start_date, end_date, monthly_rent, deposit, status, remark)`
- 归还登记表 `return_record(id, rent_record_id, return_date, water_fee, electricity_fee, damage_fee, remark)`
- 租金收费表 `payment(id, rent_record_id, pay_month, amount, pay_date, pay_method, remark)`
- 系统用户表 `user_account(id, username, password, real_name, role)`

完整建表语句见 `database/schema.sql`。

## 7. 数据库实现

数据库名称：`house_agency`。

完整性约束：

- 每张表设置自增主键。
- `house.landlord_id` 外键引用 `landlord.id`。
- `house.type_id` 外键引用 `house_type.id`。
- `rent_record.house_id` 外键引用 `house.id`。
- `rent_record.tenant_id` 外键引用 `tenant.id`。
- `return_record.rent_record_id` 外键引用 `rent_record.id`。
- `payment.rent_record_id` 外键引用 `rent_record.id`。
- 电话、身份证号、房号等字段设置唯一约束。
- 房屋状态使用 `ENUM('空闲','已出租','维修中')`。
- 出租记录状态使用 `ENUM('租赁中','已归还')`。

视图：

- `v_house_status`：查询当前所有房屋的房号、房东、房东电话、户型和状态。

触发器：

- `trg_rent_after_insert`：新增出租记录后，自动把对应房屋状态改为“已出租”。
- `trg_return_after_insert`：新增归还记录后，自动把出租记录状态改为“已归还”，并把对应房屋状态改为“空闲”。

存储过程：

- `sp_count_rented_by_type()`：统计各种户型当前正在出租的房屋数量。

## 8. 系统模块实现

前端模块：

- 系统首页：展示房东数量、租客数量、房屋数量、空闲房屋、租赁中记录和收费总额。
- 基础信息模块：房屋户型、房东、租客、房屋的增删改查。
- 出租登记模块：选择空闲房屋和租客，填写租期、租金、押金。
- 归还登记模块：选择租赁中的记录并登记退房费用。
- 租金收费模块：登记收费月份、金额、日期和方式。
- 统计查询模块：展示存储过程统计结果和房屋状态视图。

后端模块：

- `/api/house-types`
- `/api/landlords`
- `/api/tenants`
- `/api/houses`
- `/api/rent-records`
- `/api/return-records`
- `/api/payments`
- `/api/statistics`

## 9. 测试说明

测试数据见 `database/seed.sql`。

主要测试场景：

1. 插入房东、户型、房屋、租客数据，确认基础信息可以维护。
2. 新增出租记录，确认房屋状态自动变为“已出租”。
3. 尝试出租已出租房屋，后端应提示不可出租。
4. 新增归还记录，确认出租记录变为“已归还”，房屋状态恢复“空闲”。
5. 添加收费记录，确认同一租赁记录同一月份不能重复收费。
6. 调用存储过程统计各户型出租数量。
7. 查询视图，确认房号、房东、状态信息完整。

## 10. 心得体会

通过本次课程设计，我理解了数据库设计不仅是建立数据表，还需要根据业务关系设置合理的主键、外键和完整性约束。触发器可以在关键业务发生时自动维护数据一致性，存储过程可以封装常用统计逻辑，视图可以简化多表查询。前后端分离的实现方式也让我熟悉了 Vue 页面、Express 接口和 MySQL 数据库之间的数据流转过程。

## 11. 参考资料

- MySQL 官方文档
- Vue 官方文档
- Element Plus 官方文档
- Express 官方文档

## 12. 汇报分工

三人汇报分工、口播稿、演示顺序和答辩问题准备见 `docs/presentation-division.md`。
