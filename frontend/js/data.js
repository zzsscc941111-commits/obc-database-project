/**
 * OBC数据库 - 数据管理模块
 * 包含所有46份报告的结构化数据
 */

const OBCData = {
  // 基础统计
  statistics: {
    totalReports: 46,
    totalProducts: 8,
    totalProjects: 5,
    totalVehicles: 3,
    dataCompleteness: 89.2,
    generatedAt: '2026-04-02'
  },

  // 项目分布
  projects: {
    NCE21: { reports: 16, vehicles: ['CX1E'], primaryStage: 'PV', duration: 277 },
    NCE13: { reports: 15, vehicles: ['CX1E-EU'], primaryStage: 'ECV+PV', duration: 195 },
    NCE16: { reports: 9, vehicles: ['EX1H'], primaryStage: 'ECV', duration: 18 },
    NCE11: { reports: 3, vehicles: [], primaryStage: 'DV+PV', duration: null },
    NCE22: { reports: 3, vehicles: [], primaryStage: 'SOP', duration: 210 }
  },

  // 产品数据
  products: [
    {
      id: 1,
      model: 'VRZKNE042BD02',
      reports: 14,
      project: 'NCE21',
      vehicle: 'CX1E',
      power: '3.6kW',
      efficiency: '95%',
      stages: ['DV', 'ECV', 'PV'],
      description: '3.6kW平台，主要用于CX1E车型'
    },
    {
      id: 2,
      model: 'VRZKNE433DC21',
      reports: 12,
      project: 'NCE13',
      vehicle: 'CX1E-EU',
      power: '20.6kW',
      efficiency: '80%',
      stages: ['ECV', 'PV', 'SOP'],
      description: '20.6kW大功率平台，适用于商用/高端车型'
    },
    {
      id: 3,
      model: 'VRI223B900017B',
      reports: 6,
      project: 'NCE16',
      vehicle: 'EX1H',
      power: '20.6kW',
      efficiency: '80%',
      stages: ['ECV', 'SOP'],
      description: '20.6kW平台，EX1H车型专用'
    },
    {
      id: 4,
      model: 'VRZKNE433DC11',
      reports: 2,
      project: 'NCE13',
      vehicle: 'CX1E-EU',
      power: '20.6kW',
      efficiency: '-',
      stages: ['ECV'],
      description: 'DC21变型产品'
    },
    {
      id: 5,
      model: 'VRI223B900017A',
      reports: 2,
      project: 'NCE16',
      vehicle: 'EX1H',
      power: '20.6kW',
      efficiency: '95.2%',
      stages: ['SOP'],
      description: '900017B的A版本'
    },
    {
      id: 6,
      model: 'VRZKNE001BC21',
      reports: 2,
      project: 'NCE11',
      vehicle: '-',
      power: '6.48kW',
      efficiency: '100%',
      stages: ['DV', 'PV'],
      description: '6.6kW级产品，主流乘用车适用'
    },
    {
      id: 7,
      model: 'VRZKNE001BC11',
      reports: 1,
      project: 'NCE11',
      vehicle: '-',
      power: '6.48kW',
      efficiency: '100%',
      stages: ['PV'],
      description: 'BC21变型'
    },
    {
      id: 8,
      model: '其他型号',
      reports: 7,
      project: '多个',
      vehicle: '-',
      power: '-',
      efficiency: '-',
      stages: ['混合'],
      description: '多种型号混合'
    }
  ],

  // 阶段统计
  stages: {
    DV: { count: 4, avgPages: 16.5, complexity: 1.0 },
    ECV: { count: 11, avgPages: 22.1, complexity: 1.3 },
    PV: { count: 13, avgPages: 24.4, complexity: 1.5 },
    SOP: { count: 8, avgPages: 65.5, complexity: 4.0 }
  },

  // 车型平台
  vehicles: {
    'CX1E-EU': { reports: 14, projects: ['NCE13'], type: '并行开发' },
    'CX1E': { reports: 8, projects: ['NCE21'], type: '串行开发' },
    'EX1H': { reports: 4, projects: ['NCE16'], type: '环境验证' }
  },

  // 试验类型分布
  testTypes: {
    '电性能': { count: 12, percentage: 26 },
    '环境试验': { count: 28, percentage: 61 },
    '耐久性': { count: 18, percentage: 39 },
    '腐蚀': { count: 4, percentage: 9 },
    '机械': { count: 6, percentage: 13 }
  },

  // 标准使用统计
  standards: {
    'ISO 16750': { count: 20, type: '环境试验' },
    'B900017': { count: 12, type: '吉利企标' },
    'GB/T': { count: 8, type: '国标' },
    'Q/JLY': { count: 15, type: '吉利企标' },
    'IEC 60068': { count: 4, type: '环境试验' }
  },

  // 页数分布
  pageDistribution: [
    { range: '0-20页', count: 15, label: '简单验证', color: '#3b82f6' },
    { range: '21-40页', count: 18, label: '标准验证', color: '#00d4ff' },
    { range: '41-60页', count: 8, label: '复杂验证', color: '#00ffc8' },
    { range: '>60页', count: 5, label: '全面验证', color: '#ffb800' }
  ],

  // 时间线数据
  timeline: [
    { month: '2024-07', project: 'NCE13', reports: 4 },
    { month: '2024-08', project: 'NCE13', reports: 6 },
    { month: '2024-09', project: 'NCE13', reports: 5 },
    { month: '2024-10', project: 'NCE21', reports: 3 },
    { month: '2024-11', project: 'NCE21', reports: 8 },
    { month: '2024-12', project: 'NCE16', reports: 9 },
    { month: '2025-01', project: 'NCE22', reports: 3 },
    { month: '2025-03', project: 'NCE22', reports: 2 },
    { month: '2025-04', project: 'NCE13', reports: 5 },
    { month: '2025-05', project: 'NCE21', reports: 4 }
  ],

  // 报告列表（简化版，完整数据在单独文件）
  reports: [],

  // 核心洞察
  insights: [
    {
      id: 1,
      title: '试验复杂度规律',
      value: '4x',
      description: 'SOP阶段报告页数是DV阶段的4倍（65页 vs 16页）',
      type: 'success'
    },
    {
      id: 2,
      title: '主流功率等级',
      value: '20.6kW',
      description: '占比最高，显示大功率化趋势',
      type: 'info'
    },
    {
      id: 3,
      title: '项目周期跨度',
      value: '277天',
      description: 'NCE21项目跨度最长，验证最充分',
      type: 'warning'
    },
    {
      id: 4,
      title: '标准使用偏好',
      value: 'ISO 16750',
      description: '出现20次，是环境试验的首选标准',
      type: 'info'
    }
  ]
};

// 导出数据
if (typeof module !== 'undefined' && module.exports) {
  module.exports = OBCData;
}
