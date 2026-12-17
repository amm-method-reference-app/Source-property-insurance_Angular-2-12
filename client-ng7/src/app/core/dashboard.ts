import { Dashboard } from './models';
import { formatCents } from './money';

export interface DashCard { label: string; value: string; link: string; }

export function dashboardCards(d: Dashboard): DashCard[] {
  return [
    { label: 'Customers', value: String(d.customers), link: '/customers' },
    { label: 'Bound policies', value: String(d.boundPolicies), link: '/policies' },
    { label: 'Referred policies', value: String(d.referredPolicies), link: '/policies' },
    { label: 'Open claims', value: String(d.openClaims), link: '/claims' },
    { label: 'Outstanding premium', value: formatCents(d.outstandingCents), link: '/invoices' },
    { label: 'Open tasks', value: String(d.openTasks), link: '/tasks' }
  ];
}
