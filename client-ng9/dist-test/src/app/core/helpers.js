"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const money_1 = require("./money");
exports.MENU = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/customers', label: 'Customers' },
    { path: '/policies', label: 'Policies' },
    { path: '/claims', label: 'Claims' },
    { path: '/billing', label: 'Billing', roles: ['admin', 'agent'] },
    { path: '/tasks', label: 'Tasks' },
    { path: '/reports', label: 'Reports' },
    { path: '/jobs', label: 'Jobs', roles: ['admin'] },
    { path: '/users', label: 'Users', roles: ['admin'] },
    { path: '/audit', label: 'Audit', roles: ['admin'] },
    { path: '/account', label: 'Account' }
];
// Menu entries visible to a role (UI convenience; the API enforces permissions).
function menuFor(role) {
    if (!role) {
        return [];
    }
    return exports.MENU.filter(m => !m.roles || m.roles.indexOf(role) >= 0);
}
exports.menuFor = menuFor;
// Which servicing buttons make sense for a policy status and role.
function policyActions(status, role) {
    const writer = role === 'admin' || role === 'underwriter' || role === 'agent';
    return {
        endorse: writer && status === 'bound',
        renew: writer && status === 'bound',
        reinstate: role === 'underwriter' && status === 'cancelled',
        cancel: writer && status === 'bound',
        invoice: (role === 'admin' || role === 'agent') && status === 'bound'
    };
}
exports.policyActions = policyActions;
function invoiceBalance(i) {
    return Math.max(0, i.amountCents - i.paidCents);
}
exports.invoiceBalance = invoiceBalance;
function invoiceLabel(status, balance) {
    if (status === 'paid') {
        return 'Paid';
    }
    if (status === 'void') {
        return 'Void';
    }
    return balance > 0 ? 'Open' : 'Settled';
}
exports.invoiceLabel = invoiceLabel;
function totalOutstanding(rows) {
    return rows.filter(r => r.status === 'open').reduce((sum, r) => sum + invoiceBalance(r), 0);
}
exports.totalOutstanding = totalOutstanding;
// Classifies a task by due date (ISO yyyy-mm-dd) against "today", with a 7 day "soon" window.
function classifyDue(task, today) {
    if (task.status === 'done') {
        return 'done';
    }
    if (!task.dueDate) {
        return 'none';
    }
    if (task.dueDate < today) {
        return 'overdue';
    }
    if (task.dueDate === today) {
        return 'today';
    }
    const limit = new Date(today + 'T00:00:00Z');
    limit.setUTCDate(limit.getUTCDate() + 7);
    return task.dueDate <= limit.toISOString().slice(0, 10) ? 'soon' : 'later';
}
exports.classifyDue = classifyDue;
function todayIso(now = new Date()) { return now.toISOString().slice(0, 10); }
exports.todayIso = todayIso;
function countByDue(tasks, today) {
    const out = { overdue: 0, today: 0, soon: 0, later: 0, none: 0, done: 0 };
    tasks.forEach(t => { out[classifyDue(t, today)]++; });
    return out;
}
exports.countByDue = countByDue;
exports.DOC_TITLE_MAX = 120;
exports.DOC_CONTENT_MAX = 20000;
// Returns a problem description or null when the document may be submitted.
function documentProblem(title, content) {
    if (!title.trim()) {
        return 'Title is required';
    }
    if (title.length > exports.DOC_TITLE_MAX) {
        return 'Title is longer than ' + exports.DOC_TITLE_MAX + ' characters';
    }
    if (!content.trim()) {
        return 'Content is required';
    }
    if (content.length > exports.DOC_CONTENT_MAX) {
        return 'Content is longer than ' + exports.DOC_CONTENT_MAX + ' characters';
    }
    return null;
}
exports.documentProblem = documentProblem;
function isDocEntity(v) { return v === 'customer' || v === 'policy' || v === 'claim'; }
exports.isDocEntity = isDocEntity;
// Mirrors the server rule (8+ characters) and rejects the obvious: the username inside the password.
function passwordProblems(pw, username = '') {
    const out = [];
    if (pw.length < 8) {
        out.push('at least 8 characters');
    }
    if (username && pw.toLowerCase().indexOf(username.toLowerCase()) >= 0) {
        out.push('must not contain the username');
    }
    return out;
}
exports.passwordProblems = passwordProblems;
function jobSummary(runs) {
    return runs.reduce((a, r) => ({
        ok: a.ok + (r.outcome === 'ok' ? 1 : 0),
        failed: a.failed + (r.outcome === 'failed' ? 1 : 0),
        affected: a.affected + (r.outcome === 'ok' ? r.affected : 0)
    }), { ok: 0, failed: 0, affected: 0 });
}
exports.jobSummary = jobSummary;
function lastRunOf(runs, job) {
    return runs.filter(r => r.job === job).sort((a, b) => b.id - a.id)[0] || null;
}
exports.lastRunOf = lastRunOf;
// Parses an id route parameter; null when it is not a positive integer.
function parseId(raw) {
    return raw !== null && /^[1-9]\d*$/.test(raw) ? Number(raw) : null;
}
exports.parseId = parseId;
function moneyOrNull(text) { return money_1.parseMoneyToCents(text); }
exports.moneyOrNull = moneyOrNull;
