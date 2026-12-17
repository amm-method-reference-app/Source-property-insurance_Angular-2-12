"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var money_1 = require("./money");
function dashboardCards(d) {
    return [
        { label: 'Customers', value: String(d.customers), link: '/customers' },
        { label: 'Bound policies', value: String(d.boundPolicies), link: '/policies' },
        { label: 'Referred policies', value: String(d.referredPolicies), link: '/policies' },
        { label: 'Open claims', value: String(d.openClaims), link: '/claims' },
        { label: 'Outstanding premium', value: money_1.formatCents(d.outstandingCents), link: '/invoices' },
        { label: 'Open tasks', value: String(d.openTasks), link: '/tasks' }
    ];
}
exports.dashboardCards = dashboardCards;
