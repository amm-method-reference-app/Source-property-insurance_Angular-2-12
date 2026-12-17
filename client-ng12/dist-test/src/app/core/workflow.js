"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.filterAudit = exports.checkClaimPayment = exports.claimRemaining = exports.filterClaims = exports.entityLink = exports.paginate = exports.todayIso = exports.cleanDocumentText = exports.dashboardTiles = exports.passwordProblems = exports.summarizeJobs = exports.canCompleteTask = exports.sortTasks = exports.isOverdue = exports.totalOutstanding = exports.checkPayment = exports.invoiceBalance = exports.policyActions = exports.daysBetween = void 0;
const permissions_1 = require("./permissions");
const money_1 = require("./money");
function daysBetween(fromIso, toIso) {
    const a = Date.parse(fromIso.slice(0, 10) + 'T00:00:00Z');
    const b = Date.parse(toIso.slice(0, 10) + 'T00:00:00Z');
    return Math.round((b - a) / 86400000);
}
exports.daysBetween = daysBetween;
function policyActions(status, role, expiryDate, todayIso) {
    const out = [];
    const write = permissions_1.hasPermission(role, 'policy.write');
    if (status === 'bound' && write) {
        out.push('endorse');
        if (daysBetween(todayIso, expiryDate) <= 60) {
            out.push('renew');
        }
        out.push('cancel');
    }
    if (status === 'bound' && permissions_1.hasPermission(role, 'billing.write')) {
        out.push('invoice');
    }
    if (status === 'referred' && permissions_1.hasPermission(role, 'policy.refer')) {
        out.push('approve', 'decline');
    }
    if (status === 'cancelled' && permissions_1.hasPermission(role, 'policy.refer') && expiryDate >= todayIso) {
        out.push('reinstate');
    }
    return out;
}
exports.policyActions = policyActions;
function invoiceBalance(inv) {
    return Math.max(0, inv.amountCents - inv.paidCents);
}
exports.invoiceBalance = invoiceBalance;
// Returns an error message, or null when a payment of `cents` may be sent.
function checkPayment(inv, cents) {
    if (inv.status !== 'open') {
        return 'Invoice is ' + inv.status;
    }
    if (cents === null || cents <= 0) {
        return 'Enter a positive amount';
    }
    if (cents > invoiceBalance(inv)) {
        return 'Payment exceeds the balance of ' + money_1.formatCents(invoiceBalance(inv));
    }
    return null;
}
exports.checkPayment = checkPayment;
function totalOutstanding(rows) {
    return rows.filter(r => r.status === 'open').reduce((sum, r) => sum + invoiceBalance(r), 0);
}
exports.totalOutstanding = totalOutstanding;
function isOverdue(task, todayIso) {
    return task.status === 'open' && !!task.dueDate && task.dueDate < todayIso;
}
exports.isOverdue = isOverdue;
function sortTasks(rows) {
    // Open first, then by due date (undated last), then id.
    return [...rows].sort((a, b) => {
        if (a.status !== b.status) {
            return a.status === 'open' ? -1 : 1;
        }
        const ad = a.dueDate || '9999-12-31';
        const bd = b.dueDate || '9999-12-31';
        return ad === bd ? a.id - b.id : (ad < bd ? -1 : 1);
    });
}
exports.sortTasks = sortTasks;
function canCompleteTask(task, username, role) {
    return task.status === 'open' && permissions_1.hasPermission(role, 'task.write') && (task.assignee === username || role === 'admin');
}
exports.canCompleteTask = canCompleteTask;
function summarizeJobs(jobs, runs) {
    return jobs.map(job => {
        const mine = runs.filter(r => r.job === job);
        const latest = mine.reduce((best, r) => (best === null || r.startedAt > best.startedAt ? r : best), null);
        return {
            job,
            runs: mine.length,
            failures: mine.filter(r => r.outcome !== 'ok').length,
            lastRun: latest ? latest.startedAt : null,
            lastAffected: latest ? latest.affected : 0
        };
    });
}
exports.summarizeJobs = summarizeJobs;
// Mirrors the server minimum and adds client-side checks that catch obvious mistakes early.
function passwordProblems(next, confirm, old = '') {
    const out = [];
    if (next.length < 8) {
        out.push('At least 8 characters');
    }
    if (!/[A-Za-z]/.test(next) || !/\d/.test(next)) {
        out.push('Use letters and digits');
    }
    if (old && next === old) {
        out.push('Must differ from the current password');
    }
    if (next !== confirm) {
        out.push('Confirmation does not match');
    }
    return out;
}
exports.passwordProblems = passwordProblems;
function dashboardTiles(d) {
    return [
        { label: 'Customers', value: String(d.customers), link: '/customers' },
        { label: 'Bound policies', value: String(d.boundPolicies), link: '/policies' },
        { label: 'Referred policies', value: String(d.referredPolicies), link: '/policies' },
        { label: 'Open claims', value: String(d.openClaims), link: '/claims' },
        { label: 'Outstanding premium', value: money_1.formatCents(d.outstandingCents), link: '/billing' },
        { label: 'Open tasks', value: String(d.openTasks), link: '/tasks' }
    ];
}
exports.dashboardTiles = dashboardTiles;
// Document text is shown verbatim through interpolation (never innerHTML). This only
// normalises line endings and strips control characters other than tab and newline.
function cleanDocumentText(text) {
    return text.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '');
}
exports.cleanDocumentText = cleanDocumentText;
function todayIso(now = new Date()) {
    return now.toISOString().slice(0, 10);
}
exports.todayIso = todayIso;
// Client-side paging of an already-fetched list; page is clamped into range.
function paginate(rows, page, size) {
    const pages = Math.max(1, Math.ceil(rows.length / size));
    const p = Math.min(Math.max(1, Math.floor(page) || 1), pages);
    return { items: rows.slice((p - 1) * size, p * size), page: p, pages, total: rows.length };
}
exports.paginate = paginate;
// Route to the detail screen for a linked record, when the client has one.
function entityLink(entity, entityId) {
    if (!entity || entityId === null || entityId === '') {
        return null;
    }
    if (entity === 'policy') {
        return ['/policies', String(entityId)];
    }
    if (entity === 'customer') {
        return ['/customers', String(entityId)];
    }
    return null;
}
exports.entityLink = entityLink;
function filterClaims(rows, f) {
    return f === 'all' ? rows : rows.filter(r => r.status === f);
}
exports.filterClaims = filterClaims;
// Remaining reserve on a claim; payments may not exceed it.
function claimRemaining(c) {
    return Math.max(0, c.reserveCents - c.paidCents);
}
exports.claimRemaining = claimRemaining;
function checkClaimPayment(c, cents) {
    if (c.status !== 'open') {
        return 'Claim is ' + c.status;
    }
    if (cents === null || cents <= 0) {
        return 'Enter a positive amount';
    }
    if (cents > claimRemaining(c)) {
        return 'Payment exceeds the remaining reserve of ' + money_1.formatCents(claimRemaining(c));
    }
    return null;
}
exports.checkClaimPayment = checkClaimPayment;
function filterAudit(rows, q) {
    const action = q.action.trim().toLowerCase();
    return rows.filter(r => (!q.outcome || r.outcome === q.outcome) && (!action || r.action.toLowerCase().includes(action)));
}
exports.filterAudit = filterAudit;
