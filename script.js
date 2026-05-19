/* ===================== 工具函数 ===================== */
const rand = (min, max) => +(Math.random() * (max - min) + min).toFixed(2);
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1) + min);
const pad = n => String(n).padStart(2, '0');

const stations = [
    { id: 'CJ-001', name: '长江·宜昌站', basin: '长江流域', baseLevel: 45, baseFlow: 2.8 },
    { id: 'CJ-002', name: '长江·武汉站', basin: '长江流域', baseLevel: 23, baseFlow: 2.2 },
    { id: 'HH-001', name: '黄河·小浪底站', basin: '黄河流域', baseLevel: 268, baseFlow: 3.2 },
    { id: 'HH-002', name: '黄河·花园口站', basin: '黄河流域', baseLevel: 92, baseFlow: 2.6 },
    { id: 'ZJ-001', name: '珠江·梧州站', basin: '珠江流域', baseLevel: 24, baseFlow: 1.9 },
    { id: 'ZJ-002', name: '珠江·广州站', basin: '珠江流域', baseLevel: 8, baseFlow: 1.4 },
    { id: 'HUH-001', name: '淮河·蚌埠站', basin: '淮河流域', baseLevel: 18, baseFlow: 1.5 },
    { id: 'SHJ-001', name: '松花江·哈尔滨站', basin: '松花江流域', baseLevel: 116, baseFlow: 1.8 },
    { id: 'HLJ-001', name: '黑龙江·佳木斯站', basin: '黑龙江流域', baseLevel: 78, baseFlow: 2.1 },
    { id: 'LH-001', name: '辽河·铁岭站', basin: '辽河流域', baseLevel: 56, baseFlow: 1.6 },
];

/* ===================== 实时时钟 ===================== */
function updateClock() {
    const d = new Date();
    const text = `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    const el = document.getElementById('datetime');
    if (el) el.textContent = text;
    const u = document.getElementById('updateTime');
    if (u) u.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}
updateClock();
setInterval(updateClock, 1000);

/* ===================== 通用 ECharts 主题配色 ===================== */
const chartTheme = {
    textColor: '#8aa9c9',
    axisColor: 'rgba(94, 200, 255, 0.12)',
    splitLine: 'rgba(94, 200, 255, 0.08)',
};

const tooltipStyle = {
    backgroundColor: 'rgba(10, 22, 40, 0.92)',
    borderColor: 'rgba(94, 200, 255, 0.35)',
    borderWidth: 1,
    padding: [10, 14],
    textStyle: { color: '#e8f4ff', fontSize: 12, fontFamily: 'Noto Sans SC' },
    extraCssText: 'backdrop-filter: blur(8px); box-shadow: 0 8px 30px rgba(0,0,0,0.5); border-radius: 8px;'
};

/* ===================== 迷你 Sparkline 图 ===================== */
function initSparkline(elId, color) {
    const el = document.getElementById(elId);
    if (!el) return;
    const chart = echarts.init(el, null, { renderer: 'canvas' });
    const data = Array.from({ length: 16 }, () => rand(20, 80));
    chart.setOption({
        grid: { left: 0, right: 0, top: 5, bottom: 5 },
        xAxis: { type: 'category', show: false, boundaryGap: false, data: data.map((_,i) => i) },
        yAxis: { show: false, scale: true },
        series: [{
            type: 'line',
            data: data,
            smooth: true,
            symbol: 'none',
            lineStyle: { color: color, width: 1.8 },
            areaStyle: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: color + '55' },
                    { offset: 1, color: color + '00' },
                ])
            }
        }]
    });
    return chart;
}

/* ===================== 主图表：降雨量 ===================== */
let rainChart, levelChart, flowChart, compareChart;

function initRainChart(mode = 'hour') {
    const el = document.getElementById('chartRain');
    if (!rainChart) rainChart = echarts.init(el);

    let xData, values;
    if (mode === 'hour') {
        xData = Array.from({ length: 24 }, (_, i) => `${pad(i)}:00`);
        values = xData.map(() => rand(0, 18));
    } else if (mode === 'day') {
        xData = Array.from({ length: 30 }, (_, i) => `${i+1}日`);
        values = xData.map(() => rand(0, 45));
    } else {
        xData = ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'];
        values = [25, 30, 45, 70, 110, 180, 240, 220, 130, 80, 40, 25].map(v => +(v + rand(-15,15)).toFixed(1));
    }

    rainChart.setOption({
        tooltip: {
            trigger: 'axis',
            ...tooltipStyle,
            axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(94, 200, 255, 0.08)' } },
            formatter: params => {
                const p = params[0];
                return `<div style="font-weight:500;margin-bottom:6px;color:#5ec8ff">${p.axisValueLabel}</div>
                        <div><span style="display:inline-block;width:8px;height:8px;background:${p.color};border-radius:2px;margin-right:6px"></span>降雨量 <b style="color:#fff;font-family:Orbitron;margin-left:6px">${p.data}</b> mm</div>`;
            }
        },
        grid: { left: 40, right: 20, top: 20, bottom: 30 },
        xAxis: {
            type: 'category',
            data: xData,
            axisLine: { lineStyle: { color: chartTheme.axisColor } },
            axisLabel: { color: chartTheme.textColor, fontSize: 11 },
            axisTick: { show: false }
        },
        yAxis: {
            type: 'value',
            name: 'mm',
            nameTextStyle: { color: chartTheme.textColor, fontSize: 10 },
            axisLine: { show: false },
            axisTick: { show: false },
            axisLabel: { color: chartTheme.textColor, fontSize: 11 },
            splitLine: { lineStyle: { color: chartTheme.splitLine, type: 'dashed' } }
        },
        series: [{
            type: 'bar',
            data: values,
            barWidth: mode === 'hour' ? '50%' : '60%',
            itemStyle: {
                borderRadius: [4, 4, 0, 0],
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: '#5ec8ff' },
                    { offset: 1, color: '#2196f3' },
                ])
            },
            emphasis: {
                itemStyle: {
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        { offset: 0, color: '#00e5ff' },
                        { offset: 1, color: '#2196f3' },
                    ])
                }
            }
        }]
    });
}

/* ===================== 主图表：水位 ===================== */
function initLevelChart() {
    const el = document.getElementById('chartLevel');
    if (!levelChart) levelChart = echarts.init(el);

    const xData = Array.from({ length: 24 }, (_, i) => `${pad(i)}:00`);
    let base = 28;
    const values = xData.map(() => {
        base += rand(-0.3, 0.35);
        return +base.toFixed(2);
    });
    const warning = xData.map(() => 30);

    levelChart.setOption({
        tooltip: { trigger: 'axis', ...tooltipStyle },
        grid: { left: 40, right: 20, top: 20, bottom: 30 },
        xAxis: {
            type: 'category',
            data: xData,
            boundaryGap: false,
            axisLine: { lineStyle: { color: chartTheme.axisColor } },
            axisLabel: { color: chartTheme.textColor, fontSize: 10, interval: 3 },
            axisTick: { show: false }
        },
        yAxis: {
            type: 'value',
            name: 'm',
            min: 25, max: 32,
            nameTextStyle: { color: chartTheme.textColor, fontSize: 10 },
            axisLine: { show: false },
            axisTick: { show: false },
            axisLabel: { color: chartTheme.textColor, fontSize: 11 },
            splitLine: { lineStyle: { color: chartTheme.splitLine, type: 'dashed' } }
        },
        series: [
            {
                name: '实测水位',
                type: 'line',
                data: values,
                smooth: true,
                symbol: 'circle',
                symbolSize: 5,
                showSymbol: false,
                lineStyle: { color: '#5ec8ff', width: 2.5, shadowColor: '#5ec8ff', shadowBlur: 8 },
                itemStyle: { color: '#5ec8ff', borderColor: '#fff', borderWidth: 1 },
                areaStyle: {
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        { offset: 0, color: 'rgba(94, 200, 255, 0.4)' },
                        { offset: 1, color: 'rgba(94, 200, 255, 0)' },
                    ])
                }
            },
            {
                name: '警戒水位',
                type: 'line',
                data: warning,
                symbol: 'none',
                lineStyle: { color: '#ff9f43', width: 1.5, type: 'dashed' }
            }
        ]
    });
}

/* ===================== 主图表：流速 ===================== */
function initFlowChart() {
    const el = document.getElementById('chartFlow');
    if (!flowChart) flowChart = echarts.init(el);

    const xData = Array.from({ length: 24 }, (_, i) => `${pad(i)}:00`);
    const main = xData.map(() => rand(1.8, 3.2));
    const branch = xData.map(() => rand(0.8, 2.0));

    flowChart.setOption({
        tooltip: { trigger: 'axis', ...tooltipStyle },
        grid: { left: 40, right: 20, top: 20, bottom: 30 },
        xAxis: {
            type: 'category',
            data: xData,
            boundaryGap: false,
            axisLine: { lineStyle: { color: chartTheme.axisColor } },
            axisLabel: { color: chartTheme.textColor, fontSize: 10, interval: 3 },
            axisTick: { show: false }
        },
        yAxis: {
            type: 'value',
            name: 'm/s',
            nameTextStyle: { color: chartTheme.textColor, fontSize: 10 },
            axisLine: { show: false },
            axisTick: { show: false },
            axisLabel: { color: chartTheme.textColor, fontSize: 11 },
            splitLine: { lineStyle: { color: chartTheme.splitLine, type: 'dashed' } }
        },
        series: [
            {
                name: '主河道',
                type: 'line',
                data: main,
                smooth: true,
                symbol: 'none',
                lineStyle: { color: '#1abc9c', width: 2.5, shadowColor: '#1abc9c', shadowBlur: 8 },
                areaStyle: {
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        { offset: 0, color: 'rgba(26, 188, 156, 0.35)' },
                        { offset: 1, color: 'rgba(26, 188, 156, 0)' },
                    ])
                }
            },
            {
                name: '支流',
                type: 'line',
                data: branch,
                smooth: true,
                symbol: 'none',
                lineStyle: { color: '#8e44ff', width: 2.5, shadowColor: '#8e44ff', shadowBlur: 8 },
                areaStyle: {
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        { offset: 0, color: 'rgba(142, 68, 255, 0.3)' },
                        { offset: 1, color: 'rgba(142, 68, 255, 0)' },
                    ])
                }
            }
        ]
    });
}

/* ===================== 主图表：多站点降雨量对比（横向柱状图） ===================== */
function initCompareChart() {
    const el = document.getElementById('chartCompare');
    if (!compareChart) compareChart = echarts.init(el);

    const names = stations.slice(0, 8).map(s => s.name);
    const values = names.map(() => rand(80, 280));

    compareChart.setOption({
        tooltip: {
            trigger: 'axis',
            ...tooltipStyle,
            axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(94, 200, 255, 0.08)' } },
            formatter: params => {
                const p = params[0];
                return `<div style="font-weight:500;margin-bottom:6px;color:#5ec8ff">${p.axisValueLabel}</div>
                        <div>7日累计降雨量 <b style="color:#fff;font-family:Orbitron;margin-left:6px">${p.data}</b> mm</div>`;
            }
        },
        grid: { left: 110, right: 30, top: 15, bottom: 30 },
        xAxis: {
            type: 'value',
            name: 'mm',
            nameTextStyle: { color: chartTheme.textColor, fontSize: 10 },
            axisLine: { show: false },
            axisTick: { show: false },
            axisLabel: { color: chartTheme.textColor, fontSize: 11 },
            splitLine: { lineStyle: { color: chartTheme.splitLine, type: 'dashed' } }
        },
        yAxis: {
            type: 'category',
            data: names,
            axisLine: { lineStyle: { color: chartTheme.axisColor } },
            axisLabel: { color: chartTheme.textColor, fontSize: 11 },
            axisTick: { show: false }
        },
        series: [{
            type: 'bar',
            data: values,
            barWidth: '55%',
            itemStyle: {
                borderRadius: [0, 6, 6, 0],
                color: params => {
                    const colorList = [
                        ['#5ec8ff', '#2196f3'],
                        ['#00e5ff', '#0097a7'],
                        ['#1abc9c', '#16a085'],
                        ['#8e44ff', '#6c2bd9'],
                        ['#ff9f43', '#e67e22'],
                        ['#5ec8ff', '#2196f3'],
                        ['#00e5ff', '#0097a7'],
                        ['#1abc9c', '#16a085'],
                    ];
                    const [c1, c2] = colorList[params.dataIndex % colorList.length];
                    return new echarts.graphic.LinearGradient(0, 0, 1, 0, [
                        { offset: 0, color: c1 },
                        { offset: 1, color: c2 },
                    ]);
                }
            },
            label: {
                show: true,
                position: 'right',
                color: '#fff',
                fontFamily: 'Orbitron',
                fontSize: 11,
                formatter: '{c}'
            }
        }]
    });
}

/* ===================== 数据表格 ===================== */
function genStationData() {
    return stations.map(s => {
        const rain = rand(0, 60);
        const level = +(s.baseLevel + rand(-2, 3)).toFixed(2);
        const flow = +(s.baseFlow + rand(-0.5, 0.8)).toFixed(2);
        let status = 'normal';
        if (rain > 40 || flow > 3.5) status = 'warn';
        if (rain > 50 && level > s.baseLevel + 2) status = 'danger';
        const d = new Date();
        const time = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
        return { ...s, rain, level, flow, status, time };
    });
}

let tableData = [];

function renderTable(filter = '') {
    const tbody = document.getElementById('dataTableBody');
    if (!tbody) return;
    const kw = filter.trim().toLowerCase();
    const filtered = tableData.filter(d =>
        !kw || d.name.toLowerCase().includes(kw) || d.id.toLowerCase().includes(kw)
    );

    const statusMap = {
        normal: { text: '正常', cls: 'tag-normal' },
        warn: { text: '注意', cls: 'tag-warn' },
        danger: { text: '预警', cls: 'tag-danger' },
    };

    tbody.innerHTML = filtered.map(d => `
        <tr>
            <td><span style="color:var(--text-muted);font-family:Orbitron;font-size:11px">${d.id}</span></td>
            <td>${d.name}</td>
            <td><span style="color:var(--text-secondary)">${d.basin}</span></td>
            <td class="value-cell">${d.rain.toFixed(1)}</td>
            <td class="value-cell">${d.level.toFixed(2)}</td>
            <td class="value-cell">${d.flow.toFixed(2)}</td>
            <td><span class="tag ${statusMap[d.status].cls}">${statusMap[d.status].text}</span></td>
            <td style="color:var(--text-muted);font-size:12px">${d.time}</td>
        </tr>
    `).join('');

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:30px;color:var(--text-muted)">未找到匹配的监测站点</td></tr>`;
    }
}

/* ===================== 概览卡片数据刷新 ===================== */
function refreshOverview() {
    const elRain = document.getElementById('rainValue');
    const elLevel = document.getElementById('levelValue');
    const elFlow = document.getElementById('flowValue');
    const elStation = document.getElementById('stationValue');
    if (elRain) elRain.textContent = rand(20, 80).toFixed(1);
    if (elLevel) elLevel.textContent = rand(25, 32).toFixed(2);
    if (elFlow) elFlow.textContent = rand(1.5, 3.5).toFixed(2);
    if (elStation) elStation.textContent = randInt(120, 132);
}

/* ===================== 全部刷新 ===================== */
function refreshAll() {
    refreshOverview();
    tableData = genStationData();
    renderTable(document.getElementById('searchInput')?.value || '');
    initRainChart(currentRainMode);
    initLevelChart();
    initFlowChart();
    initCompareChart();
}

/* ===================== 初始化 ===================== */
let currentRainMode = 'hour';

document.addEventListener('DOMContentLoaded', () => {
    initSparkline('sparkRain', '#5ec8ff');
    initSparkline('sparkLevel', '#00e5ff');
    initSparkline('sparkFlow', '#1abc9c');
    initSparkline('sparkStation', '#b48aff');

    tableData = genStationData();
    renderTable();

    initRainChart('hour');
    initLevelChart();
    initFlowChart();
    initCompareChart();

    // 导航项点击
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', e => {
            document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
            item.classList.add('active');
        });
    });

    // 时间范围按钮
    document.querySelectorAll('.range-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.range-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    // 降雨图切换
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentRainMode = btn.dataset.mode;
            initRainChart(currentRainMode);
        });
    });

    // 刷新按钮
    document.getElementById('refreshBtn')?.addEventListener('click', () => {
        const btn = document.getElementById('refreshBtn');
        const svg = btn.querySelector('svg');
        svg.style.transition = 'transform 0.6s';
        svg.style.transform = 'rotate(360deg)';
        setTimeout(() => { svg.style.transform = 'rotate(0deg)'; }, 600);
        refreshAll();
        showToast('数据已刷新');
    });

    // 导出按钮
    document.getElementById('exportBtn')?.addEventListener('click', () => {
        exportCSV();
    });

    // 查询按钮
    document.getElementById('queryBtn')?.addEventListener('click', () => {
        refreshAll();
        const station = document.getElementById('stationSelect').value;
        const type = document.getElementById('typeSelect').value;
        const range = document.querySelector('.range-btn.active')?.dataset.range || '24h';
        showToast(`查询完成 · 站点:${station==='all'?'全部':station} · 类型:${type==='all'?'全部':type} · 时段:${range}`);
    });

    // 表格搜索
    document.getElementById('searchInput')?.addEventListener('input', e => {
        renderTable(e.target.value);
    });

    // 自动刷新数据
    setInterval(() => {
        refreshOverview();
    }, 5000);

    setInterval(() => {
        tableData = genStationData();
        renderTable(document.getElementById('searchInput')?.value || '');
    }, 15000);

    // 窗口大小变化时重绘图表
    window.addEventListener('resize', () => {
        rainChart?.resize();
        levelChart?.resize();
        flowChart?.resize();
        compareChart?.resize();
    });
});

/* ===================== Toast 提示 ===================== */
function showToast(message) {
    let toast = document.getElementById('toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast';
        toast.style.cssText = `
            position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%) translateY(100px);
            background: rgba(10, 22, 40, 0.95); color: #fff;
            padding: 12px 22px; border-radius: 8px; font-size: 13px;
            border: 1px solid rgba(94, 200, 255, 0.4);
            box-shadow: 0 8px 30px rgba(0, 0, 0, 0.4), 0 0 20px rgba(94, 200, 255, 0.25);
            backdrop-filter: blur(10px); z-index: 1000;
            transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s;
            opacity: 0; display: flex; align-items: center; gap: 8px;
        `;
        toast.innerHTML = `<span style="color:#2ed573">●</span><span></span>`;
        document.body.appendChild(toast);
    }
    toast.querySelector('span:last-child').textContent = message;
    requestAnimationFrame(() => {
        toast.style.transform = 'translateX(-50%) translateY(0)';
        toast.style.opacity = '1';
    });
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
        toast.style.transform = 'translateX(-50%) translateY(100px)';
        toast.style.opacity = '0';
    }, 2200);
}

/* ===================== CSV 导出 ===================== */
function exportCSV() {
    const headers = ['编号', '监测站点', '所属流域', '降雨量(mm)', '水位(m)', '流速(m/s)', '状态', '更新时间'];
    const statusMap = { normal: '正常', warn: '注意', danger: '预警' };
    const rows = tableData.map(d => [
        d.id, d.name, d.basin, d.rain.toFixed(1), d.level.toFixed(2),
        d.flow.toFixed(2), statusMap[d.status], d.time
    ]);
    const csv = '\uFEFF' + [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const d = new Date();
    a.href = url;
    a.download = `水文监测数据_${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('数据已导出为 CSV 文件');
}
