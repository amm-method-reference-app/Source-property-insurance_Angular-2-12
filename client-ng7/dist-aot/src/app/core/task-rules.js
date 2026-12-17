export function isTaskOverdue(t, today) {
    return t.status === 'open' && !!t.dueDate && t.dueDate < today;
}
// Open tasks first, then earliest due date, tasks without a date last, then id for stability.
export function orderTasks(rows) {
    return rows.slice().sort(function (a, b) {
        if (a.status !== b.status) {
            return a.status === 'open' ? -1 : 1;
        }
        if (a.dueDate !== b.dueDate) {
            if (!a.dueDate) {
                return 1;
            }
            if (!b.dueDate) {
                return -1;
            }
            return a.dueDate < b.dueDate ? -1 : 1;
        }
        return a.id - b.id;
    });
}
export function canCompleteTask(t, user) {
    return !!user && t.status === 'open' && (t.assignee === user.username || user.role === 'admin');
}
export function taskLink(t) {
    if (t.entity === 'policy' && t.entityId) {
        return ['/policies', t.entityId];
    }
    return null;
}
