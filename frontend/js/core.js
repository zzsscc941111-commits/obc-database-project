/**
 * OBC数据库 - 核心框架
 * 初始化、工具函数、通用逻辑
 */

// 等待DOM加载
document.addEventListener('DOMContentLoaded', function() {
    console.log('🔋 OBC数据库系统初始化...');

    // 初始化导航
    initNavigation();

    // 初始化数字动画
    initNumberAnimations();

    // 添加页面加载动画
    document.body.classList.add('loaded');
});

/**
 * 导航初始化
 */
function initNavigation() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';

    document.querySelectorAll('.nav-link').forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage || (currentPage === '' && href === 'index.html')) {
            link.classList.add('active');
        }
    });
}

/**
 * 数字滚动动画
 */
function initNumberAnimations() {
    const counters = document.querySelectorAll('[data-counter]');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateNumber(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(counter => observer.observe(counter));
}

/**
 * 单个数字动画
 */
function animateNumber(element) {
    const target = parseInt(element.dataset.counter);
    const duration = 1500;
    const step = target / (duration / 16);
    let current = 0;

    const timer = setInterval(() => {
        current += step;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        element.textContent = Math.floor(current);
    }, 16);
}

/**
 * 图表主题配置
 */
const chartTheme = {
    backgroundColor: 'transparent',
    textStyle: {
        fontFamily: "'Noto Sans SC', sans-serif"
    },
    title: {
        textStyle: {
            color: '#e8eaf6'
        }
    },
    legend: {
        textStyle: {
            color: '#90a4ae'
        }
    },
    tooltip: {
        backgroundColor: 'rgba(17, 24, 39, 0.95)',
        borderColor: 'rgba(0, 212, 255, 0.3)',
        textStyle: {
            color: '#e8eaf6'
        }
    },
    grid: {
        borderColor: 'rgba(255, 255, 255, 0.1)'
    },
    xAxis: {
        axisLine: {
            lineStyle: {
                color: 'rgba(255, 255, 255, 0.1)'
            }
        },
        axisLabel: {
            color: '#90a4ae'
        },
        splitLine: {
            lineStyle: {
                color: 'rgba(255, 255, 255, 0.05)'
            }
        }
    },
    yAxis: {
        axisLine: {
            lineStyle: {
                color: 'rgba(255, 255, 255, 0.1)'
            }
        },
        axisLabel: {
            color: '#90a4ae'
        },
        splitLine: {
            lineStyle: {
                color: 'rgba(255, 255, 255, 0.05)'
            }
        }
    }
};

/**
 * 初始化ECharts图表
 */
function initChart(containerId, option) {
    const container = document.getElementById(containerId);
    if (!container) return null;

    const chart = echarts.init(container);
    chart.setOption({ ...chartTheme, ...option });

    // 响应式
    window.addEventListener('resize', () => chart.resize());

    return chart;
}

/**
 * 格式化数字
 */
function formatNumber(num) {
    if (num >= 10000) {
        return (num / 10000).toFixed(1) + '万';
    }
    return num.toLocaleString();
}

/**
 * 格式化日期
 */
function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    });
}

/**
 * 节流函数
 */
function throttle(fn, wait) {
    let lastTime = 0;
    return function(...args) {
        const now = Date.now();
        if (now - lastTime >= wait) {
            lastTime = now;
            fn.apply(this, args);
        }
    };
}

/**
 * 防抖函数
 */
function debounce(fn, wait) {
    let timeout;
    return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => fn.apply(this, args), wait);
    };
}

/**
 * 创建元素
 */
function createElement(tag, className, content) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (content) el.innerHTML = content;
    return el;
}

/**
 * 显示提示
 */
function showToast(message, type = 'info') {
    const toast = createElement('div', `toast toast-${type}`, message);
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('show');
    }, 10);

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

/**
 * 导出数据为JSON
 */
function exportJSON(data, filename) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

/**
 * 导出数据为CSV
 */
function exportCSV(data, headers, filename) {
    const csvContent = [
        headers.join(','),
        ...data.map(row => headers.map(h => `"${row[h] || ''}"`).join(','))
    ].join('\n');

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}
