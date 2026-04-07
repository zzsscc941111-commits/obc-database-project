/**
 * OBC数据库多维数据可视化
 * 基于46份测试报告深度挖掘
 */

// 全局数据配置
const OBCData = {
    // 1. 国别波形风险分析
    waveformRisk: {
        countries: ['南美-D', '智利', '俄罗斯', '泰国', '墨西哥', '印度-C', '泰国-A', '印度-D', '韩国-釜山'],
        gradeA: [0, 0, 0, 0, 0, 20, 20, 20, 50],
        gradeB: [100, 100, 100, 100, 100, 80, 80, 80, 50],
        gradeC: [0, 0, 0, 0, 0, 0, 0, 0, 0],
        riskLevel: ['medium', 'medium', 'medium', 'medium', 'medium', 'medium', 'medium', 'medium', 'low'],
        productComparison: {
            NCE13: { A: 80, B: 20, C: 0 },
            NCE21: { A: 5.6, B: 94.4, C: 0 },
            NCE16: { A: 0, B: 100, C: 0 }
        }
    },

    // 2. 满载放电死亡时间轴
    lifetimeDeathAxis: {
        projects: ['NCE11', 'NCE13', 'NCE21', 'NCE22'],
        hours: [1000, 800, 647, 647],
        faultCodes: ['-', '-', '552+95极限探底', 'obcfltflg1硬件保护'],
        testConditions: '85℃环温 / 62℃水温 / 100%负载',
        industryBaseline: 600
    },

    // 3. 振动与气密性关联
    vibrationSealing: {
        vibrationLevel: 28.7,
        unit: 'm/s²',
        samples: [
            { id: '1#', leakage: 1.67 },
            { id: '2#', leakage: 0.99 },
            { id: '3#', leakage: 0.28 }
        ],
        industryAverage: 5.0,
        bestLeakage: 0.28,
        redundancy: 94.4
    },

    // 4. 功率平台演进
    powerEvolution: {
        generations: [
            { name: 'NCE11', power: 3.6, cycles: 30000, efficiency: null },
            { name: 'NCE13', power: 6.6, cycles: 50000, efficiency: null },
            { name: 'NCE16', power: 6.6, cycles: null, efficiency: null },
            { name: 'NCE21', power: 20.6, cycles: 100000, efficiency: 95.61 },
            { name: 'NCE22', power: 20.6, cycles: null, efficiency: null }
        ]
    },

    // 5. 绝缘电阻退化曲线
    insulationDegradation: {
        cycles: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18],
        hvacPe: [31.7, 4.3, 6.2, 2.9, 8.8, 6.4, null, null, null, null, null, null, null, null, null, null, null, 1.5],
        hvdcHvac: [5.2, 5.1, 13.0, 6.1, 9.0, 11.2, null, null, null, null, null, null, null, null, null, null, null, null],
        hcdcPe: [1.5, 3.57, 4.9, 8.9, 0.098, 18.0, null, null, null, null, null, null, null, null, null, null, null, 1.5],
        cliffPoints: [2, 5, 7, 9, 18],
        thresholds: {
            warning: 10,
            danger: 5,
            failure: 1
        }
    },

    // 6. 样机离散度
    sampleVariance: {
        reportId: 'QA24XX1XR9531',
        sampleCount: 6,
        parameters: [
            {
                name: '交流输入端与壳体间绝缘电阻',
                unit: 'MΩ',
                values: { '1#': 848, '2#': 627, '3#': 796, '4#': 675, '5#': 930, '6#': 609 },
                mean: 747.5,
                stdDev: 118.83,
                cv: 15.9,
                range: 321
            },
            {
                name: '高压直流输出端与壳体间绝缘电阻',
                unit: 'MΩ',
                values: { '1#': 856, '2#': 598, '3#': 751, '4#': 511, '5#': 773, '6#': 572 },
                mean: 676.83,
                stdDev: 123.53,
                cv: 18.25,
                range: 345
            },
            {
                name: '交流输入端与高压输出端间绝缘电阻',
                unit: 'GΩ',
                values: { '1#': 1.86, '2#': 1.27, '3#': 1.83, '4#': 1.18, '5#': 2.12, '6#': 1.25 },
                mean: 1.59,
                stdDev: 0.36,
                cv: 22.96,
                range: 0.94
            }
        ]
    },

    // 7. 腐蚀测试性能衰减
    corrosionTest: {
        reportId: 'QA24XX1XR6682',
        project: 'NCE13',
        testConditions: {
            gases: {
                'SO2': '25±5 ppm',
                'H2S': '5±2 ppm',
                'NO2': '5±2 ppm',
                'Cl2': '1±0.5 ppm'
            },
            duration: '21天',
            temperature: '85℃',
            preAging: '24h'
        },
        results: {
            outputPower: 20.41,
            dcdcPower: 2.98,
            status: 'A级',
            appearance: '无明显异常'
        }
    },

    // 8. 开关循环故障分析
    switchingFaults: {
        projects: [
            { name: 'NCE11', targetCycles: 30000, actualCycles: 30, faultCode: null },
            { name: 'NCE13', targetCycles: 50000, actualCycles: 5000, faultCode: null },
            { name: 'NCE21', targetCycles: 100000, actualCycles: 7000, faultCode: 'obcfltflg1' },
            { name: 'NCE22', targetCycles: 5000, actualCycles: 24, faultCode: null }
        ],
        faultDetails: {
            obcfltflg1: {
                description: 'OBC硬件保护触发',
                trigger: '功率器件过流/过温保护',
                occurrence: '4,300-7,000次循环',
                severity: '高'
            }
        }
    }
};

// 图表初始化函数
function initCharts() {
    initWaveformRiskChart();
    initLifetimeDeathAxisChart();
    initVibrationSealingChart();
    initPowerEvolutionChart();
    initInsulationDegradationChart();
    initSampleVarianceChart();
    initCorrosionTestChart();
    initSwitchingFaultChart();
}

// 1. 国别波形风险热力图
function initWaveformRiskChart() {
    const ctx = document.getElementById('waveformRiskChart');
    if (!ctx) return;

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: OBCData.waveformRisk.countries,
            datasets: [
                {
                    label: 'A级 (正常)',
                    data: OBCData.waveformRisk.gradeA,
                    backgroundColor: 'rgba(39, 174, 96, 0.8)',
                    borderColor: 'rgba(39, 174, 96, 1)',
                    borderWidth: 2
                },
                {
                    label: 'B级 (降额)',
                    data: OBCData.waveformRisk.gradeB,
                    backgroundColor: 'rgba(243, 156, 18, 0.8)',
                    borderColor: 'rgba(243, 156, 18, 1)',
                    borderWidth: 2
                },
                {
                    label: 'C级 (异常)',
                    data: OBCData.waveformRisk.gradeC,
                    backgroundColor: 'rgba(231, 76, 60, 0.8)',
                    borderColor: 'rgba(231, 76, 60, 1)',
                    borderWidth: 2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: '38种国别波形适应性风险分布',
                    font: { size: 18, weight: 'bold' }
                },
                legend: {
                    position: 'top',
                    labels: { font: { size: 12 } }
                }
            },
            scales: {
                x: {
                    stacked: true,
                    ticks: { font: { size: 11 } }
                },
                y: {
                    stacked: true,
                    max: 100,
                    title: {
                        display: true,
                        text: '占比 (%)'
                    }
                }
            }
        }
    });
}

// 2. 满载放电死亡时间轴
function initLifetimeDeathAxisChart() {
    const ctx = document.getElementById('lifetimeDeathAxisChart');
    if (!ctx) return;

    const data = OBCData.lifetimeDeathAxis;

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.projects,
            datasets: [{
                label: '满载放电寿命 (小时)',
                data: data.hours,
                backgroundColor: [
                    'rgba(39, 174, 96, 0.8)',
                    'rgba(52, 152, 219, 0.8)',
                    'rgba(192, 57, 43, 0.8)',
                    'rgba(230, 126, 34, 0.8)'
                ],
                borderColor: [
                    'rgba(39, 174, 96, 1)',
                    'rgba(52, 152, 219, 1)',
                    'rgba(192, 57, 43, 1)',
                    'rgba(230, 126, 34, 1)'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: '5项目满载放电"死亡时间轴"',
                    font: { size: 18, weight: 'bold' }
                },
                legend: { display: false },
                annotation: {
                    annotations: {
                        line1: {
                            type: 'line',
                            yMin: data.industryBaseline,
                            yMax: data.industryBaseline,
                            borderColor: 'rgba(231, 76, 60, 0.8)',
                            borderWidth: 2,
                            borderDash: [6, 6],
                            label: {
                                content: '行业基准线 (600h)',
                                enabled: true
                            }
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: '寿命 (小时)'
                    }
                }
            }
        }
    });
}

// 3. 振动与气密性关联
function initVibrationSealingChart() {
    const ctx = document.getElementById('vibrationSealingChart');
    if (!ctx) return;

    const data = OBCData.vibrationSealing;

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['行业基准', '1#样机', '2#样机', '3#样机', 'NCE21平均'],
            datasets: [{
                label: '泄漏量 (ml/min)',
                data: [data.industryAverage, data.samples[0].leakage,
                       data.samples[1].leakage, data.samples[2].leakage,
                       0.98],
                backgroundColor: [
                    'rgba(231, 76, 60, 0.8)',
                    'rgba(52, 152, 219, 0.8)',
                    'rgba(52, 152, 219, 0.8)',
                    'rgba(39, 174, 96, 0.8)',
                    'rgba(155, 89, 182, 0.8)'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: `28.7G振动后气密性对比 (冗余度: ${data.redundancy}%)`,
                    font: { size: 18, weight: 'bold' }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: '泄漏量 (ml/min)'
                    }
                }
            }
        }
    });
}

// 4. 功率平台演进
function initPowerEvolutionChart() {
    const ctx = document.getElementById('powerEvolutionChart');
    if (!ctx) return;

    const data = OBCData.powerEvolution.generations;

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.map(g => g.name),
            datasets: [
                {
                    label: '功率 (kW)',
                    data: data.map(g => g.power),
                    borderColor: 'rgba(52, 152, 219, 1)',
                    backgroundColor: 'rgba(52, 152, 219, 0.2)',
                    yAxisID: 'y',
                    tension: 0.4
                },
                {
                    label: '开关循环 (千次)',
                    data: data.map(g => g.cycles ? g.cycles / 1000 : null),
                    borderColor: 'rgba(231, 76, 60, 1)',
                    backgroundColor: 'rgba(231, 76, 60, 0.2)',
                    yAxisID: 'y1',
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: '功率平台与开关耐久演进趋势',
                    font: { size: 18, weight: 'bold' }
                }
            },
            scales: {
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    title: { display: true, text: '功率 (kW)' }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    title: { display: true, text: '开关循环 (千次)' },
                    grid: { drawOnChartArea: false }
                }
            }
        }
    });
}

// 5. 绝缘电阻退化曲线
function initInsulationDegradationChart() {
    const ctx = document.getElementById('insulationDegradationChart');
    if (!ctx) return;

    const data = OBCData.insulationDegradation;

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.cycles,
            datasets: [
                {
                    label: 'HVAC-PE',
                    data: data.hvacPe,
                    borderColor: 'rgba(255, 107, 107, 1)',
                    backgroundColor: 'rgba(255, 107, 107, 0.1)',
                    pointRadius: 5,
                    pointHoverRadius: 8
                },
                {
                    label: 'HVDC-HVAC',
                    data: data.hvdcHvac,
                    borderColor: 'rgba(78, 205, 196, 1)',
                    backgroundColor: 'rgba(78, 205, 196, 0.1)',
                    pointRadius: 5,
                    pointHoverRadius: 8
                },
                {
                    label: 'HCDC-PE',
                    data: data.hcdcPe,
                    borderColor: 'rgba(69, 183, 209, 1)',
                    backgroundColor: 'rgba(69, 183, 209, 0.1)',
                    pointRadius: 5,
                    pointHoverRadius: 8
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: '多应力叠加绝缘电阻退化曲线 (断崖点分析)',
                    font: { size: 18, weight: 'bold' }
                },
                annotation: {
                    annotations: {
                        line1: {
                            type: 'line',
                            yMin: data.thresholds.warning,
                            yMax: data.thresholds.warning,
                            borderColor: 'rgba(255, 165, 0, 0.8)',
                            borderWidth: 2,
                            borderDash: [6, 6],
                            label: { content: '警告阈值 (10GΩ)', enabled: true }
                        },
                        line2: {
                            type: 'line',
                            yMin: data.thresholds.failure,
                            yMax: data.thresholds.failure,
                            borderColor: 'rgba(255, 0, 0, 0.8)',
                            borderWidth: 2,
                            label: { content: '失效阈值 (1GΩ)', enabled: true }
                        }
                    }
                }
            },
            scales: {
                y: {
                    type: 'logarithmic',
                    min: 0.01,
                    max: 100,
                    title: { display: true, text: '绝缘电阻 (GΩ)' }
                },
                x: {
                    title: { display: true, text: '测试循环' }
                }
            }
        }
    });
}

// 6. 样机离散度箱线图
function initSampleVarianceChart() {
    const ctx = document.getElementById('sampleVarianceChart');
    if (!ctx) return;

    const data = OBCData.sampleVariance.parameters[0]; // 使用第一个参数
    const values = Object.values(data.values);

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Object.keys(data.values),
            datasets: [{
                label: `${data.name} (${data.unit})`,
                data: values,
                backgroundColor: values.map((v, i) => {
                    const normalized = (v - data.min) / (data.max - data.min);
                    return `rgba(52, 152, 219, ${0.4 + normalized * 0.6})`;
                }),
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: `同批次6台样机离散度分析 (CV: ${data.cv}%)`,
                    font: { size: 18, weight: 'bold' }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: { display: true, text: data.unit }
                }
            }
        }
    });
}

// 7. 腐蚀测试性能衰减
function initCorrosionTestChart() {
    const ctx = document.getElementById('corrosionTestChart');
    if (!ctx) return;

    const data = OBCData.corrosionTest;

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['测试前预估', 'LEG7腐蚀21天后'],
            datasets: [{
                label: '三相输出功率 (kW)',
                data: [20.6, data.results.outputPower],
                backgroundColor: [
                    'rgba(149, 165, 166, 0.8)',
                    'rgba(39, 174, 96, 0.8)'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'NCE13 LEG7混合气体腐蚀测试性能保持率',
                    font: { size: 18, weight: 'bold' }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 25,
                    title: { display: true, text: '功率 (kW)' }
                }
            }
        }
    });
}

// 8. 开关循环故障分析
function initSwitchingFaultChart() {
    const ctx = document.getElementById('switchingFaultChart');
    if (!ctx) return;

    const data = OBCData.switchingFaults.projects;

    new Chart(ctx, {
        type: 'scatter',
        data: {
            datasets: data.map((proj, index) => ({
                label: proj.name,
                data: [{ x: proj.actualCycles, y: index }],
                backgroundColor: proj.faultCode ? 'rgba(231, 76, 60, 0.8)' : 'rgba(39, 174, 96, 0.8)',
                pointRadius: 15
            }))
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: '开关循环故障分布 (obcfltflg1故障点标注)',
                    font: { size: 18, weight: 'bold' }
                }
            },
            scales: {
                x: {
                    type: 'logarithmic',
                    title: { display: true, text: '循环次数' }
                },
                y: {
                    display: false,
                    min: -0.5,
                    max: 3.5
                }
            }
        }
    });
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', initCharts);
