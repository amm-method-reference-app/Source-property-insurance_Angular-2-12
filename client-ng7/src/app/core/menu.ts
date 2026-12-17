import { Role } from './models';

export interface MenuItem { label: string; path: string; roles?: Role[]; }

// Navigation entries. The roles list only hides links; the server still enforces every permission.
export const MENU: MenuItem[] = [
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

export function visibleMenu(role: Role | null): MenuItem[] {
  if (!role) { return []; }
  return MENU.filter(m => !m.roles || m.roles.indexOf(role) >= 0);
}
