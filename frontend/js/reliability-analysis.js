/**
 * 可靠性数据分析模块
 * 展示环境、耐久、腐蚀三类测试报告的数据价值
 */

let reliabilityData = null;

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

document.addEventListener('DOMContentLoaded', async () => {
  console.log('🛡️ 可靠性数据分析初始化...');
  try {
    await loadData();
    renderValueInsights();
    initTabs();
    renderEnvTab();
    updateTimestamp();
    console.log('✅ 可靠性分析初始化完成');
  } catch (error) {
    console.error('初始化失败:', error);
    showError('数据加载失败: ' + error.message);
  }
});

async function loadData() {
  const response = await fetch('assets/data/reliability-data.json');
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  reliabilityData = await response.json();
  console.log('📊 可靠性数据加载完成:', reliabilityData.metadata);
}

function updateTimestamp() {
  document.getElementById('lastUpdated').textContent =
    new Date(reliabilityData.metadata.generatedAt).toLocaleString('zh-CN');
}

function renderValueInsights() {
  const s = reliabilityData.summary;
  const insights = [
    { number: s.environmentalReports, label: '环境试验', desc: '温湿度/振动/绝缘等' },
    { number: s.enduranceReports, label: '耐久试验', desc: 'OBC/DCDC长周期耐久' },
    { number: s.corrosionReports, label: '腐蚀试验', desc: '加速腐蚀/盐雾/混合气体' },
    { number: s.totalEnduranceHours + 'h', label: '累计耐久时长', desc: '单份OBC耐久报告' },
    { number: s.totalCorrosionWeeks + '周', label: '累计腐蚀时长', desc: '单份加速腐蚀报告' },
    { number: s.passRate, label: '合格率', desc: '已解析报告的判定结果' }
  ];
  const container = document.getElementById('valueGrid');
  container.innerHTML = insights.map(item => `
    <div class="value-item">
      <div class="value-number" style="color: #10b981;">${item.number}</div>
      <div class="value-label">${item.label}</div>
      <div class="value-desc">${item.desc}</div>
    </div>
  `).join('');
}

function initTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const tab = btn.dataset.tab;
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      document.getElementById(tab + 'Tab').classList.add('active');
      // 延迟渲染/resize，确保容器已可见
      if (tab === 'env') setTimeout(() => envChart && envChart.resize(), 50);
      if (tab === 'endurance') setTimeout(() => {
        if (!enduranceChart) renderEnduranceTab();
        else enduranceChart.resize();
      }, 50);
      if (tab === 'corrosion') setTimeout(() => {
        if (!corrosionChart) renderCorrosionTab();
        else corrosionChart.resize();
      }, 50);
    });
  });
}

// =================== 环境可靠性 Tab ===================
let envChart = null;

function renderEnvTab() {
  const rep = reliabilityData.environmental.reports[0];
  const cond = rep.conditions;

  // 信息卡片
  const grid = document.getElementById('envInfoGrid');
  grid.innerHTML = `
    <div class="info-card">
      <div class="info-label">温湿度组合循环</div>
      <div class="info-value">${cond.temperatureHumidityCycle.upperTemp}℃ / ${cond.temperatureHumidityCycle.upperHumidity}%RH</div>
      <div class="info-desc">下限 ${cond.temperatureHumidityCycle.lowerTemp}℃，共 ${cond.temperatureHumidityCycle.totalCycles} 个循环</div>
    </div>
    <div class="info-card orange">
      <div class="info-label">稳态湿热</div>
      <div class="info-value">${cond.steadyHumidity.temperature}℃ / ${cond.steadyHumidity.humidity}%RH</div>
      <div class="info-desc">持续 ${cond.steadyHumidity.durationDays} 天 | 样品功能状态 A 级</div>
    </div>
    <div class="info-card blue">
      <div class="info-label">样品与接地保护</div>
      <div class="info-value">${rep.sampleCount} 台样品</div>
      <div class="info-desc">每台 ${rep.groundingTestPointsPerSample} 个接地点电阻测试 | 全部符合</div>
    </div>
  `;

  // 条件表格
  const tbody = document.querySelector('#envConditionTable tbody');
  tbody.innerHTML = `
    <tr>
      <td class="left">温度湿度组合循环</td>
      <td>${cond.temperatureHumidityCycle.upperTemp}℃</td>
      <td>${cond.temperatureHumidityCycle.upperHumidity}%RH</td>
      <td>${cond.temperatureHumidityCycle.lowerTemp}℃</td>
      <td>${cond.temperatureHumidityCycle.totalCycles} 循环</td>
      <td><span class="badge badge-pass">符合 A 级</span></td>
    </tr>
    <tr>
      <td class="left">稳态湿热</td>
      <td>${cond.steadyHumidity.temperature}℃</td>
      <td>${cond.steadyHumidity.humidity}%RH</td>
      <td>-</td>
      <td>${cond.steadyHumidity.durationDays} 天</td>
      <td><span class="badge badge-pass">符合 A 级</span></td>
    </tr>
    <tr>
      <td class="left">低温工作试验</td>
      <td>-</td>
      <td>-</td>
      <td>低于下限</td>
      <td>满载 5min</td>
      <td><span class="badge badge-pass">符合 A 级</span></td>
    </tr>
  `;

  // ECharts：试验项目结果柱状图
  envChart = echarts.init(document.getElementById('envChart'));
  const items = rep.testItems;
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: function(params) {
        const p = params[0];
        const item = items[p.dataIndex];
        return `${item.name}<br/>结果: <strong>${item.result}</strong><br/>等级: <strong>${item.grade}</strong>`;
      }
    },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'category',
      data: items.map(i => i.name),
      axisLabel: { color: '#94a3b8', rotate: 20, fontSize: 11 },
      axisLine: { lineStyle: { color: '#475569' } }
    },
    yAxis: {
      type: 'value',
      name: '项目数',
      nameTextStyle: { color: '#94a3b8' },
      axisLabel: { color: '#94a3b8' },
      axisLine: { lineStyle: { color: '#475569' } },
      splitLine: { lineStyle: { color: '#334155' } }
    },
    series: [{
      type: 'bar',
      data: items.map(() => 1),
      itemStyle: { color: '#10b981', borderRadius: [4, 4, 0, 0] },
      label: {
        show: true,
        position: 'top',
        formatter: function(params) {
          return items[params.dataIndex].grade;
        },
        color: '#10b981',
        fontSize: 12,
        fontWeight: 'bold'
      }
    }]
  };
  envChart.setOption(option);
  window.addEventListener('resize', () => envChart && envChart.resize());
}

// =================== 耐久性 Tab ===================
let enduranceChart = null;

function renderEnduranceTab() {
  const rep = reliabilityData.endurance.reports[0];
  const p = rep.parameters;

  // 信息卡片
  const grid = document.getElementById('enduranceInfoGrid');
  grid.innerHTML = `
    <div class="info-card">
      <div class="info-label">总测试时长</div>
      <div class="info-value">${p.totalDurationHours} h</div>
      <div class="info-desc">约 ${(p.totalDurationHours / 24).toFixed(1)} 天持续运行</div>
    </div>
    <div class="info-card orange">
      <div class="info-label">循环参数</div>
      <div class="info-value">${p.cyclesPerCondition} × ${p.conditionCount}</div>
      <div class="info-desc">每条件 ${p.cyclesPerCondition} 循环，共 ${p.conditionCount} 组条件</div>
    </div>
    <div class="info-card blue">
      <div class="info-label">样品数量</div>
      <div class="info-value">${p.sampleCount} 台</div>
      <div class="info-desc">F2前后测试 + F3中间检查全覆盖</div>
    </div>
  `;

  // 参数表格
  const ptbody = document.querySelector('#enduranceParamTable tbody');
  ptbody.innerHTML = rep.parameterTable.map(row => `
    <tr>
      <td class="left">${row.mode}</td>
      <td>${row.voltage || '-'}</td>
      <td>${row.frequency || '-'}</td>
      <td>${row.power || '-'}</td>
      <td>${row.duration || '-'}</td>
      <td>${row.current || '-'}</td>
      <td>${row.maxCurrent || '-'}</td>
      <td>${row.cycles || '-'}</td>
    </tr>
  `).join('');

  // 甘特图
  enduranceChart = echarts.init(document.getElementById('enduranceTimelineChart'));
  const schedule = rep.schedule;
  const categories = schedule.map(s => s.phase);
  const minDate = new Date('2024-07-20').getTime();
  const maxDate = new Date('2024-10-28').getTime();

  const option = {
    tooltip: {
      formatter: function(params) {
        const s = schedule[params.dataIndex];
        return `${s.phase}<br/>${s.start} ~ ${s.end}<br/>持续 <strong>${s.days} 天</strong>`;
      }
    },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'time',
      min: minDate,
      max: maxDate,
      axisLabel: { color: '#94a3b8', formatter: '{MM}-{dd}' },
      axisLine: { lineStyle: { color: '#475569' } },
      splitLine: { lineStyle: { color: '#334155' } }
    },
    yAxis: {
      type: 'category',
      data: categories,
      axisLabel: { color: '#94a3b8' },
      axisLine: { lineStyle: { color: '#475569' } },
      splitLine: { lineStyle: { color: '#334155' } }
    },
    series: [{
      type: 'custom',
      renderItem: function(params, api) {
        const categoryIndex = api.value(0);
        const start = api.coord([api.value(1), categoryIndex]);
        const end = api.coord([api.value(2), categoryIndex]);
        const height = api.size([0, 1])[1] * 0.5;
        return {
          type: 'rect',
          shape: { x: start[0], y: start[1] - height / 2, width: end[0] - start[0], height: height },
          style: { fill: '#3b82f6', borderRadius: 4 }
        };
      },
      data: schedule.map((s, i) => [i, new Date(s.start).getTime(), new Date(s.end).getTime()]),
      encode: { x: [1, 2], y: 0 }
    }]
  };
  enduranceChart.setOption(option);
  window.addEventListener('resize', () => enduranceChart && enduranceChart.resize());
}

// =================== 腐蚀 Tab ===================
let corrosionChart = null;

function renderCorrosionTab() {
  const rep = reliabilityData.corrosion.reports[0];

  // 信息卡片
  const grid = document.getElementById('corrosionInfoGrid');
  grid.innerHTML = `
    <div class="info-card">
      <div class="info-label">试验周期</div>
      <div class="info-value">${rep.durationWeeks} 周</div>
      <div class="info-desc">2024-07-22 至 2024-09-06</div>
    </div>
    <div class="info-card orange">
      <div class="info-label">试验方法</div>
      <div class="info-value" style="font-size: 14px;">${rep.testMethodStandard}</div>
      <div class="info-desc">判定依据：${rep.judgmentStandard}</div>
    </div>
    <div class="info-card blue">
      <div class="info-label">外协实验室</div>
      <div class="info-value" style="font-size: 14px;">必维诚硕</div>
      <div class="info-desc">上海有限公司 | 3台样品全部符合</div>
    </div>
  `;

  // 样品结果表格
  const rtbody = document.querySelector('#corrosionResultTable tbody');
  rtbody.innerHTML = rep.sampleResults.map(r => `
    <tr>
      <td><strong>${r.sample}</strong></td>
      <td>${rep.judgmentStandard}</td>
      <td><span class="badge badge-pass">${r.result}</span></td>
    </tr>
  `).join('');

  // 周进度图（用条形图）
  corrosionChart = echarts.init(document.getElementById('corrosionChart'));
  const weeks = rep.schedule;
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: function(params) {
        const w = weeks[params[0].dataIndex];
        return `第 ${w.week} 周<br/>${w.period}<br/>${w.phase}`;
      }
    },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'value',
      max: 6,
      axisLabel: { color: '#94a3b8', formatter: '第 {value} 周' },
      axisLine: { lineStyle: { color: '#475569' } },
      splitLine: { lineStyle: { color: '#334155' } }
    },
    yAxis: {
      type: 'category',
      data: weeks.map(w => `Week ${w.week}`),
      axisLabel: { color: '#94a3b8' },
      axisLine: { lineStyle: { color: '#475569' } },
      splitLine: { lineStyle: { color: '#334155' } }
    },
    series: [{
      type: 'bar',
      data: weeks.map(() => 1),
      itemStyle: {
        color: new echarts.graphic.LinearGradient(1, 0, 0, 0, [
          { offset: 0, color: '#10b981' },
          { offset: 1, color: '#059669' }
        ]),
        borderRadius: [0, 4, 4, 0]
      },
      label: {
        show: true,
        position: 'right',
        formatter: function(params) {
          const w = weeks[params.dataIndex];
          return w.period;
        },
        color: '#94a3b8',
        fontSize: 11
      }
    }]
  };
  corrosionChart.setOption(option);
  window.addEventListener('resize', () => corrosionChart && corrosionChart.resize());
}

function showError(message) {
  const container = document.querySelector('.container');
  const error = document.createElement('div');
  error.className = 'error-message';
  error.style.cssText = 'background: #ef4444; color: white; padding: 15px; border-radius: 8px; margin-bottom: 20px;';
  error.textContent = message;
  container.insertBefore(error, container.firstChild);
}
