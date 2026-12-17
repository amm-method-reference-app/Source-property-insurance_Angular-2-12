import { JobRun } from './models';

// Operator descriptions of the batch jobs the server exposes.
export const JOB_INFO: { [name: string]: string } = {
  expire: 'Cancels bound policies whose expiry date has passed.',
  invoice: 'Creates an invoice for every bound policy that has none.',
  closeclaims: 'Closes open claims that are fully paid.',
  renewalreminders: 'Creates a renewal task for policies expiring within 60 days.'
};

export function describeJob(name: string): string {
  return JOB_INFO[name] || 'No description available.';
}

// Most recent run per job; runs arrive newest first, so the first one seen wins.
export function lastRuns(runs: JobRun[]): { [job: string]: JobRun } {
  const out: { [job: string]: JobRun } = {};
  runs.forEach(r => { if (!out[r.job]) { out[r.job] = r; } });
  return out;
}
