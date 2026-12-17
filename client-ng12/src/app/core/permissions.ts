import { Role } from './models';

// Client copy of the server's role table, used only to hide controls a role cannot use.
// The server's Service.authorize remains the enforcement point.
export type Permission =
  | 'customer.write' | 'policy.write' | 'policy.refer' | 'claim.write' | 'payment.write'
  | 'audit.read' | 'billing.write' | 'task.write' | 'job.run' | 'user.admin';

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  admin: ['customer.write', 'policy.write', 'claim.write', 'payment.write', 'audit.read', 'billing.write', 'task.write', 'job.run', 'user.admin'],
  underwriter: ['customer.write', 'policy.write', 'policy.refer', 'task.write'],
  agent: ['customer.write', 'policy.write', 'billing.write', 'task.write'],
  adjuster: ['claim.write', 'payment.write', 'task.write'],
  viewer: []
};

export function hasPermission(role: Role | null | undefined, perm: Permission): boolean {
  return !!role && ROLE_PERMISSIONS[role].includes(perm);
}

export interface MenuItem { path: string; label: string; needs?: Permission; }

export const MENU: MenuItem[] = [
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

export function menuFor(role: Role | null | undefined): MenuItem[] {
  if (!role) { return []; }
  return MENU.filter(m => !m.needs || hasPermission(role, m.needs));
}
