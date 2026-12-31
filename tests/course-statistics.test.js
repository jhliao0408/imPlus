const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'assets', 'site.js'), 'utf8');
const marker = "    document.addEventListener('DOMContentLoaded', function () {";
assert(source.includes(marker));
const context = { document: { addEventListener() {} } };
vm.runInNewContext(source.replace(marker, '    globalThis.calculate = calculateCourseStatistics;\n' + marker), context);
const calculate = context.calculate;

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

