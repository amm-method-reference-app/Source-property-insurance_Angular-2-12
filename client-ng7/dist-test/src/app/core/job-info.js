"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Operator descriptions of the batch jobs the server exposes.
exports.JOB_INFO = {
    expire: 'Cancels bound policies whose expiry date has passed.',
    invoice: 'Creates an invoice for every bound policy that has none.',
    closeclaims: 'Closes open claims that are fully paid.',
    renewalreminders: 'Creates a renewal task for policies expiring within 60 days.'
};
function describeJob(name) {
    return exports.JOB_INFO[name] || 'No description available.';
}
exports.describeJob = describeJob;
// Most recent run per job; runs arrive newest first, so the first one seen wins.
function lastRuns(runs) {
    var out = {};
    runs.forEach(function (r) { if (!out[r.job]) {
        out[r.job] = r;
    } });
    return out;
}
exports.lastRuns = lastRuns;
