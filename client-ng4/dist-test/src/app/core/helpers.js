"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
function invoiceBalance(i) {
    return i.amountCents - i.paidCents;
}
exports.invoiceBalance = invoiceBalance;
function isOverdue(i, todayIso) {
    return i.status === 'open' && i.dueDate < todayIso;
}
exports.isOverdue = isOverdue;
function totalOutstanding(rows) {
    return rows.filter(function (r) { return r.status === 'open'; }).reduce(function (sum, r) { return sum + invoiceBalance(r); }, 0);
}
exports.totalOutstanding = totalOutstanding;
function todayIso(now) {
    if (now === void 0) { now = new Date(); }
    return now.toISOString().slice(0, 10);
}
exports.todayIso = todayIso;
function daysUntil(dateIso, from) {
    if (from === void 0) { from = new Date(); }
    var target = new Date(dateIso + 'T00:00:00Z').getTime();
    var start = new Date(todayIso(from) + 'T00:00:00Z').getTime();
    return Math.round((target - start) / 86400000);
}
exports.daysUntil = daysUntil;
function renewalOpen(expiryIso, from) {
    if (from === void 0) { from = new Date(); }
    return daysUntil(expiryIso, from) <= 60;
}
exports.renewalOpen = renewalOpen;
function statusClass(status) {
    switch (status) {
        case 'bound':
        case 'paid':
        case 'done':
        case 'ok': return 'good';
        case 'referred':
        case 'open': return 'warn';
        case 'cancelled':
        case 'void':
        case 'failed': return 'bad';
        default: return 'neutral';
    }
}
exports.statusClass = statusClass;
function pluralize(n, one, many) {
    return n + ' ' + (n === 1 ? one : (many || one + 's'));
}
exports.pluralize = pluralize;
function formatDateTime(iso) {
    return iso ? iso.replace('T', ' ').slice(0, 19) : '';
}
exports.formatDateTime = formatDateTime;
function sortTasks(rows) {
    // Open first, then by due date (undated last), then id.
    return rows.slice().sort(function (a, b) {
        if (a.status !== b.status) {
            return a.status === 'open' ? -1 : 1;
        }
        var da = a.dueDate || '9999-99-99';
        var db = b.dueDate || '9999-99-99';
        return da < db ? -1 : da > db ? 1 : a.id - b.id;
    });
}
exports.sortTasks = sortTasks;
function visibleMenu(items, role) {
    return items.filter(function (i) { return !i.roles || (role !== null && i.roles.indexOf(role) >= 0); });
}
exports.visibleMenu = visibleMenu;
function passwordProblem(pw, confirm) {
    if (!pw || pw.length < 8) {
        return 'Password must be at least 8 characters.';
    }
    if (pw !== confirm) {
        return 'The two passwords do not match.';
    }
    if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) {
        return 'Use letters and at least one digit.';
    }
    return null;
}
exports.passwordProblem = passwordProblem;
function paginate(rows, page, size) {
    var start = Math.max(page, 0) * size;
    return rows.slice(start, start + size);
}
exports.paginate = paginate;
function pageCount(total, size) {
    return Math.max(Math.ceil(total / size), 1);
}
exports.pageCount = pageCount;
function safeText(value, max) {
    if (max === void 0) { max = 20000; }
    // Documents are rendered with interpolation only; this trims control characters and caps length.
    var s = String(value === null || value === undefined ? '' : value).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
    return s.length > max ? s.slice(0, max) : s;
}
exports.safeText = safeText;
function jobLabel(name) {
    var labels = {
        expire: 'Expire lapsed policies',
        invoice: 'Invoice bound policies',
        closeclaims: 'Close fully paid claims',
        renewalreminders: 'Create renewal reminder tasks'
    };
    return labels[name] || name;
}
exports.jobLabel = jobLabel;
exports.MENU = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Customers', path: '/customers' },
    { label: 'Policies', path: '/policies' },
    { label: 'Claims', path: '/claims' },
    { label: 'Billing', path: '/billing', roles: ['admin', 'agent', 'underwriter', 'adjuster'] },
    { label: 'Tasks', path: '/tasks' },
    { label: 'Documents', path: '/documents' },
    { label: 'Reports', path: '/reports' },
    { label: 'Jobs', path: '/jobs', roles: ['admin'] },
    { label: 'Users', path: '/users', roles: ['admin'] },
    { label: 'Audit', path: '/audit', roles: ['admin'] }
];
// Stable sort by a key; numbers compare numerically, everything else as case-insensitive text.
function sortBy(rows, key, dir) {
    if (dir === void 0) { dir = 'asc'; }
    var sign = dir === 'asc' ? 1 : -1;
    return rows
        .map(function (row, index) { return ({ row: row, index: index }); })
        .sort(function (a, b) {
        var x = a.row[key];
        var y = b.row[key];
        var c = 0;
        if (typeof x === 'number' && typeof y === 'number') {
            c = x - y;
        }
        else {
            c = String(x === null || x === undefined ? '' : x).toLowerCase().localeCompare(String(y === null || y === undefined ? '' : y).toLowerCase());
        }
        return c !== 0 ? c * sign : a.index - b.index;
    })
        .map(function (p) { return p.row; });
}
exports.sortBy = sortBy;
function nextDir(current, clicked, dir) {
    return current === clicked && dir === 'asc' ? 'desc' : 'asc';
}
exports.nextDir = nextDir;
function matchesText(haystack, needle) {
    var n = needle.trim().toLowerCase();
    return !n || haystack.some(function (h) { return String(h === null || h === undefined ? '' : h).toLowerCase().indexOf(n) >= 0; });
}
exports.matchesText = matchesText;
// Groups rows by a label and sums a cents value. Output is sorted by label for stable display.
function tally(rows, label, cents) {
    var map = {};
    rows.forEach(function (r) {
        var k = label(r);
        var t = map[k] || (map[k] = { label: k, count: 0, cents: 0 });
        t.count += 1;
        t.cents += cents(r);
    });
    return Object.keys(map).sort().map(function (k) { return map[k]; });
}
exports.tally = tally;
// Paid out as a share of premium, in percent with one decimal. Zero premium yields 0, never NaN.
function lossRatio(paidCents, premiumCents) {
    return premiumCents > 0 ? Math.round((paidCents / premiumCents) * 1000) / 10 : 0;
}
exports.lossRatio = lossRatio;
function auditCsvRows(rows) {
    return rows.map(function (r) { return [r.at, r.username, r.action, r.entity + ' ' + r.entity_id, r.outcome]; });
}
exports.auditCsvRows = auditCsvRows;
function idleState(lastActivity, now, limitMs, warnMs) {
    var idle = now - lastActivity;
    return idle >= limitMs ? 'expired' : idle >= limitMs - warnMs ? 'warn' : 'active';
}
exports.idleState = idleState;
