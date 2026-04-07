# OBC测试报告数据库使用指南

## 数据库概览

基于46份OBC测试报告构建的结构化SQLite数据库。

### 数据统计

| 项目 | 数量 |
|------|------|
| 总报告数 | 46份 |
| 电性能测试 | 16份 |
| 环境试验 | 14份 |
| 耐久性试验 | 16份 |
| 覆盖项目 | 5个 (NCE11/13/16/21/22) |

## 数据库文件

- **主数据库**: `data/obc_database_v2.db`
- **挖掘结果**: `data/mining-results/`
- **原始数据**: `data/extracted/raw-data.json`

## 表结构

### 1. reports - 主报告表
```sql
CREATE TABLE reports (
  id INTEGER PRIMARY KEY,
  report_number TEXT,        -- 报告编号 (如 QA24XX1XU5371)
  product_model TEXT,        -- 产品型号
  project_code TEXT,         -- 项目代码 (如 NCE21)
  stage TEXT,                -- 试验阶段 (PV/DV/SOP/ECV)
  test_type TEXT,            -- 试验类型 (电性能/环境试验/耐久性)
  test_date TEXT,            -- 测试日期
  file_path TEXT,            -- 原始文件路径
  confidence INTEGER         -- 数据提取置信度
);
```

### 2. electrical_tests - 电性能测试
```sql
CREATE TABLE electrical_tests (
  report_id INTEGER,
  rated_power REAL,          -- 额定功率 (kW)
  peak_efficiency REAL,      -- 峰值效率 (%)
  weighted_efficiency REAL,  -- 加权效率 (%)
  input_voltage_min REAL,    -- 输入电压最小值
  input_voltage_max REAL,    -- 输入电压最大值
  ...
);
```

### 3. efficiency_curves - 效率曲线数据
```sql
CREATE TABLE efficiency_curves (
  report_id INTEGER,
  load_percentage REAL,      -- 负载百分比
  efficiency REAL,           -- 效率值
  voltage REAL               -- 电压值
);
```

### 4. env_tests - 环境试验
```sql
CREATE TABLE env_tests (
  report_id INTEGER,
  temp_min REAL,             -- 最低温度
  temp_max REAL,             -- 最高温度
  humidity_min REAL,         -- 最小湿度
  humidity_max REAL,         -- 最大湿度
  cycle_count INTEGER        -- 循环次数
);
```

### 5. endurance_tests - 耐久性试验
```sql
CREATE TABLE endurance_tests (
  report_id INTEGER,
  duration_hours INTEGER,    -- 测试时长 (小时)
  cycle_count INTEGER,       -- 循环次数
  sample_count INTEGER       -- 样品数量
);
```

## 常用查询示例

### 1. 查看项目分布
```sql
SELECT 
  project_code,
  COUNT(*) as total_reports,
  SUM(CASE WHEN test_type='电性能' THEN 1 ELSE 0 END) as electrical,
  SUM(CASE WHEN test_type='环境试验' THEN 1 ELSE 0 END) as environmental,
  SUM(CASE WHEN test_type='耐久性' THEN 1 ELSE 0 END) as endurance
FROM reports
GROUP BY project_code;
```

### 2. 查看电性能统计
```sql
SELECT 
  r.project_code,
  AVG(e.weighted_efficiency) as avg_efficiency,
  MAX(e.weighted_efficiency) as max_efficiency,
  COUNT(*) as test_count
FROM reports r
JOIN electrical_tests e ON r.id = e.report_id
WHERE e.weighted_efficiency IS NOT NULL
GROUP BY r.project_code;
```

### 3. 查看有效率曲线的报告
```sql
SELECT 
  r.report_number,
  r.project_code,
  COUNT(ec.id) as curve_points
FROM reports r
JOIN efficiency_curves ec ON r.id = ec.report_id
GROUP BY r.id
HAVING curve_points > 0;
```

## 数据挖掘脚本

### 基础挖掘
```bash
node scripts/data-mining.js
```

### 高级挖掘（从原始数据直接分析）
```bash
node scripts/advanced-mining.js
```

## 数据质量说明

当前数据质量评分: **46/100**

### 已知问题
1. 电性能效率数据完整度低 (2/16份报告有完整效率数据)
2. 环境试验温度参数提取不完整
3. 部分耐久性试验参数缺失

### 改进建议
1. 优化PDF解析器以提取更多峰值效率数据
2. 完善环境试验的温度循环参数提取
3. 标准化耐久性试验参数格式

## 项目分布

| 项目 | 报告总数 | 电性能 | 环境 | 耐久性 |
|------|---------|--------|------|--------|
| NCE11 | 3 | 1 | 2 | 0 |
| NCE13 | 15 | 3 | 7 | 5 |
| NCE16 | 9 | 6 | 0 | 3 |
| NCE21 | 16 | 5 | 4 | 7 |
| NCE22 | 3 | 1 | 1 | 1 |

## 使用Node.js查询数据库

```javascript
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./data/obc_database_v2.db');

db.all('SELECT * FROM reports LIMIT 5', (err, rows) => {
  console.log(rows);
});

db.close();
```

## 下一步工作

1. **数据补全**: 针对数据质量低的问题，重新解析PDF以提取更多字段
2. **关联分析**: 建立产品型号与测试数据的关联关系
3. **趋势分析**: 分析不同项目/阶段的性能趋势
4. **前端可视化**: 将数据库数据展示在可靠性分析页面中
