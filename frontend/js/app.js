/**
 * OBC测试数据库前端应用
 * 基于真实测试报告数据的可视化分析
 */

// 全局数据存储
let analysisData = null;
let currentView = 'overview';

// 初始化
document.addEventListener('DOMContentLoaded', async () => {
  console.log('🚀 OBC测试数据库初始化...');

  try {
    await loadData();
    initDashboard();
    initProductMatrix();
    initCoverageAnalysis();
    initRankings();
    initTimeline();
    bindEvents();
    console.log('✅ 初始化完成');
  } catch (error) {
    console.error('初始化失败:', error);
    showError('数据加载失败: ' + error.message);
  }
});

/**
 * 加载分析数据
 */
async function loadData() {
  const response = await fetch('assets/data/analysis-data.json');
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }
  analysisData = await response.json();
  console.log('📊 数据加载完成:', {
    products: Object.keys(analysisData.productMatrix).length,
    reports: analysisData.summary.totalReports,
    generatedAt: analysisData.generatedAt
  });
}

/**
 * 初始化仪表盘
 */
function initDashboard() {
  const summary = analysisData.summary;

  // 统计卡片
  document.getElementById('totalProducts').textContent = summary.totalProducts;
  document.getElementById('totalReports').textContent = summary.totalReports;
  document.getElementById('electricalCount').textContent = summary.byType['电性能'] || 0;

  // 计算平均试验覆盖度
  const coverage = analysisData.coverageAnalysis;
  const avgCoverage = Object.values(coverage).reduce((sum, p) => sum + p.coverageRate, 0) / Object.keys(coverage).length;
  document.getElementById('avgCoverage').textContent = avgCoverage.toFixed(0) + '%';

  // 更新时间
  document.getElementById('lastUpdated').textContent =
    new Date(analysisData.generatedAt).toLocaleString('zh-CN');
}

/**
 * 初始化产品矩阵表格
 */
function initProductMatrix() {
  const matrix = analysisData.productMatrix;
  const tbody = document.getElementById('matrixTableBody');
  tbody.innerHTML = '';

  const stages = ['ECV', 'PV', 'DV', 'SOP'];

  Object.entries(matrix).forEach(([model, data]) => {
    const row = document.createElement('tr');

    // 计算总报告数
    const totalReports = stages.reduce((sum, stage) =>
      sum + (data.stages[stage]?.reportCount || 0), 0);

    // 型号列
    let html = `<td><strong>${model}</strong></td>`;

    // 各阶段列
    stages.forEach(stage => {
      const stageData = data.stages[stage];
      if (stageData && stageData.hasData) {
        const testTypes = stageData.testTypes.map(t =>
          `<span class="test-tag ${getTestTypeClass(t)}">${t}</span>`
        ).join(' ');
        html += `
          <td class="has-data">
            <div class="stage-info">
              <span class="report-count">${stageData.reportCount}份</span>
              <div class="test-types">${testTypes}</div>
              <span class="latest-date">${stageData.latestReport || ''}</span>
            </div>
          </td>
        `;
      } else {
        html += `<td class="no-data">-</td>`;
      }
    });

    // 总计列
    html += `<td><strong>${totalReports}</strong></td>`;

    row.innerHTML = html;
    tbody.appendChild(row);
  });
}

/**
 * 获取试验类型样式类
 */
function getTestTypeClass(type) {
  const map = {
    '电性能': 'electrical',
    '耐久性': 'endurance',
    '环境试验': 'environment',
    '腐蚀': 'corrosion',
    '机械': 'mechanical'
  };
  return map[type] || 'default';
}

/**
 * 初始化试验覆盖度分析
 */
function initCoverageAnalysis() {
  const coverage = analysisData.coverageAnalysis;
  const products = Object.values(coverage);

  // 按覆盖度排序
  products.sort((a, b) => b.coverageRate - a.coverageRate);

  // 覆盖度分布图
  const chart = echarts.init(document.getElementById('coverageChart'));
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: function(params) {
        const p = params[0];
        const data = products[p.dataIndex];
        return `${p.name}<br/>覆盖率: ${p.value}%<br/>缺失: ${data.missingTests.join(', ') || '无'}`;
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: products.map(p => p.model),
      axisLabel: { color: '#94a3b8', fontSize: 12 },
      axisLine: { lineStyle: { color: '#475569' } }
    },
    yAxis: {
      type: 'value',
      max: 100,
      axisLabel: { color: '#94a3b8', formatter: '{value}%' },
      axisLine: { lineStyle: { color: '#475569' } },
      splitLine: { lineStyle: { color: '#334155' } }
    },
    series: [{
      type: 'bar',
      data: products.map(p => ({
        value: p.coverageRate,
        itemStyle: {
          color: p.coverageRate >= 80 ? '#10b981' :
                 p.coverageRate >= 50 ? '#f59e0b' : '#ef4444'
        }
      })),
      barWidth: '60%',
      label: {
        show: true,
        position: 'top',
        formatter: '{c}%',
        color: '#f8fafc',
        fontSize: 11
      }
    }]
  };
  chart.setOption(option);
  window.addEventListener('resize', () => chart.resize());

  // 覆盖度详情表格
  const tbody = document.getElementById('coverageTableBody');
  tbody.innerHTML = products.map(p => {
    const typeCells = ['电性能', '耐久性', '环境试验', '腐蚀', '机械'].map(type => {
      const hasTest = p.byType[type]?.hasTest;
      return `<td class="${hasTest ? 'has-test' : 'no-test'}">${hasTest ? '✓' : '✗'}</td>`;
    }).join('');

    return `
      <tr>
        <td><strong>${p.model}</strong></td>
        <td>${p.stage || '-'}</td>
        <td>${p.totalReports}</td>
        ${typeCells}
        <td><strong class="coverage-${p.coverageRate >= 80 ? 'high' : p.coverageRate >= 50 ? 'medium' : 'low'}">${p.coverageRate}%</strong></td>
        <td>${p.missingTests.join(', ') || '<span class="complete">完整</span>'}</td>
      </tr>
    `;
  }).join('');
}

/**
 * 初始化排行榜
 */
function initRankings() {
  const rankings = analysisData.rankings;

  // 报告数量排行
  renderRankingChart('reportRankingChart', rankings.byReportCount, 'count', '报告数量');

  // 试验覆盖度排行
  renderRankingChart('coverageRankingChart', rankings.byTestCoverage, 'coverageScore', '覆盖度评分');

  // 阶段进度排行
  renderRankingChart('stageRankingChart', rankings.byStageProgress, 'stageScore', '阶段进度');
}

/**
 * 渲染排行榜图表
 */
function renderRankingChart(chartId, data, valueKey, label) {
  const chart = echarts.init(document.getElementById(chartId));
  const topData = data.slice(0, 5).reverse();

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    grid: {
      left: '3%',
      right: '15%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      axisLabel: { color: '#94a3b8' },
      axisLine: { lineStyle: { color: '#475569' } },
      splitLine: { lineStyle: { color: '#334155' } }
    },
    yAxis: {
      type: 'category',
      data: topData.map(p => p.model),
      axisLabel: { color: '#94a3b8' },
      axisLine: { lineStyle: { color: '#475569' } }
    },
    series: [{
      type: 'bar',
      data: topData.map((p, i) => ({
        value: p[valueKey],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#3b82f6' },
            { offset: 1, color: '#60a5fa' }
          ])
        }
      })),
      barWidth: '60%',
      label: {
        show: true,
        position: 'right',
        formatter: function(params) {
          const item = topData[params.dataIndex];
          if (valueKey === 'stageScore') {
            return item.stage;
          }
          return params.value;
        },
        color: '#f8fafc'
      }
    }]
  };

  chart.setOption(option);
  window.addEventListener('resize', () => chart.resize());
}

/**
 * 初始化演进时间线
 */
function initTimeline() {
  const timeline = analysisData.evolutionTimeline;
  const container = document.getElementById('timelineContainer');

  Object.entries(timeline).forEach(([model, data]) => {
    const section = document.createElement('div');
    section.className = 'timeline-section';

    // 按试验类型分组
    const byType = {};
    data.milestones.forEach(m => {
      if (!byType[m.testType]) byType[m.testType] = [];
      byType[m.testType].push(m);
    });

    let milestonesHtml = Object.entries(byType).map(([type, items]) => {
      const itemsHtml = items.map(m => `
        <div class="timeline-item">
          <span class="timeline-date">${m.date || '未知日期'}</span>
          <span class="timeline-type">${m.testSubtype || type}</span>
          <span class="timeline-result ${m.result === '通过' ? 'pass' : m.result === '不通过' ? 'fail' : ''}">${m.result || '待定'}</span>
        </div>
      `).join('');

      return `
        <div class="timeline-group">
          <h5>${type}</h5>
          <div class="timeline-items">${itemsHtml}</div>
        </div>
      `;
    }).join('');

    section.innerHTML = `
      <h4>${model}</h4>
      <div class="timeline-content">${milestonesHtml}</div>
    `;

    container.appendChild(section);
  });
}

/**
 * 绑定事件
 */
function bindEvents() {
  // 导航切换
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = link.getAttribute('href').substring(1);
      switchView(target);

      document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    });
  });

  // 标签切换
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tabGroup = btn.closest('.tabs');
      tabGroup.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });
}

/**
 * 切换视图
 */
function switchView(view) {
  document.querySelectorAll('.view-section').forEach(section => {
    section.classList.remove('active');
  });

  const target = document.getElementById(view + 'Section');
  if (target) {
    target.classList.add('active');
    currentView = view;
  }
}

/**
 * 导出数据
 */
function exportData() {
  const dataStr = JSON.stringify(analysisData, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `obc-analysis-${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * 显示错误
 */
function showError(message) {
  const container = document.querySelector('.container');
  const error = document.createElement('div');
  error.className = 'error-message';
  error.textContent = message;
  container.insertBefore(error, container.firstChild);
}
