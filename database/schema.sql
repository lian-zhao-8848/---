DROP DATABASE IF EXISTS house_agency;
CREATE DATABASE house_agency DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE house_agency;

CREATE TABLE house_type (
  id INT PRIMARY KEY AUTO_INCREMENT,
  type_name VARCHAR(40) NOT NULL UNIQUE COMMENT '户型名称',
  room_count INT NOT NULL CHECK (room_count > 0),
  hall_count INT NOT NULL DEFAULT 0 CHECK (hall_count >= 0),
  toilet_count INT NOT NULL DEFAULT 1 CHECK (toilet_count > 0),
  description VARCHAR(255),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) COMMENT='房屋户型表';

CREATE TABLE district (
  id INT PRIMARY KEY AUTO_INCREMENT,
  district_name VARCHAR(40) NOT NULL UNIQUE COMMENT '行政区或功能区名称',
  description VARCHAR(255),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) COMMENT='西安区域表';

CREATE TABLE landlord (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL,
  phone VARCHAR(20) NOT NULL UNIQUE,
  id_card VARCHAR(30) NOT NULL UNIQUE,
  address VARCHAR(120),
  remark VARCHAR(255),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) COMMENT='房东信息表';

CREATE TABLE tenant (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL,
  phone VARCHAR(20) NOT NULL UNIQUE,
  id_card VARCHAR(30) NOT NULL UNIQUE,
  work_unit VARCHAR(120),
  emergency_contact VARCHAR(50),
  emergency_phone VARCHAR(20),
  remark VARCHAR(255),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) COMMENT='租客信息表';

CREATE TABLE house (
  id INT PRIMARY KEY AUTO_INCREMENT,
  house_no VARCHAR(30) NOT NULL UNIQUE COMMENT '房号',
  landlord_id INT NOT NULL,
  type_id INT NOT NULL,
  district_id INT NOT NULL,
  community_name VARCHAR(80) NOT NULL COMMENT '小区名称',
  address VARCHAR(160) NOT NULL,
  area DECIMAL(8,2) NOT NULL CHECK (area > 0),
  monthly_rent DECIMAL(10,2) NOT NULL CHECK (monthly_rent >= 0),
  status ENUM('空闲','已出租','维修中') NOT NULL DEFAULT '空闲',
  rent_mode ENUM('整租','合租') NOT NULL DEFAULT '整租',
  orientation VARCHAR(20),
  floor_info VARCHAR(40),
  subway_info VARCHAR(100),
  property_type VARCHAR(40) DEFAULT '普通住宅',
  decoration VARCHAR(40),
  remark VARCHAR(255),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_house_landlord FOREIGN KEY (landlord_id) REFERENCES landlord(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_house_type FOREIGN KEY (type_id) REFERENCES house_type(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_house_district FOREIGN KEY (district_id) REFERENCES district(id) ON UPDATE CASCADE ON DELETE RESTRICT
) COMMENT='房屋信息表';

CREATE TABLE rent_record (
  id INT PRIMARY KEY AUTO_INCREMENT,
  house_id INT NOT NULL,
  tenant_id INT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  monthly_rent DECIMAL(10,2) NOT NULL CHECK (monthly_rent >= 0),
  deposit DECIMAL(10,2) NOT NULL DEFAULT 0 CHECK (deposit >= 0),
  status ENUM('租赁中','已归还') NOT NULL DEFAULT '租赁中',
  remark VARCHAR(255),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_rent_house FOREIGN KEY (house_id) REFERENCES house(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_rent_tenant FOREIGN KEY (tenant_id) REFERENCES tenant(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT ck_rent_date CHECK (end_date > start_date)
) COMMENT='出租登记表';

CREATE TABLE return_record (
  id INT PRIMARY KEY AUTO_INCREMENT,
  rent_record_id INT NOT NULL UNIQUE,
  return_date DATE NOT NULL,
  water_fee DECIMAL(10,2) NOT NULL DEFAULT 0 CHECK (water_fee >= 0),
  electricity_fee DECIMAL(10,2) NOT NULL DEFAULT 0 CHECK (electricity_fee >= 0),
  damage_fee DECIMAL(10,2) NOT NULL DEFAULT 0 CHECK (damage_fee >= 0),
  remark VARCHAR(255),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_return_rent FOREIGN KEY (rent_record_id) REFERENCES rent_record(id) ON UPDATE CASCADE ON DELETE RESTRICT
) COMMENT='归还登记表';

CREATE TABLE payment (
  id INT PRIMARY KEY AUTO_INCREMENT,
  rent_record_id INT NOT NULL,
  pay_month CHAR(7) NOT NULL COMMENT '收费月份，例如 2026-06',
  amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
  pay_date DATE NOT NULL,
  pay_method ENUM('现金','微信','支付宝','银行卡') NOT NULL DEFAULT '微信',
  remark VARCHAR(255),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_payment_rent FOREIGN KEY (rent_record_id) REFERENCES rent_record(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT uk_payment_month UNIQUE (rent_record_id, pay_month)
) COMMENT='租金收费表';

CREATE TABLE user_account (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(40) NOT NULL UNIQUE,
  password VARCHAR(100) NOT NULL,
  real_name VARCHAR(50) NOT NULL,
  role ENUM('管理员','中介工作人员') NOT NULL DEFAULT '中介工作人员',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) COMMENT='系统用户表';

DELIMITER $$

CREATE TRIGGER trg_rent_after_insert
AFTER INSERT ON rent_record
FOR EACH ROW
BEGIN
  UPDATE house SET status = '已出租' WHERE id = NEW.house_id;
END$$

CREATE TRIGGER trg_return_after_insert
AFTER INSERT ON return_record
FOR EACH ROW
BEGIN
  UPDATE rent_record SET status = '已归还' WHERE id = NEW.rent_record_id;
  UPDATE house
  SET status = '空闲'
  WHERE id = (SELECT house_id FROM rent_record WHERE id = NEW.rent_record_id);
END$$

CREATE PROCEDURE sp_count_rented_by_type()
BEGIN
  SELECT
    ht.id AS type_id,
    ht.type_name,
    COUNT(h.id) AS total_count,
    SUM(CASE WHEN rr.id IS NOT NULL THEN 1 ELSE 0 END) AS rented_count,
    ROUND(
      CASE
        WHEN COUNT(h.id) = 0 THEN 0
        ELSE SUM(CASE WHEN rr.id IS NOT NULL THEN 1 ELSE 0 END) / COUNT(h.id) * 100
      END,
      2
    ) AS rent_rate
  FROM house_type ht
  LEFT JOIN house h ON h.type_id = ht.id
  LEFT JOIN rent_record rr ON rr.house_id = h.id AND rr.status = '租赁中'
  GROUP BY ht.id, ht.type_name
  ORDER BY ht.id;
END$$

DELIMITER ;

CREATE VIEW v_house_status AS
SELECT
  h.id,
  h.house_no,
  d.district_name,
  h.community_name,
  h.address,
  h.area,
  h.monthly_rent,
  h.status,
  h.rent_mode,
  h.orientation,
  h.floor_info,
  h.subway_info,
  l.name AS landlord_name,
  l.phone AS landlord_phone,
  ht.type_name
FROM house h
JOIN landlord l ON h.landlord_id = l.id
JOIN house_type ht ON h.type_id = ht.id
JOIN district d ON h.district_id = d.id;
