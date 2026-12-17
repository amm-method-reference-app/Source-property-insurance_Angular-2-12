import { TaskRow, User } from './models';

export function isTaskOverdue(t: TaskRow, today: string): boolean {
  return t.status === 'open' && !!t.dueDate && t.dueDate < today;
}

// Open tasks first, then earliest due date, tasks without a date last, then id for stability.
export function orderTasks(rows: TaskRow[]): TaskRow[] {
  return rows.slice().sort((a, b) => {
    if (a.status !== b.status) { return a.status === 'open' ? -1 : 1; }
    if (a.dueDate !== b.dueDate) {
      if (!a.dueDate) { return 1; }
      if (!b.dueDate) { return -1; }
      return a.dueDate < b.dueDate ? -1 : 1;
    }
    return a.id - b.id;
  });
}

export function canCompleteTask(t: TaskRow, user: User | null): boolean {
  return !!user && t.status === 'open' && (t.assignee === user.username || user.role === 'admin');
}

export function taskLink(t: TaskRow): string[] | null {
  if (t.entity === 'policy' && t.entityId) { return ['/policies', t.entityId]; }
  return null;
}
