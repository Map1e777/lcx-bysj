CREATE DATABASE IF NOT EXISTS cq_smart_tourism DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cq_smart_tourism;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS sys_user;
CREATE TABLE sys_user (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(64) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(32) NOT NULL DEFAULT 'admin',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DROP TABLE IF EXISTS opinion_rectification;
DROP TABLE IF EXISTS opinion_report;
DROP TABLE IF EXISTS opinion_comments;
DROP TABLE IF EXISTS opinion_wordcloud;
DROP TABLE IF EXISTS opinion_category;
DROP TABLE IF EXISTS opinion_trend;
DROP TABLE IF EXISTS opinion_summary;
DROP TABLE IF EXISTS industry_service;
DROP TABLE IF EXISTS industry_status;
DROP TABLE IF EXISTS industry_map;
DROP TABLE IF EXISTS industry_summary;
DROP TABLE IF EXISTS flow_route;
DROP TABLE IF EXISTS flow_hotel;
DROP TABLE IF EXISTS flow_portrait_stay;
DROP TABLE IF EXISTS flow_portrait_preference;
DROP TABLE IF EXISTS flow_portrait_age;
DROP TABLE IF EXISTS flow_profile;
DROP TABLE IF EXISTS flow_heatmap;
DROP TABLE IF EXISTS flow_trend;
DROP TABLE IF EXISTS flow_summary;
DROP TABLE IF EXISTS warning_replay_summary;
DROP TABLE IF EXISTS warning_replay_metrics;
DROP TABLE IF EXISTS warning_handle_logs;
DROP TABLE IF EXISTS warnings;
DROP TABLE IF EXISTS config_dictionary;
DROP TABLE IF EXISTS config_thresholds;
DROP TABLE IF EXISTS dashboard_map;
DROP TABLE IF EXISTS dashboard_overview;
DROP TABLE IF EXISTS regions;

CREATE TABLE regions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL UNIQUE,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE dashboard_overview (
  id INT PRIMARY KEY AUTO_INCREMENT,
  label VARCHAR(50) NOT NULL,
  value VARCHAR(50) NOT NULL,
  trend VARCHAR(50) NOT NULL,
  tip VARCHAR(255) NOT NULL,
  type VARCHAR(20) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE dashboard_map (
  id INT PRIMARY KEY AUTO_INCREMENT,
  region_name VARCHAR(50) NOT NULL,
  heat INT NOT NULL,
  resources INT NOT NULL,
  tourists DECIMAL(8,1) NOT NULL,
  warnings INT NOT NULL DEFAULT 0
);

CREATE TABLE warnings (
  id VARCHAR(20) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  region_name VARCHAR(50) NOT NULL,
  level VARCHAR(20) NOT NULL,
  type VARCHAR(50) NOT NULL,
  time VARCHAR(20) NOT NULL,
  status VARCHAR(50) NOT NULL,
  source VARCHAR(100) NOT NULL,
  target VARCHAR(100) NOT NULL,
  suggestion TEXT NOT NULL,
  impact TEXT NOT NULL
);

CREATE TABLE warning_handle_logs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  warning_id VARCHAR(20) NOT NULL,
  time VARCHAR(30) NOT NULL,
  action VARCHAR(50) NOT NULL,
  operator VARCHAR(50) NOT NULL,
  note VARCHAR(255) NOT NULL
);

CREATE TABLE warning_replay_metrics (
  id INT PRIMARY KEY AUTO_INCREMENT,
  warning_id VARCHAR(20) NOT NULL,
  phase VARCHAR(20) NOT NULL,
  metric_label VARCHAR(50) NOT NULL,
  metric_value VARCHAR(50) NOT NULL
);

CREATE TABLE warning_replay_summary (
  id INT PRIMARY KEY AUTO_INCREMENT,
  warning_id VARCHAR(20) NOT NULL,
  conclusion VARCHAR(255) NOT NULL
);

CREATE TABLE config_thresholds (
  id INT PRIMARY KEY AUTO_INCREMENT,
  threshold_key VARCHAR(50) NOT NULL UNIQUE,
  label VARCHAR(50) NOT NULL,
  value INT NOT NULL,
  unit VARCHAR(20) NOT NULL,
  description VARCHAR(255) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE config_dictionary (
  id INT PRIMARY KEY AUTO_INCREMENT,
  dict_type VARCHAR(50) NOT NULL,
  dict_value VARCHAR(100) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE flow_summary (
  id INT PRIMARY KEY AUTO_INCREMENT,
  label VARCHAR(50) NOT NULL,
  value VARCHAR(50) NOT NULL,
  trend VARCHAR(50) NOT NULL,
  tip VARCHAR(255) NOT NULL,
  type VARCHAR(20) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE flow_trend (
  id INT PRIMARY KEY AUTO_INCREMENT,
  region_name VARCHAR(50) NOT NULL,
  time_slot VARCHAR(20) NOT NULL,
  value INT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE flow_heatmap (
  id INT PRIMARY KEY AUTO_INCREMENT,
  scenic_name VARCHAR(100) NOT NULL,
  region_name VARCHAR(50) NOT NULL,
  heat INT NOT NULL
);

CREATE TABLE flow_profile (
  id INT PRIMARY KEY AUTO_INCREMENT,
  source_name VARCHAR(50) NOT NULL,
  value INT NOT NULL
);

CREATE TABLE flow_portrait_age (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL,
  value INT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE flow_portrait_preference (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL,
  value INT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE flow_portrait_stay (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL,
  value INT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE flow_hotel (
  id INT PRIMARY KEY AUTO_INCREMENT,
  area_name VARCHAR(100) NOT NULL,
  county_name VARCHAR(50) NOT NULL,
  region_name VARCHAR(50) NOT NULL,
  occupancy VARCHAR(20) NOT NULL,
  capacity VARCHAR(20) NOT NULL
);

CREATE TABLE flow_route (
  id INT PRIMARY KEY AUTO_INCREMENT,
  route_name VARCHAR(100) NOT NULL,
  region_name VARCHAR(50) NOT NULL,
  path VARCHAR(255) NOT NULL,
  score VARCHAR(50) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE industry_summary (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL,
  value INT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE industry_map (
  id INT PRIMARY KEY AUTO_INCREMENT,
  region_name VARCHAR(50) NOT NULL,
  resources INT NOT NULL,
  open_rate INT NOT NULL,
  service_rate INT NOT NULL
);

CREATE TABLE industry_status (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  region_name VARCHAR(50) NOT NULL,
  category VARCHAR(50) NOT NULL,
  status VARCHAR(50) NOT NULL,
  reserve_rate VARCHAR(20) NOT NULL
);

CREATE TABLE industry_service (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL,
  score INT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE opinion_summary (
  id INT PRIMARY KEY AUTO_INCREMENT,
  total INT NOT NULL,
  positive INT NOT NULL,
  neutral INT NOT NULL,
  negative INT NOT NULL,
  complaints INT NOT NULL
);

CREATE TABLE opinion_trend (
  id INT PRIMARY KEY AUTO_INCREMENT,
  time_label VARCHAR(20) NOT NULL,
  positive INT NOT NULL,
  negative INT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE opinion_category (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL,
  value INT NOT NULL
);

CREATE TABLE opinion_wordcloud (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL,
  value INT NOT NULL
);

CREATE TABLE opinion_comments (
  id VARCHAR(20) PRIMARY KEY,
  region_name VARCHAR(50) NOT NULL,
  scenic VARCHAR(100) NOT NULL,
  score INT NOT NULL,
  sentiment VARCHAR(20) NOT NULL,
  time DATETIME NOT NULL,
  content TEXT NOT NULL
);

CREATE TABLE opinion_report (
  id INT PRIMARY KEY AUTO_INCREMENT,
  highlight VARCHAR(255) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE opinion_rectification (
  id INT PRIMARY KEY AUTO_INCREMENT,
  target VARCHAR(100) NOT NULL,
  region_name VARCHAR(50) NOT NULL,
  issue VARCHAR(100) NOT NULL,
  status VARCHAR(50) NOT NULL,
  owner VARCHAR(100) NOT NULL,
  due_date DATE NOT NULL
);

INSERT INTO regions (name, sort_order) VALUES
('渝中区', 1),
('南岸区', 2),
('沙坪坝区', 3),
('九龙坡区', 4),
('江北区', 5),
('武隆区', 6);

INSERT INTO dashboard_overview (label, value, trend, tip, type, sort_order) VALUES
('今日游客总量', '128.6万', '+12.8%', '较上周同期明显增长', 'success', 1),
('热门景区接待量', '46.2万', '+9.4%', '洪崖洞、磁器口热度较高', 'success', 2),
('住宿入住率', '81%', '+6.1%', '解放碑、南滨路承载趋紧', 'warning', 3),
('负面舆情预警', '8起', '需处置', '价格与排队问题较集中', 'danger', 4);

INSERT INTO dashboard_map (region_name, heat, resources, tourists, warnings) VALUES
('渝中区', 98, 86, 28.4, 3),
('南岸区', 84, 73, 18.1, 1),
('沙坪坝区', 79, 69, 15.2, 2),
('九龙坡区', 72, 65, 12.7, 0),
('江北区', 91, 71, 22.5, 1),
('武隆区', 88, 58, 17.6, 1);

INSERT INTO warnings (id, title, region_name, level, type, time, status, source, target, suggestion, impact) VALUES
('W001', '洪崖洞客流逼近峰值阈值', '渝中区', 'high', '客流预警', '10:30', '处理中', '景区客流监测', '洪崖洞景区', '建议分时导流，联动周边停车和步行路线进行客流削峰。', '可能导致排队时长上升、游客体验下降。'),
('W002', '南滨路商圈住宿承载趋紧', '南岸区', 'medium', '住宿预警', '11:10', '待处置', '住宿经营数据', '南滨路商圈', '建议引导游客向弹子石和茶园片区分流，提升房态调度效率。', '热门区域溢出风险上升。'),
('W003', '磁器口排队投诉上升', '沙坪坝区', 'high', '舆情预警', '11:35', '处理中', '网络评论与投诉数据', '磁器口古镇', '建议优化热门摊位导流，加强秩序维护与现场引导。', '差评增速明显，易引发二次传播。'),
('W004', '武隆景区预约接近饱和', '武隆区', 'medium', '预约预警', '12:05', '待处置', '预约系统监测', '武隆天生三桥', '建议及时发布余量提示，并联动仙女山进行线路分流。', '高峰时段接待压力增大。'),
('W005', '两江夜游好评率回升', '江北区', 'low', '口碑回升', '12:20', '已完成', '评论情感分析', '两江夜游', '保持现有服务节奏，继续跟踪夜间高峰口碑变化。', '口碑修复效果明显。'),
('W006', '解放碑商圈停车资源偏紧', '渝中区', 'medium', '服务预警', '13:10', '处理中', '公共服务监测', '解放碑商圈', '建议强化停车引导屏和外围接驳提示。', '周边道路拥堵风险增加。');

INSERT INTO flow_summary (label, value, trend, tip, type, sort_order) VALUES
('实时在渝游客', '67.8万', '+11.3%', '核心商圈活跃度提升', 'success', 1),
('景区峰值客流', '9.6万', '+7.9%', '洪崖洞处于高峰时段', 'warning', 2),
('外地游客占比', '58%', '+3.1%', '川湘鄂游客增长明显', 'success', 3),
('平均入住率', '81%', '高位运行', '部分热门区域建议分流', 'warning', 4);

INSERT INTO flow_trend (region_name, time_slot, value, sort_order) VALUES
('all', '08:00', 18, 1), ('all', '10:00', 36, 2), ('all', '12:00', 54, 3), ('all', '14:00', 71, 4),
('all', '16:00', 88, 5), ('all', '18:00', 95, 6), ('all', '20:00', 83, 7), ('all', '22:00', 58, 8),
('渝中区', '08:00', 6, 1), ('渝中区', '10:00', 12, 2), ('渝中区', '12:00', 18, 3), ('渝中区', '14:00', 23, 4),
('渝中区', '16:00', 28, 5), ('渝中区', '18:00', 31, 6), ('渝中区', '20:00', 26, 7), ('渝中区', '22:00', 17, 8),
('南岸区', '08:00', 3, 1), ('南岸区', '10:00', 7, 2), ('南岸区', '12:00', 11, 3), ('南岸区', '14:00', 16, 4),
('南岸区', '16:00', 21, 5), ('南岸区', '18:00', 24, 6), ('南岸区', '20:00', 22, 7), ('南岸区', '22:00', 13, 8),
('沙坪坝区', '08:00', 2, 1), ('沙坪坝区', '10:00', 5, 2), ('沙坪坝区', '12:00', 8, 3), ('沙坪坝区', '14:00', 12, 4),
('沙坪坝区', '16:00', 15, 5), ('沙坪坝区', '18:00', 16, 6), ('沙坪坝区', '20:00', 14, 7), ('沙坪坝区', '22:00', 10, 8),
('九龙坡区', '08:00', 2, 1), ('九龙坡区', '10:00', 4, 2), ('九龙坡区', '12:00', 6, 3), ('九龙坡区', '14:00', 9, 4),
('九龙坡区', '16:00', 12, 5), ('九龙坡区', '18:00', 14, 6), ('九龙坡区', '20:00', 11, 7), ('九龙坡区', '22:00', 8, 8),
('江北区', '08:00', 3, 1), ('江北区', '10:00', 6, 2), ('江北区', '12:00', 10, 3), ('江北区', '14:00', 14, 4),
('江北区', '16:00', 18, 5), ('江北区', '18:00', 21, 6), ('江北区', '20:00', 18, 7), ('江北区', '22:00', 12, 8),
('武隆区', '08:00', 2, 1), ('武隆区', '10:00', 4, 2), ('武隆区', '12:00', 7, 3), ('武隆区', '14:00', 11, 4),
('武隆区', '16:00', 14, 5), ('武隆区', '18:00', 15, 6), ('武隆区', '20:00', 12, 7), ('武隆区', '22:00', 8, 8);

INSERT INTO flow_heatmap (scenic_name, region_name, heat) VALUES
('洪崖洞', '渝中区', 98),
('磁器口', '沙坪坝区', 91),
('解放碑', '渝中区', 88),
('武隆天生三桥', '武隆区', 84),
('长江索道', '渝中区', 79),
('南山一棵树', '南岸区', 74);

INSERT INTO flow_profile (source_name, value) VALUES
('四川', 28), ('湖北', 16), ('湖南', 14), ('陕西', 11), ('贵州', 9), ('江苏', 7);

INSERT INTO flow_portrait_age (name, value, sort_order) VALUES
('18-24岁', 19, 1),
('25-34岁', 34, 2),
('35-44岁', 23, 3),
('45-59岁', 16, 4),
('60岁以上', 8, 5);

INSERT INTO flow_portrait_preference (name, value, sort_order) VALUES
('山城夜景', 32, 1),
('美食打卡', 24, 2),
('红色文化', 15, 3),
('都市潮玩', 17, 4),
('自然度假', 12, 5);

INSERT INTO flow_portrait_stay (name, value, sort_order) VALUES
('1天内', 28, 1),
('2-3天', 46, 2),
('4-5天', 18, 3),
('5天以上', 8, 4);

INSERT INTO flow_hotel (area_name, county_name, region_name, occupancy, capacity) VALUES
('解放碑', '渝中区', '渝中区', '92%', '12600'),
('南滨路', '南岸区', '南岸区', '88%', '9300'),
('观音桥', '江北区', '江北区', '84%', '10100'),
('磁器口周边', '沙坪坝区', '沙坪坝区', '79%', '5400'),
('仙女山度假区', '武隆区', '武隆区', '82%', '4600');

INSERT INTO flow_route (route_name, region_name, path, score, sort_order) VALUES
('山城夜景经典线', '渝中区', '解放碑 → 洪崖洞 → 千厮门大桥 → 南滨路', '热度 9.7', 1),
('巴渝文化体验线', '沙坪坝区', '磁器口 → 红岩景区 → 三峡博物馆', '热度 9.2', 2),
('自然度假休闲线', '武隆区', '武隆天生三桥 → 仙女山 → 芙蓉洞', '热度 8.9', 3),
('两江都市潮玩线', '江北区', '观音桥 → 北仓文创街区 → 两江夜游', '热度 8.5', 4);

INSERT INTO industry_summary (name, value, sort_order) VALUES
('景区', 122, 1), ('住宿', 356, 2), ('餐饮', 520, 3), ('博物馆', 48, 4), ('旅行社', 113, 5), ('公共服务', 267, 6);

INSERT INTO industry_map (region_name, resources, open_rate, service_rate) VALUES
('渝中区', 168, 95, 89),
('南岸区', 132, 92, 84),
('江北区', 141, 93, 87),
('沙坪坝区', 124, 89, 82),
('九龙坡区', 110, 88, 80),
('武隆区', 98, 96, 86);

INSERT INTO industry_status (name, region_name, category, status, reserve_rate) VALUES
('洪崖洞景区', '渝中区', '景区', '高负载运行', '91%'),
('武隆游客中心', '武隆区', '公共服务', '开放正常', '74%'),
('解放碑商圈停车场', '渝中区', '公共服务', '趋于饱和', '86%'),
('磁器口旅游厕所集群', '沙坪坝区', '公共服务', '服务稳定', '65%'),
('南滨路酒店群', '南岸区', '住宿', '承载偏紧', '88%');

INSERT INTO industry_service (name, score, sort_order) VALUES
('停车保障', 78, 1),
('游客中心', 85, 2),
('旅游厕所', 82, 3),
('餐饮供给', 88, 4),
('应急引导', 74, 5);

INSERT INTO opinion_summary (total, positive, neutral, negative, complaints) VALUES
(5628, 76, 16, 8, 214);

INSERT INTO opinion_trend (time_label, positive, negative, sort_order) VALUES
('周一', 62, 6, 1),
('周二', 66, 7, 2),
('周三', 70, 6, 3),
('周四', 72, 9, 4),
('周五', 75, 10, 5),
('周六', 78, 12, 6),
('周日', 81, 8, 7);

INSERT INTO opinion_category (name, value) VALUES
('排队拥堵', 93),
('价格争议', 75),
('卫生环境', 63),
('服务态度', 58),
('导览体验', 41);

INSERT INTO opinion_wordcloud (name, value) VALUES
('夜景', 88),
('排队', 76),
('火锅', 72),
('热情', 68),
('价格', 60),
('卫生', 44),
('停车', 32),
('导览', 28);

INSERT INTO opinion_comments (id, region_name, scenic, score, sentiment, time, content) VALUES
('C001', '渝中区', '洪崖洞', 4, 'positive', '2026-04-30 10:21:00', '夜景很震撼，整体氛围很棒，就是人稍微有点多。'),
('C002', '沙坪坝区', '磁器口', 2, 'negative', '2026-04-30 11:05:00', '中午排队太久，热门小吃点位缺少清晰导流。'),
('C003', '武隆区', '天生三桥', 5, 'positive', '2026-04-30 11:18:00', '景色非常震撼，接驳效率比预期高。'),
('C004', '南岸区', '南山一棵树', 3, 'neutral', '2026-04-30 11:48:00', '视野不错，但周边停车指引可以更清楚。'),
('C005', '渝中区', '解放碑', 2, 'negative', '2026-04-30 12:06:00', '商圈周边停车比较紧张，步行导向也有点绕。'),
('C006', '江北区', '两江夜游', 5, 'positive', '2026-04-30 12:20:00', '夜游体验不错，讲解和登船秩序明显改善。');

INSERT INTO opinion_report (highlight, sort_order) VALUES
('磁器口在午间时段排队相关差评明显上升，建议加强导流和秩序维护。', 1),
('渝中区夜景类景点整体好评率维持高位，但价格敏感型投诉略有增加。', 2),
('武隆景区游客对自然景观评价较高，周边配套交通便利性仍有优化空间。', 3);

INSERT INTO opinion_rectification (target, region_name, issue, status, owner, due_date) VALUES
('磁器口古镇', '沙坪坝区', '排队拥堵', '处理中', '沙坪坝区文旅部门', '2026-05-02'),
('洪崖洞周边商户', '渝中区', '价格争议', '待复核', '渝中区市场监管', '2026-05-03'),
('武隆景区接驳点', '武隆区', '交通引导', '已完成', '武隆区文旅部门', '2026-04-30');

INSERT INTO warning_handle_logs (warning_id, time, action, operator, note) VALUES
('W001', '2026-04-30 10:35', '生成预警', '系统', '洪崖洞瞬时客流超过阈值 95%。'),
('W001', '2026-04-30 10:50', '分流调度', '渝中区文旅值班', '启动千厮门步行分流与停车引导。'),
('W003', '2026-04-30 11:35', '生成预警', '系统', '负面评论和排队投诉同步抬升。'),
('W003', '2026-04-30 11:55', '现场整治', '沙坪坝区文旅部门', '增加热门摊位引导员与单向排队护栏。'),
('W005', '2026-04-30 12:20', '生成预警', '系统', '口碑回升达到解除预警条件。');

INSERT INTO warning_replay_metrics (warning_id, phase, metric_label, metric_value) VALUES
('W001', 'before', '排队时长', '47分钟'),
('W001', 'before', '拥挤指数', '95'),
('W001', 'before', '游客满意度', '78%'),
('W001', 'after', '排队时长', '28分钟'),
('W001', 'after', '拥挤指数', '82'),
('W001', 'after', '游客满意度', '86%'),
('W003', 'before', '差评占比', '14%'),
('W003', 'before', '排队投诉', '39条'),
('W003', 'before', '敏感词命中', '52次'),
('W003', 'after', '差评占比', '8%'),
('W003', 'after', '排队投诉', '18条'),
('W003', 'after', '敏感词命中', '27次');

INSERT INTO warning_replay_summary (warning_id, conclusion) VALUES
('W001', '分时导流后高峰排队时长下降明显，建议节假日固定启用外圈分流路线。'),
('W003', '导流和秩序维护措施生效，负面舆情已回落到可控区间。');

INSERT INTO config_thresholds (threshold_key, label, value, unit, description, sort_order) VALUES
('flow_peak', '客流峰值阈值', 95, '%', '用于判断热门景区客流红色预警。', 1),
('booking_saturation', '预约饱和阈值', 90, '%', '用于判断预约承载压力。', 2),
('negative_ratio', '负评占比阈值', 12, '%', '用于判断舆情预警触发条件。', 3),
('service_complaints', '服务投诉阈值', 30, '条', '用于判断单主题投诉聚集风险。', 4);

INSERT INTO config_dictionary (dict_type, dict_value, sort_order) VALUES
('regions', '渝中区', 1),
('regions', '南岸区', 2),
('regions', '沙坪坝区', 3),
('regions', '九龙坡区', 4),
('regions', '江北区', 5),
('regions', '武隆区', 6),
('resourceTypes', '景区', 1),
('resourceTypes', '住宿', 2),
('resourceTypes', '餐饮', 3),
('resourceTypes', '博物馆', 4),
('resourceTypes', '旅行社', 5),
('resourceTypes', '公共服务', 6),
('issueTags', '排队拥堵', 1),
('issueTags', '价格争议', 2),
('issueTags', '卫生环境', 3),
('issueTags', '服务态度', 4),
('issueTags', '导览体验', 5),
('issueTags', '交通引导', 6);

SET FOREIGN_KEY_CHECKS = 1;
