"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Navigation entries. The roles list only hides links; the server still enforces every permission.
exports.MENU = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Customers', path: '/customers' },
    { label: 'Policies', path: '/policies' },
    { label: 'Claims', path: '/claims' },
    { label: 'Billing', path: '/invoices' },
    { label: 'Tasks', path: '/tasks' },
    { label: 'Documents', path: '/documents' },
    { label: 'Reports', path: '/reports' },
    { label: 'Audit', path: '/audit', roles: ['admin'] },
    { label: 'Jobs', path: '/jobs', roles: ['admin'] },
    { label: 'Users', path: '/users', roles: ['admin'] },
    { label: 'Password', path: '/password' }
];
function visibleMenu(role) {
    if (!role) {
        return [];
    }
    return exports.MENU.filter(function (m) { return !m.roles || m.roles.indexOf(role) >= 0; });
}
exports.visibleMenu = visibleMenu;
