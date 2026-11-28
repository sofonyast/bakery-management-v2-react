import { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import type { ProductionStatus } from '../../types';
import { users } from '../../data/mockData';

const statusLabel: Record<ProductionStatus, string> = {
  pending: 'Pending',
  in_progress: 'In progress',
  ready: 'Ready',
};

const statusDot: Record<ProductionStatus, string> = {
  pending: 'bg-warn',
  in_progress: 'bg-crust',
  ready: 'bg-good',
};

const nextStatus: Record<ProductionStatus, ProductionStatus | null> = {
  pending: 'in_progress',
  in_progress: 'ready',
  ready: null,
};

const actionLabel: Record<ProductionStatus, string> = {
  pending: 'Start',
  in_progress: 'Mark ready',
  ready: '',
};

const userName = (id: string) => users.find(u => u.id === id)?.name ?? 'Unknown';

const formatDue = (date: Date) =>
  new Date(date).toLocaleString('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit' });

export function ProductionTasks() {
  const { state, updateTaskStatus } = useApp();
  const [statusFilter, setStatusFilter] = useState<ProductionStatus | 'all'>('all');

  const tasks = useMemo(() => {
    return state.productionTasks
      .filter(t => statusFilter === 'all' || t.status === statusFilter)
      .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());
  }, [state.productionTasks, statusFilter]);

  const counts = useMemo(() => ({
    all: state.productionTasks.length,
    pending: state.productionTasks.filter(t => t.status === 'pending').length,
    in_progress: state.productionTasks.filter(t => t.status === 'in_progress').length,
    ready: state.productionTasks.filter(t => t.status === 'ready').length,
  }), [state.productionTasks]);

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-medium tracking-tight text-ink">Production</h2>

      <div className="inline-flex gap-1 rounded-lg bg-raised p-1" role="tablist">
        {(['all', 'pending', 'in_progress', 'ready'] as const).map(status => {
          const active = statusFilter === status;
          return (
            <button
              key={status}
              role="tab"
              aria-selected={active}
              onClick={() => setStatusFilter(status)}
              className={`flex h-8 items-center gap-2 rounded-md px-3 text-sm transition-colors duration-150 ${
                active ? 'bg-card font-medium text-ink shadow-[0_1px_2px_rgba(0,0,0,0.06)]' : 'text-ink-2 hover:text-ink'
              }`}
            >
              {status === 'all' ? 'All' : statusLabel[status]}
              <span className="num text-xs text-ink-3">{counts[status]}</span>
            </button>
          );
        })}
      </div>

      {tasks.length === 0 ? (
        <div className="card p-12 text-center text-sm text-ink-3">No tasks match the selected filter.</div>
      ) : (
        <div className="card divide-y divide-line">
          {tasks.map(task => {
            const next = nextStatus[task.status];
            const isOverdue = task.status !== 'ready' && new Date(task.dueAt) < new Date();

            return (
              <div key={task.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4">
                <div className="min-w-56 flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="text-base font-medium text-ink">{task.productName}</h3>
                    <span className="num text-sm text-ink-3">× {task.quantity}</span>
                  </div>
                  {task.notes && <p className="mt-1 text-sm text-ink-2">{task.notes}</p>}
                </div>

                <dl className="grid grid-cols-3 gap-x-6 text-sm">
                  <div>
                    <dt className="text-xs text-ink-3">Due</dt>
                    <dd className={`num ${isOverdue ? 'font-medium text-bad' : 'text-ink'}`}>
                      {formatDue(task.dueAt)}{isOverdue && ' · overdue'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-3">Assigned</dt>
                    <dd className="text-ink">{task.assignedTo ? userName(task.assignedTo) : 'Unassigned'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-3">Created by</dt>
                    <dd className="text-ink-2">{userName(task.createdBy)}</dd>
                  </div>
                </dl>

                <div className="flex w-40 items-center justify-end gap-4">
                  <span className="inline-flex items-center gap-1.5 text-xs text-ink-2">
                    <span className={`size-1.5 rounded-full ${statusDot[task.status]}`} aria-hidden="true" />
                    {statusLabel[task.status]}
                  </span>
                  {next ? (
                    <button
                      onClick={() => updateTaskStatus(task.id, next)}
                      className={next === 'ready' ? 'btn-primary h-8 px-3' : 'btn-secondary h-8 px-3'}
                    >
                      {actionLabel[task.status]}
                    </button>
                  ) : (
                    task.completedAt && (
                      <span className="num text-xs text-ink-3">
                        {new Date(task.completedAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                      </span>
                    )
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
