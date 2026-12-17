import { PolicyStatus, Role } from './models';

export type PolicyAction = 'endorse' | 'renew' | 'cancel' | 'invoice' | 'approve' | 'decline' | 'reinstate';

export const ACTION_LABEL: Record<PolicyAction, string> = {
  endorse: 'Endorse', renew: 'Renew', cancel: 'Cancel policy', invoice: 'Create invoice',
  approve: 'Approve referral', decline: 'Decline referral', reinstate: 'Reinstate'
};

export const ACTION_DONE: Record<PolicyAction, string> = {
  endorse: 'Coverage endorsed', renew: 'Renewal policy created', cancel: 'Policy cancelled', invoice: 'Invoice created',
  approve: 'Referral approved', decline: 'Referral declined', reinstate: 'Policy reinstated'
};

const WRITERS: Role[] = ['admin', 'underwriter', 'agent'];
const BILLERS: Role[] = ['admin', 'agent'];
const REFERRERS: Role[] = ['underwriter'];

// Mirrors the server permission table so the screen only offers actions the server will accept.
export function allowedActions(status: PolicyStatus, role: Role | null): PolicyAction[] {
  if (!role) { return []; }
  const out: PolicyAction[] = [];
  const has = (list: Role[]) => list.indexOf(role) >= 0;
  if (status === 'bound') {
    if (has(WRITERS)) { out.push('endorse', 'renew', 'cancel'); }
    if (has(BILLERS)) { out.push('invoice'); }
  } else if (status === 'referred' && has(REFERRERS)) {
    out.push('approve', 'decline');
  } else if (status === 'cancelled' && has(REFERRERS)) {
    out.push('reinstate');
  }
  return out;
}
