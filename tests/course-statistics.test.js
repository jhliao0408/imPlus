const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'assets', 'site.js'), 'utf8');
const marker = "    document.addEventListener('DOMContentLoaded', function () {";
assert(source.includes(marker));
const context = {
    document: {
        addEventListener() {},
        createElement(tag) {
            return {
                tag,
                children: [],
                appendChild(child) { this.children.push(child); }
            };
        }
    }
};
vm.runInNewContext(source.replace(
    marker,
    '    globalThis.calculate = calculateCourseStatistics;\n' +
    '    globalThis.render = renderCourseStatisticsRows;\n' + marker
), context);
const calculate = context.calculate;
const render = context.render;

test('counts completed periods only at their end time in Taiwan', () => {
    const schedule = {
        '115/12/30': [{ name: '電腦網路概論', time: '08:20~09:10' }],
        '115/12/31': [
            { name: '電腦網路概論', time: '08:20~09:10' },
            { name: '聯課活動', time: '09:10~10:00' }
        ],
        '116/01/01': [{ name: '電腦網路概論', time: '08:20~09:10' }]
    };
    const before = calculate(schedule, Date.parse('2026-12-31T09:09:59+08:00'));
    const atEnd = calculate(schedule, Date.parse('2026-12-31T09:10:00+08:00'));
    const course = atEnd.find(row => row.name === '電腦網路概論');
    const other = atEnd.find(row => row.name === '其他');
    assert.equal(before.find(row => row.name === '電腦網路概論').completed, 1);
    assert.equal(course.planned, 24);
    assert.equal(course.scheduled, 3);
    assert.equal(course.completed, 2);
    assert.equal(other.planned, 60);
    assert.equal(other.scheduled, 1);
    assert.equal(other.completed, 0);
    assert.equal(atEnd.find(row => row.name === '專題製作').scheduled, 0);
});

test('rejects malformed dates and periods instead of producing misleading totals', () => {
    assert.throws(() => calculate({ '115/02/30': [] }, Date.now()), /日期無效/);
    assert.throws(() => calculate({
        '115/12/31': [{ name: '電腦網路概論', time: '08:20~10:00' }]
    }, Date.now()), /50 分鐘/);
});

test('renders execution percentages, threshold colors, and totals', () => {
    const tableBody = {
        rows: [],
        replaceChildren() { this.rows = []; },
        appendChild(row) { this.rows.push(row); }
    };
    render(tableBody, [
        { name: '未執行', planned: 10, scheduled: 10, completed: 0 },
        { name: '部分執行', planned: 10, scheduled: 10, completed: 1 },
        { name: '六成執行', planned: 10, scheduled: 10, completed: 6 },
        { name: '八成執行', planned: 10, scheduled: 10, completed: 8 },
        { name: '全數執行', planned: 10, scheduled: 10, completed: 10 },
        { name: '其他', planned: 10, scheduled: 10, completed: 10 }
    ]);

    assert.equal(tableBody.rows[0].className, 'border-b border-slate-100 last:border-0 odd:bg-slate-50 hover:bg-sky-100 transition-colors');
    assert.equal(tableBody.rows[1].className, 'border-b border-slate-100 last:border-0 odd:bg-slate-50 hover:bg-sky-100 transition-colors');
    assert.equal(tableBody.rows[0].children[0].className.endsWith('text-slate-800'), true);
    assert.equal(tableBody.rows[1].children[0].className.endsWith('text-slate-800'), true);
    assert.equal(tableBody.rows[1].children[1].className.endsWith('text-slate-700'), true);
    assert.equal(tableBody.rows[1].children[2].className.endsWith('text-blue-700'), true);
    assert.equal(tableBody.rows[1].children[3].className.endsWith('text-green-700'), true);
    assert.equal(tableBody.rows[2].children[3].className.endsWith('text-yellow-600'), true);
    assert.equal(tableBody.rows[3].children[3].className.endsWith('text-orange-700'), true);
    assert.equal(tableBody.rows[4].children[3].className.endsWith('text-red-700'), true);
    assert.equal(tableBody.rows[4].className, 'border-b border-slate-100 last:border-0 odd:bg-slate-50 hover:bg-sky-100 transition-colors');
    assert.equal(tableBody.rows[5].className, 'border-b border-slate-100 last:border-0 odd:bg-slate-50 hover:bg-sky-100 transition-colors');
    assert.equal(tableBody.rows[5].children[3].className.endsWith('text-slate-700'), true);
    assert.equal(tableBody.rows[5].children[4].className.endsWith('text-slate-700'), true);
    assert.equal(tableBody.rows[1].children[4].textContent, '10.00%');
    assert.equal(tableBody.rows[0].children[4].textContent, '0.00%');
    assert.equal(tableBody.rows[2].children[4].textContent, '60.00%');
    assert.equal(tableBody.rows[3].children[4].textContent, '80.00%');
    assert.equal(tableBody.rows[4].children[4].textContent, '100.00%');

    const total = tableBody.rows[6];
    assert.equal(total.children[0].textContent, '總計');
    assert.equal(total.children[1].textContent, 60);
    assert.equal(total.children[2].textContent, 60);
    assert.equal(total.children[3].textContent, 35);
    assert.equal(total.children[4].textContent, '58.33%');
    assert.equal(total.children[2].className.endsWith('text-blue-700'), true);
    assert.equal(total.children[3].className.endsWith('text-yellow-600'), true);
    assert.equal(total.children[4].className.endsWith('text-yellow-600'), true);
});

