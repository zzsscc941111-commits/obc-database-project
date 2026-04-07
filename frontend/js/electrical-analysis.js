/**
 * 电性能数据分析模块
 * 展示从PDF测试报告中提取的真实数据价值
 */

// 全局数据存储
let electricalData = null;
let currentProductIndex = 0;

// 颜色配置
const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

// 初始化
document.addEventListener('DOMContentLoaded', async () => {
  console.log('🔋 电性能数据分析初始化...');

  try {
    await loadElectricalData();
    renderValueInsights();
    renderDashboard();
    renderProductTabs();
    initEfficiencyChart();
    initPowerFactorChart();
    initTHDChart();
    initVoltageEffChart();
    initPowerChart();
    renderComparisonTable();
    renderExtractionDetails();
    updateTimestamp();
    console.log('✅ 电性能分析初始化完成');
  } catch (error) {
    console.error('初始化失败:', error);
    showError('数据加载失败: ' + error.message);
  }
});

/**
 * 加载电性能数据
 */
async function loadElectricalData() {
  // 优先加载OCR v4数据
  try {
    const response = await fetch('assets/data/electrical-data-v4.json');
    if (response.ok) {
      electricalData = await response.json();
      console.log('📊 OCR v4电性能数据加载完成:', {
        products: electricalData.metadata.totalReports,
        quality: electricalData.metadata.dataQuality,
        generatedAt: electricalData.metadata.generatedAt,
        version: electricalData.metadata.version
      });
      return;
    }
  } catch (e) {
    console.log('OCR v4数据加载失败，回退到v3数据');
  }

  // 回退到v3数据
  const response = await fetch('assets/data/electrical-data.json');
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }
  electricalData = await response.json();
  console.log('📊 电性能数据加载完成(v3):', {
    products: electricalData.metadata.totalReports,
    quality: electricalData.metadata.dataQuality,
    generatedAt: electricalData.metadata.generatedAt
  });
}

/**
 * 渲染数据价值洞察
 */
function renderValueInsights() {
  const products = electricalData.products;

  // 计算统计值
  const totalTestPoints = products.reduce((sum, p) => sum + (p.efficiency.dataPoints || 0), 0);
  const productsWithPeakEff = products.filter(p => p.efficiency.peakEfficiency);
  const avgEfficiency = productsWithPeakEff.length > 0
    ? productsWithPeakEff.reduce((sum, p) => sum + (p.efficiency.peakEfficiency || 0), 0) / productsWithPeakEff.length
    : 0;

  const productsWithEffCurve = products.filter(p => p.dataQuality.hasEfficiencyCurve).length;
  const dataCompleteness = Math.round(
    products.reduce((sum, p) => sum + (p.dataQuality.completeness || 0), 0) / products.length
  );

  const insights = [
    {
      number: products.length,
      label: '产品型号',
      desc: '已分析电性能报告'
    },
    {
      number: totalTestPoints,
      label: '效率测试点',
      desc: '负载-效率数据点'
    },
    {
      number: avgEfficiency.toFixed(1) + '%',
      label: '平均峰值效率',
      desc: '产品性能指标'
    },
    {
      number: dataCompleteness + '%',
      label: '平均数据完整度',
      desc: '数据提取质量'
    },
    {
      number: productsWithEffCurve,
      label: '含效率曲线',
      desc: '可进行曲线对比'
    },
    {
      number: '24h',
      label: '分析时效',
      desc: '最新数据更新时间'
    }
  ];

  const container = document.getElementById('valueGrid');
  container.innerHTML = insights.map(item => `
    <div class="value-item">
      <div class="value-number">${item.number}</div>
      <div class="value-label">${item.label}</div>
      <div class="value-desc">${item.desc}</div>
    </div>
  `).join('');
}

/**
 * 渲染仪表板卡片
 */
function renderDashboard() {
  const products = electricalData.products;

  // 找出最佳效率
  const bestEfficiency = products.reduce((best, p) => {
    const eff = p.efficiency.peakEfficiency || 0;
    return eff > best.value ? { value: eff, product: p.productInfo.model } : best;
  }, { value: 0, product: '-' });

  // 找出最佳数据质量
  const bestQuality = products.reduce((best, p) => {
    return p.dataQuality.completeness > best.value
      ? { value: p.dataQuality.completeness, product: p.productInfo.model }
      : best;
  }, { value: 0, product: '-' });

  // 计算有THD数据的产品数
  const productsWithTHD = products.filter(p => p.dataQuality.hasTHDData).length;

  const dashboard = document.getElementById('electricalDashboard');
  dashboard.innerHTML = `
    <div class="electrical-card highlight">
      <div class="card-header">
        <div class="card-icon">🏆</div>
        <div>
          <div class="card-title">最佳峰值效率</div>
          <div class="card-value">${bestEfficiency.value || '-'}%</div>
          <div class="card-subtitle">${bestEfficiency.product}</div>
        </div>
      </div>
      <span class="efficiency-badge ${getEfficiencyClass(bestEfficiency.value)}">
        ${bestEfficiency.value >= 95 ? '优秀' : bestEfficiency.value >= 90 ? '良好' : '一般'}
      </span>
    </div>

    <div class="electrical-card">
      <div class="card-header">
        <div class="card-icon">📊</div>
        <div>
          <div class="card-title">最高数据完整度</div>
          <div class="card-value">${bestQuality.value}%</div>
          <div class="card-subtitle">${bestQuality.product}</div>
        </div>
      </div>
      <span class="efficiency-badge ${bestQuality.value >= 70 ? 'efficiency-high' : bestQuality.value >= 40 ? 'efficiency-medium' : 'efficiency-low'}">
        ${bestQuality.value >= 70 ? '高' : bestQuality.value >= 40 ? '中' : '低'}完整度
      </span>
    </div>

    <div class="electrical-card">
      <div class="card-header">
        <div class="card-icon">📈</div>
        <div>
          <div class="card-title">效率曲线覆盖</div>
          <div class="card-value">${products.filter(p => p.dataQuality.hasEfficiencyCurve).length}/${products.length}</div>
          <div class="card-subtitle">产品数量</div>
        </div>
      </div>
      <span class="efficiency-badge efficiency-high">
        ${Math.round(products.filter(p => p.dataQuality.hasEfficiencyCurve).length / products.length * 100)}% 覆盖率
      </span>
    </div>

    <div class="electrical-card">
      <div class="card-header">
        <div class="card-icon">🌊</div>
        <div>
          <div class="card-title">THD数据覆盖</div>
          <div class="card-value">${productsWithTHD}/${products.length}</div>
          <div class="card-subtitle">产品数量</div>
        </div>
      </div>
      <span class="efficiency-badge ${productsWithTHD > 0 ? 'efficiency-medium' : 'efficiency-low'}">
        ${productsWithTHD > 0 ? '部分覆盖' : '待补充'}
      </span>
    </div>
  `;
}

/**
 * 渲染产品标签
 */
function renderProductTabs() {
  const tabs = document.getElementById('productTabs');
  tabs.innerHTML = electricalData.products.map((p, index) => `
    <button class="product-tab ${index === 0 ? 'active' : ''}" data-index="${index}">
      ${p.productInfo.model}
      <span style="font-size: 11px; opacity: 0.7;">(${p.productInfo.stage})</span>
    </button>
  `).join('');

  // 绑定点击事件
  tabs.querySelectorAll('.product-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.querySelectorAll('.product-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentProductIndex = parseInt(tab.dataset.index);
      updateChartsForProduct(currentProductIndex);
    });
  });
}

/**
 * 初始化效率曲线图表
 */
function initEfficiencyChart() {
  const chart = echarts.init(document.getElementById('efficiencyChart'));

  const series = electricalData.products.map((p, index) => ({
    name: `${p.productInfo.model} (${p.productInfo.stage})`,
    type: 'line',
    smooth: true,
    symbol: 'circle',
    symbolSize: 8,
    data: p.efficiency.curve.map(point => [point.loadPercentage, point.efficiency]),
    lineStyle: { width: 3, color: COLORS[index % COLORS.length] },
    itemStyle: { color: COLORS[index % COLORS.length] },
    emphasis: {
      focus: 'series',
      lineStyle: { width: 4 }
    }
  }));

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross' },
      formatter: function(params) {
        let html = `<strong>${params[0].axisValue}% 负载</strong><br/>`;
        params.forEach(p => {
          html += `${p.marker} ${p.seriesName}: <strong>${p.value[1]}%</strong><br/>`;
        });
        return html;
      }
    },
    legend: {
      data: series.map(s => s.name),
      top: 10,
      textStyle: { color: '#94a3b8' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      name: '负载百分比 (%)',
      nameTextStyle: { color: '#94a3b8' },
      min: 0,
      max: 100,
      axisLabel: { color: '#94a3b8', formatter: '{value}%' },
      axisLine: { lineStyle: { color: '#475569' } },
      splitLine: { lineStyle: { color: '#334155' } }
    },
    yAxis: {
      type: 'value',
      name: '效率 (%)',
      nameTextStyle: { color: '#94a3b8' },
      min: 70,
      max: 100,
      axisLabel: { color: '#94a3b8', formatter: '{value}%' },
      axisLine: { lineStyle: { color: '#475569' } },
      splitLine: { lineStyle: { color: '#334155' } }
    },
    series: series
  };

  chart.setOption(option);
  window.addEventListener('resize', () => chart.resize());
}

/**
 * 初始化功率因数图表
 */
function initPowerFactorChart() {
  const chart = echarts.init(document.getElementById('powerFactorChart'));

  const productsWithPF = electricalData.products.filter(p => p.powerFactor.curve.length > 0 || p.powerFactor.at50Percent);

  if (productsWithPF.length === 0) {
    chart.setOption({
      title: {
        text: '暂无功率因数曲线数据',
        subtext: '当前报告格式未包含可直接提取的PF负载曲线\n建议：在后续报告归档时单独汇总功率因数测试表格',
        left: 'center',
        top: 'center',
        textStyle: { color: '#64748b', fontSize: 14 },
        subtextStyle: { color: '#475569', fontSize: 11, lineHeight: 16 }
      }
    });
    return;
  }

  const series = productsWithPF.map((p, index) => ({
    name: p.productInfo.model,
    type: 'line',
    smooth: true,
    data: p.powerFactor.curve.map(point => [point.loadPercentage, point.powerFactor]),
    lineStyle: { width: 2, color: COLORS[index % COLORS.length] },
    itemStyle: { color: COLORS[index % COLORS.length] }
  }));

  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: function(params) {
        let html = `<strong>${params[0].axisValue}% 负载</strong><br/>`;
        params.forEach(p => {
          html += `${p.marker} ${p.seriesName}: <strong>${p.value[1]}</strong><br/>`;
        });
        return html;
      }
    },
    legend: {
      data: series.map(s => s.name),
      textStyle: { color: '#94a3b8' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      name: '负载 (%)',
      nameTextStyle: { color: '#94a3b8' },
      min: 0,
      max: 100,
      axisLabel: { color: '#94a3b8' },
      axisLine: { lineStyle: { color: '#475569' } },
      splitLine: { lineStyle: { color: '#334155' } }
    },
    yAxis: {
      type: 'value',
      name: '功率因数',
      nameTextStyle: { color: '#94a3b8' },
      min: 0.5,
      max: 1.0,
      axisLabel: { color: '#94a3b8' },
      axisLine: { lineStyle: { color: '#475569' } },
      splitLine: { lineStyle: { color: '#334155' } }
    },
    series: series
  };

  chart.setOption(option);
  window.addEventListener('resize', () => chart.resize());
}

/**
 * 初始化THD图表
 */
function initTHDChart() {
  const chart = echarts.init(document.getElementById('thdChart'));

  const productsWithTHD = electricalData.products.filter(p => p.thd.curve.length > 0);

  if (productsWithTHD.length === 0) {
    chart.setOption({
      title: {
        text: '暂无THD谐波数据',
        subtext: 'THD数据需从谐波测试表格中提取\n当前报告中未找到结构化的负载-THD对应关系',
        left: 'center',
        top: 'center',
        textStyle: { color: '#64748b', fontSize: 14 },
        subtextStyle: { color: '#475569', fontSize: 11, lineHeight: 16 }
      }
    });
    return;
  }

  const series = productsWithTHD.map((p, index) => ({
    name: p.productInfo.model,
    type: 'bar',
    data: p.thd.curve.map(point => [point.loadPercentage, point.thd]),
    itemStyle: { color: COLORS[index % COLORS.length] }
  }));

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    legend: {
      data: series.map(s => s.name),
      textStyle: { color: '#94a3b8' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      name: '负载 (%)',
      nameTextStyle: { color: '#94a3b8' },
      axisLabel: { color: '#94a3b8' },
      axisLine: { lineStyle: { color: '#475569' } },
      splitLine: { lineStyle: { color: '#334155' } }
    },
    yAxis: {
      type: 'value',
      name: 'THD (%)',
      nameTextStyle: { color: '#94a3b8' },
      axisLabel: { color: '#94a3b8', formatter: '{value}%' },
      axisLine: { lineStyle: { color: '#475569' } },
      splitLine: { lineStyle: { color: '#334155' } }
    },
    series: series
  };

  chart.setOption(option);
  window.addEventListener('resize', () => chart.resize());
}

/**
 * 初始化电压范围对比图
 * 当没有详细的电压-效率散点数据时，退化为展示输入/输出电压范围条形图
 */
function initVoltageEffChart() {
  const chart = echarts.init(document.getElementById('voltageEffChart'));
  const products = electricalData.products;

  // 尝试先做散点图（如果有逐点数据）
  const scatterSeries = [];
  products.forEach((p, index) => {
    const testData = p.testData;
    if (testData.inputVoltage.length > 0 && testData.efficiency.length > 0) {
      const data = testData.inputVoltage.slice(0, testData.efficiency.length).map((v, i) => [
        v, testData.efficiency[i]
      ]);
      scatterSeries.push({
        name: p.productInfo.model,
        type: 'scatter',
        symbolSize: 10,
        data: data,
        itemStyle: { color: COLORS[index % COLORS.length] }
      });
    }
  });

  if (scatterSeries.length > 0) {
    chart.setOption({
      tooltip: {
        trigger: 'item',
        formatter: function(params) {
          return `${params.seriesName}<br/>输入电压: <strong>${params.value[0]}V</strong><br/>效率: <strong>${params.value[1]}%</strong>`;
        }
      },
      legend: {
        data: scatterSeries.map(s => s.name),
        textStyle: { color: '#94a3b8' }
      },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: {
        type: 'value', name: '输入电压 (VAC)', nameTextStyle: { color: '#94a3b8' },
        axisLabel: { color: '#94a3b8' }, axisLine: { lineStyle: { color: '#475569' } },
        splitLine: { lineStyle: { color: '#334155' } }
      },
      yAxis: {
        type: 'value', name: '效率 (%)', nameTextStyle: { color: '#94a3b8' },
        min: 80, max: 100, axisLabel: { color: '#94a3b8', formatter: '{value}%' },
        axisLine: { lineStyle: { color: '#475569' } }, splitLine: { lineStyle: { color: '#334155' } }
      },
      series: scatterSeries
    });
    window.addEventListener('resize', () => chart.resize());
    return;
  }

  // 退化为电压范围条形图对比
  const productsWithVoltage = products.filter(p => p.electrical.inputVoltageMin || p.electrical.outputVoltageMin);

  if (productsWithVoltage.length === 0) {
    chart.setOption({
      title: {
        text: '暂无电压范围数据',
        subtext: '未从报告中提取到输入/输出电压范围参数',
        left: 'center', top: 'center',
        textStyle: { color: '#64748b', fontSize: 14 },
        subtextStyle: { color: '#475569', fontSize: 11 }
      }
    });
    return;
  }

  const categories = productsWithVoltage.map(p => p.productInfo.model);
  const inputRanges = productsWithVoltage.map(p => [
    p.electrical.inputVoltageMin || 0,
    p.electrical.inputVoltageMax || 0
  ]);
  const outputRanges = productsWithVoltage.map(p => [
    p.electrical.outputVoltageMin || 0,
    p.electrical.outputVoltageMax || 0
  ]);

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: function(params) {
        let html = `<strong>${params[0].name}</strong><br/>`;
        params.forEach(p => {
          const vals = p.value;
          html += `${p.marker} ${p.seriesName}: <strong>${vals[0]}V ~ ${vals[1]}V</strong><br/>`;
        });
        return html;
      }
    },
    legend: {
      data: ['输入电压范围', '输出电压范围'],
      textStyle: { color: '#94a3b8' }
    },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'value', name: '电压 (V)',
      nameTextStyle: { color: '#94a3b8' },
      axisLabel: { color: '#94a3b8' },
      axisLine: { lineStyle: { color: '#475569' } },
      splitLine: { lineStyle: { color: '#334155' } }
    },
    yAxis: {
      type: 'category', data: categories,
      axisLabel: { color: '#94a3b8' },
      axisLine: { lineStyle: { color: '#475569' } }
    },
    series: [
      {
        name: '输入电压范围',
        type: 'custom',
        renderItem: function(params, api) {
          const categoryIndex = api.value(2);
          const start = api.coord([api.value(0), categoryIndex]);
          const end = api.coord([api.value(1), categoryIndex]);
          const height = api.size([0, 1])[1] * 0.25;
          return {
            type: 'rect',
            shape: { x: start[0], y: start[1] - height / 2, width: end[0] - start[0], height: height },
            style: { fill: '#3b82f6' }
          };
        },
        data: inputRanges.map((range, i) => [...range, i]),
        encode: { x: [0, 1], y: 2 }
      },
      {
        name: '输出电压范围',
        type: 'custom',
        renderItem: function(params, api) {
          const categoryIndex = api.value(2);
          const start = api.coord([api.value(0), categoryIndex]);
          const end = api.coord([api.value(1), categoryIndex]);
          const height = api.size([0, 1])[1] * 0.25;
          return {
            type: 'rect',
            shape: { x: start[0], y: start[1] + height / 2, width: end[0] - start[0], height: height },
            style: { fill: '#10b981' }
          };
        },
        data: outputRanges.map((range, i) => [...range, i]),
        encode: { x: [0, 1], y: 2 }
      }
    ]
  };

  chart.setOption(option);
  window.addEventListener('resize', () => chart.resize());
}

/**
 * 初始化功率对比图
 * 优先使用额定功率参数；如有逐点测试数据再补充输入/输出功率
 */
function initPowerChart() {
  const chart = echarts.init(document.getElementById('powerChart'));

  const products = electricalData.products;
  const categories = products.map(p => p.productInfo.model);

  // 优先使用额定功率（报告参数中提取）
  const ratedPowers = products.map(p => p.electrical.ratedPower || 0);
  const hasAnyRatedPower = ratedPowers.some(v => v > 0);

  if (hasAnyRatedPower) {
    const option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: function(params) {
          let html = `<strong>${params[0].name}</strong><br/>`;
          params.forEach(p => {
            const val = parseFloat(p.value);
            html += `${p.marker} ${p.seriesName}: <strong>${val > 0 ? val + ' kW' : '未提取'}</strong><br/>`;
          });
          return html;
        }
      },
      legend: {
        data: ['额定功率'],
        textStyle: { color: '#94a3b8' }
      },
      grid: {
        left: '3%', right: '4%', bottom: '3%', containLabel: true
      },
      xAxis: {
        type: 'category',
        data: categories,
        axisLabel: { color: '#94a3b8', rotate: 15 },
        axisLine: { lineStyle: { color: '#475569' } }
      },
      yAxis: {
        type: 'value',
        name: '功率 (kW)',
        nameTextStyle: { color: '#94a3b8' },
        axisLabel: { color: '#94a3b8' },
        axisLine: { lineStyle: { color: '#475569' } },
        splitLine: { lineStyle: { color: '#334155' } }
      },
      series: [
        {
          name: '额定功率',
          type: 'bar',
          data: ratedPowers.map(v => v > 0 ? v.toFixed(2) : 0),
          itemStyle: {
            color: function(params) {
              const val = params.value;
              return val > 0 ? '#3b82f6' : '#334155';
            }
          },
          label: {
            show: true,
            position: 'top',
            formatter: function(params) {
              return params.value > 0 ? params.value + ' kW' : '-';
            },
            color: '#f8fafc',
            fontSize: 11
          }
        }
      ]
    };
    chart.setOption(option);
    window.addEventListener('resize', () => chart.resize());
    return;
  }

  // 如果完全没有额定功率，尝试逐点计算（旧逻辑保留）
  const inputPowers = products.map(p => {
    const testData = p.testData;
    if (testData.inputVoltage.length === 0) return 0;
    const powers = testData.inputVoltage.map((v, i) => v * (testData.inputCurrent[i] || 0));
    return powers.reduce((a, b) => a + b, 0) / powers.length / 1000;
  });

  const outputPowers = products.map(p => {
    const testData = p.testData;
    if (testData.outputVoltage.length === 0) return 0;
    const powers = testData.outputVoltage.map((v, i) => v * (testData.outputCurrent[i] || 0));
    return powers.reduce((a, b) => a + b, 0) / powers.length / 1000;
  });

  const option = {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: { data: ['输入功率', '输出功率'], textStyle: { color: '#94a3b8' } },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'category', data: categories,
      axisLabel: { color: '#94a3b8', rotate: 15 },
      axisLine: { lineStyle: { color: '#475569' } }
    },
    yAxis: {
      type: 'value', name: '功率 (kW)', nameTextStyle: { color: '#94a3b8' },
      axisLabel: { color: '#94a3b8' }, axisLine: { lineStyle: { color: '#475569' } },
      splitLine: { lineStyle: { color: '#334155' } }
    },
    series: [
      { name: '输入功率', type: 'bar', data: inputPowers.map(v => v.toFixed(2)), itemStyle: { color: '#3b82f6' } },
      { name: '输出功率', type: 'bar', data: outputPowers.map(v => v.toFixed(2)), itemStyle: { color: '#10b981' } }
    ]
  };

  chart.setOption(option);
  window.addEventListener('resize', () => chart.resize());
}

/**
 * 渲染对比表格
 */
function renderComparisonTable() {
  const tbody = document.getElementById('comparisonTableBody');
  tbody.innerHTML = electricalData.products.map(p => {
    const quality = p.dataQuality.completeness;
    const qualityClass = quality >= 70 ? 'quality-high' : quality >= 40 ? 'quality-medium' : 'quality-low';
    const qualityText = quality >= 70 ? '高' : quality >= 40 ? '中' : '低';

    return `
      <tr>
        <td class="product-cell">
          <div class="product-model">${p.productInfo.model}</div>
          <div class="product-stage">${p.productInfo.stage} | ${p.productInfo.project}</div>
        </td>
        <td><span class="test-tag electrical">${p.productInfo.stage}</span></td>
        <td>
          <span class="data-quality-indicator ${qualityClass}">
            <span class="quality-dot"></span>
            ${quality}% (${qualityText})
          </span>
        </td>
        <td><strong>${p.efficiency.peakEfficiency || '-'}%</strong></td>
        <td>${p.efficiency.halfLoadEfficiency || '-'}%</td>
        <td>${p.electrical.inputVoltageMin || '-'} ~ ${p.electrical.inputVoltageMax || '-'} V</td>
        <td>${p.electrical.outputVoltageMin || '-'} ~ ${p.electrical.outputVoltageMax || '-'} V</td>
        <td>${p.electrical.ratedPower || '-'} kW</td>
        <td>${p.electrical.maxCurrent || '-'} A</td>
      </tr>
    `;
  }).join('');
}

/**
 * 渲染数据提取详情
 */
function renderExtractionDetails() {
  const meta = electricalData.metadata;
  const products = electricalData.products;

  const details = [
    { label: '数据版本', value: meta.version },
    { label: '生成时间', value: new Date(meta.generatedAt).toLocaleString('zh-CN') },
    { label: '分析报告总数', value: meta.totalReports + ' 份' },
    { label: '高完整度数据', value: meta.dataQuality.high + ' 份', class: 'success' },
    { label: '中完整度数据', value: meta.dataQuality.medium + ' 份', class: 'warning' },
    { label: '低完整度数据', value: meta.dataQuality.low + ' 份', class: 'error' },
    { label: '含效率曲线', value: products.filter(p => p.dataQuality.hasEfficiencyCurve).length + ' 份' },
    { label: '含功率因数', value: products.filter(p => p.dataQuality.hasPowerFactorData).length + ' 份' },
    { label: '含THD数据', value: products.filter(p => p.dataQuality.hasTHDData).length + ' 份' },
    { label: '数据描述', value: meta.description }
  ];

  const container = document.getElementById('extractionDetails');
  container.innerHTML = details.map(d => `
    <li class="detail-item">
      <span class="detail-label">${d.label}</span>
      <span class="detail-value ${d.class || ''}">${d.value}</span>
    </li>
  `).join('');
}

/**
 * 更新选中产品的图表
 */
function updateChartsForProduct(index) {
  const product = electricalData.products[index];
  console.log(`切换到产品: ${product.productInfo.model}`);
  // 可以在这里添加更多针对单个产品的图表更新逻辑
}

/**
 * 获取效率等级样式
 */
function getEfficiencyClass(value) {
  if (value >= 95) return 'efficiency-high';
  if (value >= 90) return 'efficiency-medium';
  return 'efficiency-low';
}

/**
 * 更新时间戳
 */
function updateTimestamp() {
  document.getElementById('lastUpdated').textContent =
    new Date(electricalData.metadata.generatedAt).toLocaleString('zh-CN');
}

/**
 * 显示错误
 */
function showError(message) {
  const container = document.querySelector('.container');
  const error = document.createElement('div');
  error.className = 'error-message';
  error.style.cssText = 'background: #ef4444; color: white; padding: 15px; border-radius: 8px; margin-bottom: 20px;';
  error.textContent = message;
  container.insertBefore(error, container.firstChild);
}
