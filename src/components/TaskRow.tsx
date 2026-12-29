import { format, isToday, isTomorrow } from 'date-fns';
import { Check } from 'lucide-react';
import { cn } from '../lib/cn';
import type { Priority, Task, TaskList } from '../types';

const priorityLabels: Record<Priority, string> = {
  0: '',
  1: 'High',
  2: 'Medium',
  3: 'Low'
};

function dueLabel(timestamp: number) {
  const date = new Date(timestamp);
  if (isToday(date)) return `Today, ${format(date, 'p')}`;
  if (isTomorrow(date)) return `Tomorrow, ${format(date, 'p')}`;
  return format(date, 'MMM d, p');
}

interface TaskRowProps {
  task: Task;
  list?: TaskList;
  onToggle: () => Promise<void>;
  onOpen: () => void;
}

export function TaskRow({ task, list, onToggle, onOpen }: TaskRowProps) {
  const completed = task.status === 'completed';

  return (
    <div className="group flex items-start gap-3 rounded-2xl border border-transparent bg-white px-4 py-3 shadow-sm transition hover:border-slate-200 dark:bg-slate-900 dark:hover:border-slate-700">
      <button
        type="button"
        onClick={onToggle}
        className={cn(
          'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2',
          completed
            ? 'border-emerald-500 bg-emerald-500 text-white'
            : 'border-slate-300 text-transparent hover:border-brand-500 dark:border-slate-600'
        )}
        aria-label={completed ? `Mark ${task.title} active` : `Complete ${task.title}`}
      >
        <Check size={13} strokeWidth={3} />
      </button>
      <button type="button" onClick={onOpen} className="min-w-0 flex-1 text-left">
        <span
          className={cn(
            'block truncate font-medium text-slate-800 dark:text-slate-100',
            completed && 'text-slate-400 line-through dark:text-slate-500'
          )}
        >
          {task.title}
        </span>
        <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
          {list && (
            <span className="inline-flex items-center gap-1">
              <span>{list.emoji}</span>
              {list.name}
            </span>
          )}
          {task.dueAt && <span>{dueLabel(task.dueAt)}</span>}
          {task.priority !== 0 && (
            <span
              className={cn(
                'rounded-full px-2 py-0.5 font-medium',
                task.priority === 1
                  ? 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-300'
                  : task.priority === 2
                    ? 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300'
                    : 'bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300'
              )}
            >
              {priorityLabels[task.priority]}
            </span>
          )}
          {task.tagIds.map((tag) => (
            <span key={tag} className="text-brand-600 dark:text-brand-100">
              #{tag}
            </span>
          ))}
        </span>
      </button>
    </div>
  );
}
