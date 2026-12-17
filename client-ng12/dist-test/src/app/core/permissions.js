"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.menuFor = exports.MENU = exports.hasPermission = exports.ROLE_PERMISSIONS = void 0;
exports.ROLE_PERMISSIONS = {
    admin: ['customer.write', 'policy.write', 'claim.write', 'payment.write', 'audit.read', 'billing.write', 'task.write', 'job.run', 'user.admin'],
    underwriter: ['customer.write', 'policy.write', 'policy.refer', 'task.write'],
    agent: ['customer.write', 'policy.write', 'billing.write', 'task.write'],
    adjuster: ['claim.write', 'payment.write', 'task.write'],
    viewer: []
};
function hasPermission(role, perm) {
    return !!role && exports.ROLE_PERMISSIONS[role].includes(perm);
}
exports.hasPermission = hasPermission;
exports.MENU = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/customers', label: 'Customers' },
    { path: '/policies', label: 'Policies' },
    { path: '/claims', label: 'Claims' },
    { path: '/billing', label: 'Billing' },
    { path: '/tasks', label: 'Tasks' },
    { path: '/documents', label: 'Documents' },
    { path: '/reports', label: 'Reports' },
    { path: '/audit', label: 'Audit', needs: 'audit.read' },
    { path: '/jobs', label: 'Jobs', needs: 'job.run' },
    { path: '/users', label: 'Users', needs: 'user.admin' },
    { path: '/account', label: 'Account' }
];
function menuFor(role) {
    if (!role) {
        return [];
    }
    return exports.MENU.filter(m => !m.needs || hasPermission(role, m.needs));
}
exports.menuFor = menuFor;
