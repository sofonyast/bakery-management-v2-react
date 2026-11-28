import { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import type { ProductionStatus } from '../../types';
import { users } from '../../data/mockData';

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

  const getNextStatus = (current: ProductionStatus): ProductionStatus | null => {
    switch (current) {
      case 'pending': return 'in_progress';
      case 'in_progress': return 'ready';
      case 'ready': return null;
    }
  };

  const getStatusLabel = (status: ProductionStatus): string => {
    switch (status) {
      case 'pending': return 'Pending';
      case 'in_progress': return 'In Progress';
      case 'ready': return 'Ready';
    }
  };

  const getStatusColor = (status: ProductionStatus): string => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'ready': return 'bg-green-100 text-green-800';
    }
  };

  const getActionLabel = (status: ProductionStatus): string => {
    switch (status) {
      case 'pending': return 'Start Task';
      case 'in_progress': return 'Mark Ready';
      case 'ready': return '';
    }
  };

  return (
    <div className="p-6 space-y-4">
      <h2 className="text-2xl font-bold text-gray-900">Production Tasks</h2>

      {/* Status Filter Tabs */}
      <div className="flex gap-2">
        {(['all', 'pending', 'in_progress', 'ready'] as const).map(status => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              statusFilter === status
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {status === 'all' ? 'All' : getStatusLabel(status)} ({counts[status]})
          </button>
        ))}
      </div>

      {/* Tasks */}
      {tasks.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-500">No tasks match the selected filter.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map(task => {
            const nextStatus = getNextStatus(task.status);
            const isOverdue = task.status !== 'ready' && new Date(task.dueAt) < new Date();

            return (
              <div
                key={task.id}
                className={`bg-white rounded-lg shadow p-4 border-l-4 ${
                  isOverdue ? 'border-red-500' :
                  task.status === 'ready' ? 'border-green-500' :
                  'border-blue-500'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-semibold text-gray-900">{task.productName}</h3>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                        {getStatusLabel(task.status)}
                      </span>
                      {isOverdue && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          Overdue
                        </span>
                      )}
                    </div>
                    <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm text-gray-600">
                      <div>
                        <span className="text-gray-400">Quantity:</span>{' '}
                        <span className="font-medium">{task.quantity}</span>
                      </div>
                      <div>
                        <span className="text-gray-400">Assigned:</span>{' '}
                        <span className="font-medium">
                          {task.assignedTo
                            ? users.find(u => u.id === task.assignedTo)?.name ?? 'Unknown'
                            : 'Unassigned'}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-400">Due:</span>{' '}
                        <span className="font-medium">{new Date(task.dueAt).toLocaleDateString()}</span>
                      </div>
                      <div>
                        <span className="text-gray-400">Created by:</span>{' '}
                        <span className="font-medium">
                          {users.find(u => u.id === task.createdBy)?.name ?? 'Unknown'}
                        </span>
                      </div>
                    </div>
                    {task.notes && (
                      <p className="mt-2 text-sm text-gray-500 italic">{task.notes}</p>
                    )}
                    {task.completedAt && (
                      <p className="mt-1 text-sm text-green-600">
                        Completed: {new Date(task.completedAt).toLocaleString()}
                      </p>
                    )}
                  </div>

                  {nextStatus && (
                    <button
                      onClick={() => updateTaskStatus(task.id, nextStatus)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap ${
                        nextStatus === 'ready'
                          ? 'bg-green-600 text-white hover:bg-green-700'
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                    >
                      {getActionLabel(task.status)}
                    </button>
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
