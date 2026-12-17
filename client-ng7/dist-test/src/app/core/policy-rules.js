"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ACTION_LABEL = {
    endorse: 'Endorse', renew: 'Renew', cancel: 'Cancel policy', invoice: 'Create invoice',
    approve: 'Approve referral', decline: 'Decline referral', reinstate: 'Reinstate'
};
exports.ACTION_DONE = {
    endorse: 'Coverage endorsed', renew: 'Renewal policy created', cancel: 'Policy cancelled', invoice: 'Invoice created',
    approve: 'Referral approved', decline: 'Referral declined', reinstate: 'Policy reinstated'
};
var WRITERS = ['admin', 'underwriter', 'agent'];
var BILLERS = ['admin', 'agent'];
var REFERRERS = ['underwriter'];
// Mirrors the server permission table so the screen only offers actions the server will accept.
function allowedActions(status, role) {
    if (!role) {
        return [];
    }
    var out = [];
    var has = function (list) { return list.indexOf(role) >= 0; };
    if (status === 'bound') {
        if (has(WRITERS)) {
            out.push('endorse', 'renew', 'cancel');
        }
        if (has(BILLERS)) {
            out.push('invoice');
        }
    }
    else if (status === 'referred' && has(REFERRERS)) {
        out.push('approve', 'decline');
    }
    else if (status === 'cancelled' && has(REFERRERS)) {
        out.push('reinstate');
    }
    return out;
}
exports.allowedActions = allowedActions;
