# OBC数据库数据字典

## 概述

本数据库包含46份OBC（车载充电机）型式试验报告的完整结构化数据，采用标准化Schema设计，便于数据挖掘和分析。

**数据库版本**: 2.0-standardized  
**生成时间**: 2026-04-02  
**报告总数**: 46份  
**数据文件大小**: ~900KB

---

## 文件清单

| 文件名 | 大小 | 说明 |
|--------|------|------|
| `obc_database_schema.sql` | 26KB | SQL数据库结构定义 |
| `obc_database_unified.json` | 856KB | 统一格式完整数据库 |
| `product_comparison.xlsx` | 17KB | 五产品横向对比表 |
| `reports_inventory.csv` | 12KB | 46份报告清单与完整度评估 |
| `data_dictionary.md` | - | 本文档 |

---

## 数据库表结构

### 1. reports（报告主表）
存储46份报告的基本信息

| 字段名 | 数据类型 | 说明 | 示例 |
|--------|----------|------|------|
| report_id | VARCHAR(50) | 报告唯一标识符 | QA24XX2XU5381 |
| report_type | VARCHAR(100) | 报告类型 | 放电耐久/充电耐久/环境振动 |
| project_code | VARCHAR(20) | 项目代码 | NCE11/NCE13/NCE16/NCE21/NCE22 |
| product_model | VARCHAR(100) | 产品型号 | VRZKNE433DC21 |
| test_stage | VARCHAR(20) | 测试阶段 | PV/ECV/SOP/DV |
| test_date | DATE | 测试日期 | 2024-10-11 |
| sample_count | INT | 样品数量 | 3套 |
| table_count | INT | 表格数量 | 38 |
| text_block_count | INT | 文本块数量 | 1274 |
| image_count | INT | 图片数量 | 78 |
| data_completeness_score | DECIMAL | 数据完整度评分 | 74% |

### 2. samples（样品信息表）
存储每份报告的样品详细信息

| 字段名 | 数据类型 | 说明 |
|--------|----------|------|
| sample_id | INT | 样品记录ID（主键） |
| report_id | VARCHAR(50) | 关联报告编号（外键） |
| sample_number | VARCHAR(20) | 样品编号（1#/2#/3#） |
| sample_identifier | VARCHAR(100) | 样品标识符 |
| unique_identifier | VARCHAR(50) | 唯一标识符 |
| test_result | VARCHAR(50) | 测试结果（符合/不符合） |

### 3. numerical_data（数值数据表）
存储提取的所有数值型数据

| 字段名 | 数据类型 | 说明 | 示例 |
|--------|----------|------|------|
| data_id | INT | 数据记录ID |
| report_id | VARCHAR(50) | 关联报告编号 |
| data_category | VARCHAR(100) | 数据类别 | temperature/voltage/current/power |
| data_value | DECIMAL(15,4) | 数值 | 95.61 |
| data_unit | VARCHAR(50) | 单位 | °C/V/A/% |
| page_number | INT | 所在页码 | 5 |

**数据类别枚举值**:
- `temperature` - 温度数据
- `voltage` - 电压数据
- `current` - 电流数据
- `power_kw/kva/w` - 功率数据
- `time_hours/minutes` - 时间数据
- `cycles` - 循环次数
- `frequency` - 频率
- `resistance_mohm/gohm` - 电阻
- `leakage` - 泄漏量
- `pressure` - 压力
- `acceleration` - 加速度
- `waveform_country` - 国别波形
- `status_level` - 状态等级
- `fault_codes` - 故障代码

### 4. electrical_performance（电性能数据表）
专门存储电性能测试数据

| 字段名 | 数据类型 | 说明 |
|--------|----------|------|
| perf_id | INT | 性能记录ID |
| report_id | VARCHAR(50) | 关联报告编号 |
| test_item | VARCHAR(100) | 测试项目（效率/功率因数/THD） |
| load_percentage | DECIMAL(5,2) | 负载百分比 |
| input_voltage | DECIMAL(10,2) | 输入电压(V) |
| output_voltage | DECIMAL(10,2) | 输出电压(V) |
| efficiency | DECIMAL(5,2) | 效率(%) |
| power_factor | DECIMAL(5,3) | 功率因数 |
| thd | DECIMAL(5,2) | 总谐波失真(%) |

### 5. environmental_tests（环境试验数据表）
存储温湿度、振动等环境测试数据

| 字段名 | 数据类型 | 说明 |
|--------|----------|------|
| env_id | INT | 环境测试记录ID |
| report_id | VARCHAR(50) | 关联报告编号 |
| test_item | VARCHAR(100) | 测试项目 |
| temperature_min/max | DECIMAL(5,2) | 最低/最高温度(°C) |
| humidity_min/max | DECIMAL(5,2) | 湿度范围(%RH) |
| acceleration | DECIMAL(10,2) | 加速度(m/s²) |
| leakage_rate | DECIMAL(10,4) | 泄漏量(ml/min) |
| insulation_resistance | DECIMAL(15,2) | 绝缘电阻 |
| test_result | VARCHAR(50) | 测试结果(A级/B级/C级) |

### 6. endurance_tests（耐久性数据表）
存储耐久性测试结果

| 字段名 | 数据类型 | 说明 |
|--------|----------|------|
| endurance_id | INT | 耐久测试记录ID |
| report_id | VARCHAR(50) | 关联报告编号 |
| test_type | VARCHAR(100) | 测试类型 |
| total_duration_hours | DECIMAL(10,2) | 总测试时长(小时) |
| total_cycles | INT | 总循环次数 |
| power_rating | DECIMAL(10,2) | 额定功率(kW) |
| fault_codes | VARCHAR(200) | 故障代码 |
| final_status | VARCHAR(50) | 最终状态 |

### 7. ac_source_adaptation（AC源适应性数据表）
存储38种国别波形测试数据

| 字段名 | 数据类型 | 说明 | 示例 |
|--------|----------|------|------|
| adaptation_id | INT | 适应性测试记录ID |
| report_id | VARCHAR(50) | 关联报告编号 |
| waveform_country | VARCHAR(100) | 国别波形 | 印度-C/泰国-A/俄罗斯 |
| voltage_sag_percentage | DECIMAL(5,2) | 电压跌落百分比 |
| harmonic_content | TEXT | 谐波描述 |
| status_level | VARCHAR(10) | 功能状态等级 | A/B/C |
| is_critical_waveform | BOOLEAN | 是否关键波形 |
| risk_level | VARCHAR(20) | 风险等级 |

### 8. product_summary（产品汇总对比表）
专门用于5个产品的横向对比

| 字段名 | 数据类型 | 说明 |
|--------|----------|------|
| project_code | VARCHAR(20) | 项目代码（主键） |
| project_name | VARCHAR(100) | 项目名称 |
| product_model | VARCHAR(100) | 产品型号 |
| total_reports | INT | 报告总数 |
| test_coverage_percentage | DECIMAL(5,2) | 测试覆盖度 |
| electrical_test_count | INT | 电性能测试报告数 |
| environmental_test_count | INT | 环境试验报告数 |
| endurance_test_count | INT | 耐久性测试报告数 |
| waveform_coverage_count | INT | 国别波形覆盖数 |

---

## 五产品数据概览

| 项目代码 | 报告数 | 测试覆盖度 | 电性能 | 环境试验 | 耐久性 | 国别波形 |
|----------|--------|------------|--------|----------|--------|----------|
| NCE11 | 3 | 20% | 1 | 2 | 2 | 0 |
| NCE13 | 15 | 80% | 3 | 7 | 5 | 38 |
| NCE16 | 9 | 40% | 6 | 0 | 3 | 0 |
| NCE21 | 16 | 100% | 5 | 4 | 7 | 38 |
| NCE22 | 3 | 20% | 1 | 1 | 1 | 0 |

---

## 报告类型分布

| 报告类型 | 数量 | 占比 |
|----------|------|------|
| 放电耐久 | 20 | 43.5% |
| 充电耐久 | 11 | 23.9% |
| 环境振动 | 5 | 10.9% |
| 腐蚀试验 | 3 | 6.5% |
| AC源适应性 | 2 | 4.3% |
| 电性能 | 2 | 4.3% |
| 功率温度交变 | 2 | 4.3% |
| 温度循环 | 1 | 2.2% |

---

## 使用方法

### 1. 使用SQL文件创建数据库

```bash
mysql -u username -p database_name < obc_database_schema.sql
```

或导入到PostgreSQL:
```bash
psql -U username -d database_name -f obc_database_schema.sql
```

### 2. 使用Python读取JSON数据库

```python
import json

with open('obc_database_unified.json', 'r', encoding='utf-8') as f:
    db = json.load(f)

# 访问报告数据
reports = db['tables']['reports']
numerical_data = db['tables']['numerical_data']
product_summary = db['tables']['product_summary']

# 按项目筛选
nce21_reports = [r for r in reports if r['project_code'] == 'NCE21']
```

### 3. 使用Pandas读取CSV

```python
import pandas as pd

# 读取报告清单
df = pd.read_csv('reports_inventory.csv', encoding='utf-8')

# 按项目分组统计
project_stats = df.groupby('项目代码').agg({
    '报告编号': 'count',
    '数据完整度': lambda x: x.str.rstrip('%').astype(float).mean()
})
```

### 4. 使用Excel打开对比表

```python
import pandas as pd

# 读取特定sheet
overview = pd.read_excel('product_comparison.xlsx', sheet_name='产品概览对比')
reports_list = pd.read_excel('product_comparison.xlsx', sheet_name='报告清单')
key_metrics = pd.read_excel('product_comparison.xlsx', sheet_name='关键指标对比')
```

---

## 数据质量说明

### 数据完整度评分标准

| 评分项 | 分值 | 说明 |
|--------|------|------|
| 表格数量 | 20分 | 提取的表格数>0 |
| 文本块数量 | 20分 | 提取的文本块数>0 |
| 数值数据 | 40分 | 根据数值数据点数量计算 |
| 产品型号 | 10分 | 成功提取产品型号 |
| 样品数量 | 10分 | 成功提取样品数量 |

### 当前数据完整度分布

- 平均完整度: 66%
- 最高完整度: 75%
- 最低完整度: 60%

---

## 关键指标参考值

### 性能边界

| 指标 | NCE11 | NCE13 | NCE16 | NCE21 | NCE22 |
|------|-------|-------|-------|-------|-------|
| 峰值效率 | - | - | - | 95.61% | - |
| 额定功率 | 3.6kW | 6.6kW | 6.6kW | 20.6kW | 20.6kW |
| 高温满载 | - | 85°C | - | 85°C | - |
| 耐久寿命 | >1000h | >800h | - | 552+95h | 647h |
| 振动抗性 | 28.7m/s² | 28.7m/s² | - | 28.7m/s² | - |
| 泄漏量 | <1.67 | <1.67 | - | 0.28 | - |
| 国别波形 | 0 | 38种 | 0 | 38种 | 0 |

---

## 注意事项

1. **数值单位**: 功率统一为W（瓦特），温度统一为°C，时间统一为小时
2. **状态等级**: A级=正常功能，B级=降额运行，C级=功能异常
3. **NULL值处理**: 缺失值用null表示，在计算时需注意处理
4. **版本更新**: 本数据库基于2026年4月提取的数据，后续可能会有更新

---

## 联系方式

如有数据问题或需要进一步的数据挖掘支持，请联系中汽中心数据团队。

**数据生成时间**: 2026-04-02  
**数据库版本**: 2.0-standardized  
**数据来源**: 46份OBC型式试验报告深度解析
