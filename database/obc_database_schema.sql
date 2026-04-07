-- ============================================================
-- OBC (On-Board Charger) 测试数据库标准化 Schema
-- 46份报告数据整理 - SQL数据库结构定义
-- 生成时间: 2026-04-02
-- ============================================================

-- 删除已存在的表（如果存在）
DROP TABLE IF EXISTS ac_source_adaptation CASCADE;
DROP TABLE IF EXISTS endurance_tests CASCADE;
DROP TABLE IF EXISTS environmental_tests CASCADE;
DROP TABLE IF EXISTS electrical_performance CASCADE;
DROP TABLE IF EXISTS numerical_data CASCADE;
DROP TABLE IF EXISTS test_equipment CASCADE;
DROP TABLE IF EXISTS test_conditions CASCADE;
DROP TABLE IF EXISTS samples CASCADE;
DROP TABLE IF EXISTS product_summary CASCADE;
DROP TABLE IF EXISTS reports CASCADE;

-- ============================================================
-- 1. 报告主表 (reports)
-- 存储46份报告的基本信息
-- ============================================================
CREATE TABLE reports (
    report_id VARCHAR(50) PRIMARY KEY COMMENT '报告编号，如QA24XX2XU5381',
    report_type VARCHAR(100) NOT NULL COMMENT '报告类型：放电耐久/充电耐久/环境振动/腐蚀试验/AC源适应性/温度循环/功率温度交变/电性能',
    filename VARCHAR(200) COMMENT '原始PDF文件名',
    file_path TEXT COMMENT '原始文件完整路径',

    -- 项目信息
    project_code VARCHAR(20) NOT NULL COMMENT '项目代码：NCE11/NCE13/NCE16/NCE21/NCE22',
    project_name VARCHAR(100) COMMENT '项目名称，如CX1E-EU',
    product_model VARCHAR(100) COMMENT '产品型号，如VRZKNE433DC21',

    -- 测试信息
    test_stage VARCHAR(20) COMMENT '测试阶段：PV/ECV/SOP/DV',
    test_date DATE COMMENT '测试日期',
    test_period_start DATE COMMENT '测试开始日期',
    test_period_end DATE COMMENT '测试结束日期',
    test_duration_days INT COMMENT '测试持续天数',

    -- 样品信息
    sample_count INT COMMENT '样品数量',
    sample_quantity VARCHAR(50) COMMENT '样品数量描述，如"3套/pcs"',

    -- 测试机构
    test_lab VARCHAR(200) COMMENT '测试实验室：中汽研/必维诚硕等',
    test_lab_address VARCHAR(500) COMMENT '实验室地址',

    -- 测试标准与结果
    test_standard VARCHAR(500) COMMENT '检验依据/测试标准',
    test_standard_english VARCHAR(500) COMMENT '测试标准英文名称',
    judgment_result VARCHAR(50) COMMENT '判定结果：符合/符合要求/不符合',
    conclusion TEXT COMMENT '检验结论详细内容',

    -- 委托信息
    client_name VARCHAR(200) COMMENT '委托单位',
    client_name_english VARCHAR(200) COMMENT '委托单位英文',
    manufacturer VARCHAR(200) COMMENT '生产企业',
    manufacturer_english VARCHAR(200) COMMENT '生产企业英文',
    deliverer VARCHAR(100) COMMENT '送样者',
    delivery_date DATE COMMENT '送样日期',

    -- 元数据
    page_count INT COMMENT 'PDF页数',
    table_count INT COMMENT '表格数量',
    text_block_count INT COMMENT '文本块数量',
    image_count INT COMMENT '图片数量',
    data_completeness_score DECIMAL(5,2) COMMENT '数据完整度评分(0-100)',

    -- 时间戳
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '数据创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '数据更新时间',

    -- 索引
    INDEX idx_project_code (project_code),
    INDEX idx_report_type (report_type),
    INDEX idx_test_stage (test_stage),
    INDEX idx_test_date (test_date),
    INDEX idx_product_model (product_model)
) COMMENT='OBC测试报告主表，存储46份报告的基本信息';

-- ============================================================
-- 2. 样品信息表 (samples)
-- 存储每份报告的样品详细信息
-- ============================================================
CREATE TABLE samples (
    sample_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '样品记录ID',
    report_id VARCHAR(50) NOT NULL COMMENT '关联的报告编号',
    sample_number VARCHAR(20) COMMENT '样品编号：1#/2#/3#',
    sample_identifier VARCHAR(100) COMMENT '样品标识符，如T2410020300049',
    unique_identifier VARCHAR(50) COMMENT '唯一标识符，如0124gHr0606',

    -- 样品属性
    sample_name VARCHAR(200) COMMENT '样品名称',
    sample_name_english VARCHAR(200) COMMENT '样品名称英文',
    part_number VARCHAR(100) COMMENT '零部号PartNo',
    specifications VARCHAR(200) COMMENT '规格型号',
    specifications_english VARCHAR(200) COMMENT '规格型号英文',
    production_date DATE COMMENT '生产日期',

    -- 测试结果
    test_result VARCHAR(50) COMMENT '该样品测试结果：符合/不符合',
    individual_conclusion TEXT COMMENT '单个样品的检验结论',

    -- 备注
    notes TEXT COMMENT '备注信息',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- 外键约束
    FOREIGN KEY (report_id) REFERENCES reports(report_id) ON DELETE CASCADE,
    INDEX idx_report_id (report_id),
    INDEX idx_sample_identifier (sample_identifier)
) COMMENT='样品信息表，存储每份报告的样品详细信息';

-- ============================================================
-- 3. 测试条件表 (test_conditions)
-- 存储所有测试条件参数
-- ============================================================
CREATE TABLE test_conditions (
    condition_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '条件记录ID',
    report_id VARCHAR(50) NOT NULL COMMENT '关联的报告编号',

    -- 条件分类
    condition_type VARCHAR(100) COMMENT '条件类型：温度/电压/功率/湿度/振动等',
    condition_name VARCHAR(200) COMMENT '条件名称：如条件1/条件2/满载/降额运行等',
    condition_sequence INT COMMENT '条件序号',

    -- 参数详情
    param_name VARCHAR(200) COMMENT '参数名称：如环境温度/冷却水温/输入电压等',
    param_name_english VARCHAR(200) COMMENT '参数名称英文',
    param_value DECIMAL(15,4) COMMENT '参数值',
    param_unit VARCHAR(50) COMMENT '参数单位：°C/V/A/%等',

    -- 范围值
    min_value DECIMAL(15,4) COMMENT '最小值',
    max_value DECIMAL(15,4) COMMENT '最大值',
    nominal_value DECIMAL(15,4) COMMENT '标称值',

    -- 时间/循环
    duration_hours DECIMAL(10,2) COMMENT '持续时间(小时)',
    duration_minutes DECIMAL(10,2) COMMENT '持续时间(分钟)',
    cycles INT COMMENT '循环次数',

    -- 来源信息
    page_number INT COMMENT '所在页码',
    table_index INT COMMENT '表格索引',
    source_text TEXT COMMENT '原始文本',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (report_id) REFERENCES reports(report_id) ON DELETE CASCADE,
    INDEX idx_report_id (report_id),
    INDEX idx_condition_type (condition_type),
    INDEX idx_param_name (param_name)
) COMMENT='测试条件表，存储所有测试条件参数';

-- ============================================================
-- 4. 数值数据表 (numerical_data)
-- 存储提取的所有数值型数据
-- ============================================================
CREATE TABLE numerical_data (
    data_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '数据记录ID',
    report_id VARCHAR(50) NOT NULL COMMENT '关联的报告编号',

    -- 数据分类
    data_category VARCHAR(100) NOT NULL COMMENT '数据类别：temperature/voltage/current/power/time/cycles/frequency/resistance/leakage/pressure/acceleration/percentage/status_level等',
    data_subcategory VARCHAR(100) COMMENT '数据子类别：如input_voltage/output_voltage',

    -- 数值信息
    data_value DECIMAL(15,4) COMMENT '数值',
    data_unit VARCHAR(50) COMMENT '单位',
    data_value_original VARCHAR(100) COMMENT '原始值（保留原始格式）',

    -- 上下文
    page_number INT COMMENT '所在页码',
    context TEXT COMMENT '数值出现的上下文描述',
    table_row INT COMMENT '表格行号',
    table_col INT COMMENT '表格列号',

    -- 质量标记
    is_extracted BOOLEAN DEFAULT TRUE COMMENT '是否从PDF提取',
    confidence_score DECIMAL(5,2) COMMENT '提取置信度(0-100)',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (report_id) REFERENCES reports(report_id) ON DELETE CASCADE,
    INDEX idx_report_id (report_id),
    INDEX idx_data_category (data_category),
    INDEX idx_page_number (page_number)
) COMMENT='数值数据表，存储提取的所有数值型数据';

-- ============================================================
-- 5. 电性能数据表 (electrical_performance)
-- 专门存储电性能测试数据
-- ============================================================
CREATE TABLE electrical_performance (
    perf_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '性能记录ID',
    report_id VARCHAR(50) NOT NULL COMMENT '关联的报告编号',

    -- 测试项目
    test_item VARCHAR(100) COMMENT '测试项目：效率/功率因数/THD/纹波/启动时间等',
    test_item_english VARCHAR(100) COMMENT '测试项目英文',

    -- 负载条件
    load_percentage DECIMAL(5,2) COMMENT '负载百分比(%)',
    load_condition VARCHAR(50) COMMENT '负载条件：满载/半载/25%载等',

    -- 输入参数
    input_voltage DECIMAL(10,2) COMMENT '输入电压(V)',
    input_voltage_range VARCHAR(100) COMMENT '输入电压范围描述',
    input_current DECIMAL(10,2) COMMENT '输入电流(A)',
    input_power DECIMAL(10,2) COMMENT '输入功率(W)',

    -- 输出参数
    output_voltage DECIMAL(10,2) COMMENT '输出电压(V)',
    output_voltage_range VARCHAR(100) COMMENT '输出电压范围描述',
    output_current DECIMAL(10,2) COMMENT '输出电流(A)',
    output_power DECIMAL(10,2) COMMENT '输出功率(W)',
    rated_power DECIMAL(10,2) COMMENT '额定功率(kW)',

    -- 性能指标
    efficiency DECIMAL(5,2) COMMENT '效率(%)',
    power_factor DECIMAL(5,3) COMMENT '功率因数',
    thd DECIMAL(5,2) COMMENT '总谐波失真THD(%)',
    current_thd DECIMAL(5,2) COMMENT '电流谐波(%)',
    voltage_regulation DECIMAL(5,2) COMMENT '电压调整率(%)',

    -- 特殊测试点
    is_peak_efficiency BOOLEAN DEFAULT FALSE COMMENT '是否为峰值效率点',
    is_full_load BOOLEAN DEFAULT FALSE COMMENT '是否为满载点',
    test_sequence INT COMMENT '测试序号',

    -- 来源
    page_number INT COMMENT '所在页码',
    table_name VARCHAR(200) COMMENT '表格名称',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (report_id) REFERENCES reports(report_id) ON DELETE CASCADE,
    INDEX idx_report_id (report_id),
    INDEX idx_test_item (test_item),
    INDEX idx_load_percentage (load_percentage),
    INDEX idx_efficiency (efficiency)
) COMMENT='电性能数据表，专门存储电性能测试数据';

-- ============================================================
-- 6. 环境试验数据表 (environmental_tests)
-- 存储温湿度、振动等环境测试数据
-- ============================================================
CREATE TABLE environmental_tests (
    env_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '环境测试记录ID',
    report_id VARCHAR(50) NOT NULL COMMENT '关联的报告编号',

    -- 测试项目
    test_item VARCHAR(100) NOT NULL COMMENT '测试项目：温度循环/低温工作/湿热试验/振动试验/盐雾试验/混合气体腐蚀等',
    test_item_english VARCHAR(100) COMMENT '测试项目英文',
    test_subitem VARCHAR(100) COMMENT '测试子项目',

    -- 温度参数
    temperature_min DECIMAL(5,2) COMMENT '最低温度(°C)',
    temperature_max DECIMAL(5,2) COMMENT '最高温度(°C)',
    temperature_nominal DECIMAL(5,2) COMMENT '标称温度(°C)',
    temperature_ramp_rate DECIMAL(5,2) COMMENT '温变速率(°C/min)',

    -- 湿度参数
    humidity_min DECIMAL(5,2) COMMENT '最低湿度(%RH)',
    humidity_max DECIMAL(5,2) COMMENT '最高湿度(%RH)',
    humidity_nominal DECIMAL(5,2) COMMENT '标称湿度(%RH)',

    -- 时间/循环
    dwell_time_hours DECIMAL(10,2) COMMENT '保持时间(小时)',
    total_cycles INT COMMENT '总循环次数',
    total_duration_hours DECIMAL(10,2) COMMENT '总持续时间(小时)',

    -- 振动参数
    acceleration DECIMAL(10,2) COMMENT '加速度(m/s²)',
    acceleration_axis VARCHAR(20) COMMENT '振动轴向：X/Y/Z',
    frequency_min DECIMAL(10,2) COMMENT '最低频率(Hz)',
    frequency_max DECIMAL(10,2) COMMENT '最高频率(Hz)',
    grms DECIMAL(10,2) COMMENT 'Grms值',

    -- 腐蚀参数
    salt_concentration VARCHAR(50) COMMENT '盐浓度',
    corrosion_duration_hours INT COMMENT '腐蚀持续时间(小时)',

    -- 气密性参数
    leakage_rate DECIMAL(10,4) COMMENT '泄漏量(ml/min)',
    leakage_pressure DECIMAL(10,2) COMMENT '测试压力(mbar)',
    leak_tightness VARCHAR(50) COMMENT '气密性等级',

    -- 绝缘性能
    insulation_resistance_mohm DECIMAL(15,2) COMMENT '绝缘电阻(MΩ)',
    insulation_resistance_gohm DECIMAL(15,2) COMMENT '绝缘电阻(GΩ)',
    dielectric_strength DECIMAL(10,2) COMMENT '介电强度(V)',
    dielectric_withstand_voltage DECIMAL(10,2) COMMENT '耐电压(V)',

    -- 测试结果
    test_result VARCHAR(50) COMMENT '测试结果：A级/B级/C级/符合/不符合',
    status_before_test VARCHAR(50) COMMENT '测试前状态',
    status_after_test VARCHAR(50) COMMENT '测试后状态',

    -- 备注
    page_number INT COMMENT '所在页码',
    notes TEXT COMMENT '备注',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (report_id) REFERENCES reports(report_id) ON DELETE CASCADE,
    INDEX idx_report_id (report_id),
    INDEX idx_test_item (test_item),
    INDEX idx_temperature_range (temperature_min, temperature_max)
) COMMENT='环境试验数据表，存储温湿度、振动等环境测试数据';

-- ============================================================
-- 7. 耐久性数据表 (endurance_tests)
-- 存储耐久性测试结果
-- ============================================================
CREATE TABLE endurance_tests (
    endurance_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '耐久测试记录ID',
    report_id VARCHAR(50) NOT NULL COMMENT '关联的报告编号',

    -- 测试类型
    test_type VARCHAR(100) NOT NULL COMMENT '测试类型：充电耐久/放电耐久/开关耐久/继电器耐久/DCDC耐久/OBC耐久等',
    test_type_english VARCHAR(100) COMMENT '测试类型英文',

    -- 功率参数
    power_rating DECIMAL(10,2) COMMENT '额定功率(kW)',
    power_rating_kva DECIMAL(10,2) COMMENT '额定功率(kVA)',
    power_rating_w DECIMAL(10,2) COMMENT '额定功率(W)',
    load_percentage DECIMAL(5,2) COMMENT '负载百分比(%)',

    -- 时间参数
    total_duration_hours DECIMAL(10,2) COMMENT '总持续时间(小时)',
    total_duration_days DECIMAL(10,2) COMMENT '总持续时间(天)',
    test_cycles_per_day INT COMMENT '每天测试循环数',

    -- 循环参数
    total_cycles INT COMMENT '总循环次数',
    target_cycles INT COMMENT '目标循环次数',

    -- 故障信息
    fault_occurred BOOLEAN DEFAULT FALSE COMMENT '是否发生故障',
    fault_codes VARCHAR(200) COMMENT '故障代码，如obcfltflg1',
    fault_description TEXT COMMENT '故障描述',
    fault_time_hours DECIMAL(10,2) COMMENT '故障发生时间(小时)',

    -- 结果
    final_status VARCHAR(50) COMMENT '最终状态：正常/失效/降额运行',
    test_result VARCHAR(50) COMMENT '测试结果：符合/不符合',
    actual_vs_target VARCHAR(50) COMMENT '实际vs目标：达到/超额/未达标',

    -- 样品状态
    samples_tested INT COMMENT '测试样品数',
    samples_passed INT COMMENT '通过样品数',
    samples_failed INT COMMENT '失效样品数',

    page_number INT COMMENT '所在页码',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (report_id) REFERENCES reports(report_id) ON DELETE CASCADE,
    INDEX idx_report_id (report_id),
    INDEX idx_test_type (test_type),
    INDEX idx_total_duration (total_duration_hours),
    INDEX idx_total_cycles (total_cycles)
) COMMENT='耐久性数据表，存储耐久性测试结果';

-- ============================================================
-- 8. AC源适应性数据表 (ac_source_adaptation)
-- 存储38种国别波形测试数据
-- ============================================================
CREATE TABLE ac_source_adaptation (
    adaptation_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '适应性测试记录ID',
    report_id VARCHAR(50) NOT NULL COMMENT '关联的报告编号',

    -- 国别波形信息
    waveform_country VARCHAR(100) COMMENT '国别波形名称：如印度-C/印度-D/泰国-A/俄罗斯等',
    waveform_code VARCHAR(50) COMMENT '波形代码',
    country_region VARCHAR(100) COMMENT '国家/地区',

    -- 电压参数
    nominal_voltage DECIMAL(10,2) COMMENT '标称电压(V)',
    test_voltage DECIMAL(10,2) COMMENT '测试电压(V)',
    voltage_sag_percentage DECIMAL(5,2) COMMENT '电压跌落百分比(%)',
    voltage_sag_duration_ms INT COMMENT '电压跌落持续时间(ms)',

    -- 谐波参数
    harmonic_content TEXT COMMENT '谐波描述：如1kHz 50V方波+5/7/11次谐波',
    thd_percentage DECIMAL(5,2) COMMENT 'THD百分比(%)',
    harmonic_frequencies VARCHAR(200) COMMENT '谐波频率列表',

    -- 测试条件
    frequency DECIMAL(5,2) COMMENT '频率(Hz)',
    power_rating DECIMAL(10,2) COMMENT '功率(kW)',

    -- 结果
    status_level VARCHAR(10) COMMENT '功能状态等级：A/B/C',
    test_result VARCHAR(50) COMMENT '测试结果：A级/B级/C级/符合/不符合',
    result_description TEXT COMMENT '结果描述',

    -- 特殊标记
    is_critical_waveform BOOLEAN DEFAULT FALSE COMMENT '是否关键波形（高风险）',
    risk_level VARCHAR(20) COMMENT '风险等级：高/中/低',

    page_number INT COMMENT '所在页码',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (report_id) REFERENCES reports(report_id) ON DELETE CASCADE,
    INDEX idx_report_id (report_id),
    INDEX idx_waveform_country (waveform_country),
    INDEX idx_status_level (status_level),
    INDEX idx_is_critical (is_critical_waveform)
) COMMENT='AC源适应性数据表，存储38种国别波形测试数据';

-- ============================================================
-- 9. 测试设备表 (test_equipment)
-- 存储使用的测试设备信息
-- ============================================================
CREATE TABLE test_equipment (
    equipment_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '设备记录ID',
    report_id VARCHAR(50) NOT NULL COMMENT '关联的报告编号',

    -- 设备信息
    equipment_code VARCHAR(50) COMMENT '设备编号：如NJ.18.04.4082',
    equipment_name VARCHAR(200) COMMENT '设备名称：如15K快温变环境箱',
    equipment_name_english VARCHAR(200) COMMENT '设备名称英文',
    model VARCHAR(100) COMMENT '设备型号',
    manufacturer VARCHAR(200) COMMENT '制造商',

    -- 校准信息
    calibration_date DATE COMMENT '校准日期',
    calibration_valid_until DATE COMMENT '校准有效期至',
    calibration_certificate VARCHAR(100) COMMENT '校准证书编号',

    -- 使用信息
    equipment_type VARCHAR(100) COMMENT '设备类型：环境箱/振动台/功率分析仪等',
    used_for_test VARCHAR(200) COMMENT '用于测试项目',

    page_number INT COMMENT '所在页码',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (report_id) REFERENCES reports(report_id) ON DELETE CASCADE,
    INDEX idx_report_id (report_id),
    INDEX idx_equipment_code (equipment_code)
) COMMENT='测试设备表，存储使用的测试设备信息';

-- ============================================================
-- 10. 产品汇总对比表 (product_summary)
-- 专门用于5个产品的横向对比
-- ============================================================
CREATE TABLE product_summary (
    summary_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '汇总记录ID',

    -- 产品基本信息
    project_code VARCHAR(20) NOT NULL UNIQUE COMMENT '项目代码：NCE11/NCE13/NCE16/NCE21/NCE22',
    product_model VARCHAR(100) COMMENT '产品型号',
    project_name VARCHAR(100) COMMENT '项目名称',
    vehicle_platform VARCHAR(100) COMMENT '整车平台',

    -- 测试覆盖度
    total_reports INT COMMENT '报告总数',
    test_coverage_percentage DECIMAL(5,2) COMMENT '测试覆盖度百分比',

    -- 测试类型统计
    electrical_test_count INT COMMENT '电性能测试报告数',
    environmental_test_count INT COMMENT '环境试验报告数',
    endurance_test_count INT COMMENT '耐久性测试报告数',
    mechanical_test_count INT COMMENT '机械试验报告数',
    corrosion_test_count INT COMMENT '腐蚀试验报告数',

    -- 关键性能指标（JSON格式存储灵活数据）
    key_metrics_json JSON COMMENT '关键指标JSON：包含效率、功率、寿命等',

    -- 性能边界
    max_operating_temp DECIMAL(5,2) COMMENT '最高工作温度(°C)',
    min_operating_temp DECIMAL(5,2) COMMENT '最低工作温度(°C)',
    rated_power_kw DECIMAL(10,2) COMMENT '额定功率(kW)',
    peak_efficiency DECIMAL(5,2) COMMENT '峰值效率(%)',

    -- 耐久性边界
    endurance_life_hours DECIMAL(10,2) COMMENT '耐久寿命(小时)',
    switch_cycles INT COMMENT '开关循环次数',

    -- 环境适应性
    vibration_resistance DECIMAL(10,2) COMMENT '振动抗性(m/s²)',
    leakage_rate DECIMAL(10,4) COMMENT '泄漏量(ml/min)',
    protection_grade VARCHAR(20) COMMENT '防护等级',

    -- AC适应性
    waveform_coverage_count INT COMMENT '国别波形覆盖数',
    critical_waveforms TEXT COMMENT '关键波形列表',

    -- 质保建议
    warranty_recommendation VARCHAR(200) COMMENT '质保期建议',
    warranty_years INT COMMENT '建议质保年限',
    warranty_km INT COMMENT '建议质保公里数(万km)',

    -- 降本机会
    cost_saving_potential_per_unit DECIMAL(10,2) COMMENT '单车降本潜力(元)',
    cost_saving_areas TEXT COMMENT '降本领域',

    -- 业务价值场景
    applicable_scenarios TEXT COMMENT '适用业务场景',
    core_selling_points TEXT COMMENT '核心卖点',

    -- 数据质量
    data_quality_score DECIMAL(5,2) COMMENT '数据质量评分',
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_project_code (project_code)
) COMMENT='产品汇总对比表，专门用于5个产品的横向对比';

-- ============================================================
-- 创建视图（便于查询）
-- ============================================================

-- 视图1: 报告完整信息视图
CREATE VIEW v_report_full_info AS
SELECT
    r.*,
    COUNT(DISTINCT s.sample_id) as sample_details_count,
    COUNT(DISTINCT tc.condition_id) as test_conditions_count,
    COUNT(DISTINCT nd.data_id) as numerical_data_points,
    COUNT(DISTINCT ep.perf_id) as electrical_perf_points,
    COUNT(DISTINCT et.env_id) as environmental_test_points,
    COUNT(DISTINCT edt.endurance_id) as endurance_test_points,
    COUNT(DISTINCT aca.adaptation_id) as ac_adaptation_points
FROM reports r
LEFT JOIN samples s ON r.report_id = s.report_id
LEFT JOIN test_conditions tc ON r.report_id = tc.report_id
LEFT JOIN numerical_data nd ON r.report_id = nd.report_id
LEFT JOIN electrical_performance ep ON r.report_id = ep.report_id
LEFT JOIN environmental_tests et ON r.report_id = et.report_id
LEFT JOIN endurance_tests edt ON r.report_id = edt.report_id
LEFT JOIN ac_source_adaptation aca ON r.report_id = aca.report_id
GROUP BY r.report_id;

-- 视图2: 产品对比视图
CREATE VIEW v_product_comparison AS
SELECT
    ps.*,
    rpt.report_type_distribution,
    rpt.total_test_hours
FROM product_summary ps
LEFT JOIN (
    SELECT
        project_code,
        GROUP_CONCAT(DISTINCT report_type SEPARATOR ', ') as report_type_distribution,
        SUM(test_duration_days * 24) as total_test_hours
    FROM reports
    WHERE test_duration_days IS NOT NULL
    GROUP BY project_code
) rpt ON ps.project_code = rpt.project_code;

-- ============================================================
-- 添加表注释
-- ============================================================

-- 数据字典说明
CREATE TABLE IF NOT EXISTS data_dictionary (
    dictionary_id INT AUTO_INCREMENT PRIMARY KEY,
    table_name VARCHAR(100) NOT NULL,
    column_name VARCHAR(100) NOT NULL,
    data_type VARCHAR(50),
    description TEXT,
    example_value VARCHAR(500),
    constraints VARCHAR(200),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_table_column (table_name, column_name)
) COMMENT='数据字典表，存储所有表和字段的说明';

-- ============================================================
-- 插入数据字典记录
-- ============================================================

INSERT INTO data_dictionary (table_name, column_name, data_type, description, example_value, constraints) VALUES
('reports', 'report_id', 'VARCHAR(50)', '报告唯一标识符', 'QA24XX2XU5381', 'PRIMARY KEY'),
('reports', 'report_type', 'VARCHAR(100)', '报告类型分类', '放电耐久', 'NOT NULL'),
('reports', 'project_code', 'VARCHAR(20)', '项目代码', 'NCE21', 'NOT NULL, INDEX'),
('reports', 'product_model', 'VARCHAR(100)', '产品型号', 'VRZKNE433DC21', 'INDEX'),
('reports', 'test_stage', 'VARCHAR(20)', '测试阶段', 'PV/ECV/SOP/DV', 'INDEX'),
('electrical_performance', 'efficiency', 'DECIMAL(5,2)', '效率百分比', '95.61', '范围0-100'),
('environmental_tests', 'temperature_min', 'DECIMAL(5,2)', '最低温度', '-40.00', '单位°C'),
('environmental_tests', 'temperature_max', 'DECIMAL(5,2)', '最高温度', '95.00', '单位°C'),
('endurance_tests', 'total_duration_hours', 'DECIMAL(10,2)', '总测试时长', '647.00', '单位小时'),
('ac_source_adaptation', 'waveform_country', 'VARCHAR(100)', '国别波形名称', '印度-D/泰国-A', 'INDEX'),
('ac_source_adaptation', 'status_level', 'VARCHAR(10)', '功能状态等级', 'A/B/C', '枚举值');

-- ============================================================
-- 完成
-- ============================================================

SELECT 'OBC Database Schema created successfully!' AS status;
SELECT CONCAT('Total tables created: 11') AS summary;
