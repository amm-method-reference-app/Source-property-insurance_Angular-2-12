// Shared DTOs mirroring the Express API. Money is carried as integer cents.
export type Role = 'admin' | 'underwriter' | 'agent' | 'adjuster' | 'viewer';
export type PolicyStatus = 'quoted' | 'referred' | 'bound' | 'cancelled';

export interface User { id: number; username: string; fullName: string; role: Role; }
export interface LoginResult { token: string; user: User; }
export interface CustomerRow { id: number; fullName: string; email: string; }
export interface NewCustomer {
  fullName: string; email: string; phone: string; address: string; propertyType: string; yearBuilt: number;
}
export interface CreatedCustomer { customerId: number; propertyId: number; }
export interface Quote { propertyId: number; coverageLimitCents: number; premiumCents: number; referred: boolean; }
export interface PolicyRow { id: number; policyNo: string; status: PolicyStatus; premiumCents: number; coverageLimitCents: number; }
export interface BoundPolicy { policyId: number; policyNo: string; status: PolicyStatus; }
export interface ClaimRow { id: number; claimNo: string; status: string; reserveCents: number; paidCents: number; }
export interface AuditRow { id: number; username: string; action: string; entity: string; entity_id: string; outcome: string; at: string; }

// ---- operations DTOs (billing, tasks, documents, jobs, admin, dashboard) ----
export type InvoiceStatus = 'open' | 'paid' | 'void';
export type DocEntity = 'customer' | 'policy' | 'claim';
export interface InvoiceRow { id: number; policyNo: string; amountCents: number; paidCents: number; dueDate: string; status: InvoiceStatus; }
export interface InvoiceCreated { invoiceId: number; amountCents: number; }
export interface InvoicePaid { invoiceId: number; paidCents: number; balanceCents: number; }
export interface Endorsed { policyId: number; coverageLimitCents: number; premiumCents: number; }
export interface Renewed { policyId: number; policyNo: string; }
export interface TaskRow { id: number; title: string; entity: string | null; entityId: string | null; assignee: string; dueDate: string | null; status: 'open' | 'done'; }
export interface NewTask { title: string; assignee: string; dueDate: string; entity?: string; entityId?: string; }
export interface DocumentRow { id: number; entity: DocEntity; entityId: number; title: string; createdBy: string; createdAt: string; }
export interface DocumentBody { id: number; entity: DocEntity; entityId: number; title: string; content: string; }
export interface JobRun { id: number; job: string; startedAt: string; affected: number; outcome: 'ok' | 'failed'; detail: string | null; }
export interface JobsView { jobs: string[]; runs: JobRun[]; }
export interface JobResult { job: string; affected: number; outcome: string; }
export interface UserRow { id: number; username: string; fullName: string; role: Role; active: number; lockedUntil: string | null; }
export interface Dashboard {
  customers: number; boundPolicies: number; referredPolicies: number; openClaims: number; outstandingCents: number; openTasks: number;
}
export interface PropertyRow { id: number; address: string; propertyType: string; yearBuilt: number; }
export interface PolicySummary {
  id: number; policyNo: string; status: PolicyStatus; propertyId: number; premiumCents: number;
  coverageLimitCents: number; effectiveDate: string; expiryDate: string;
}
export interface CustomerDetail { id: number; fullName: string; email: string; phone: string; properties: PropertyRow[]; policies: PolicySummary[]; }
export interface PolicyClaim { id: number; claimNo: string; status: string; reserveCents: number; paidCents: number; }
export interface PolicyInvoice { id: number; amountCents: number; paidCents: number; dueDate: string; status: InvoiceStatus; }
export interface PolicyDetail {
  id: number; policyNo: string; status: PolicyStatus; customerId: number; customerName: string; propertyId: number; address: string;
  yearBuilt: number; premiumCents: number; coverageLimitCents: number; effectiveDate: string; expiryDate: string;
  claims: PolicyClaim[]; invoices: PolicyInvoice[];
}
