// Operator descriptions of the batch jobs the server exposes.
export var JOB_INFO = {
    expire: 'Cancels bound policies whose expiry date has passed.',
    invoice: 'Creates an invoice for every bound policy that has none.',
    closeclaims: 'Closes open claims that are fully paid.',
    renewalreminders: 'Creates a renewal task for policies expiring within 60 days.'
};
export function describeJob(name) {
    return JOB_INFO[name] || 'No description available.';
}
// Most recent run per job; runs arrive newest first, so the first one seen wins.
export function lastRuns(runs) {
    var out = {};
    runs.forEach(function (r) { if (!out[r.job]) {
        out[r.job] = r;
    } });
    return out;
}
