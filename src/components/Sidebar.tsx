import { useState, type FormEvent } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Inbox,
  Layers,
  ListTodo,
  LogOut,
  Plus,
  X,
  type LucideIcon
} from 'lucide-react';
import { cn } from '../lib/cn';
import type { TaskList, Workspace } from '../types';

export type SmartView = 'inbox' | 'today' | 'all' | 'completed';
export type ViewState =
  | { type: 'smart'; id: SmartView }
  | { type: 'list'; id: string };

interface SidebarProps {
  workspace: Workspace;
  lists: TaskList[];
  view: ViewState;
  open: boolean;
  userEmail?: string | null;
  onClose: () => void;
  onSelectView: (view: ViewState) => void;
  onAddList: (name: string) => Promise<void>;
  onSignOut: () => Promise<void>;
}

const navItems: Array<{ id: SmartView; label: string; icon: LucideIcon }> = [
  { id: 'inbox', label: 'Inbox', icon: Inbox },
  { id: 'today', label: 'Today', icon: CalendarDays },
  { id: 'all', label: 'All tasks', icon: ListTodo },
  { id: 'completed', label: 'Completed', icon: CheckCircle2 }
];

export function Sidebar({
  workspace,
  lists,
  view,
  open,
  userEmail,
  onClose,
  onSelectView,
  onAddList,
  onSignOut
}: SidebarProps) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);

  async function addList(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    try {
      await onAddList(name);
      setName('');
      setAdding(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-40 w-72 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 md:static',
        open ? 'flex' : 'hidden'
      )}
    >
      <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 dark:border-slate-800">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
          <ListTodo size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold text-slate-900 dark:text-white">{workspace.name}</p>
          <p className="text-xs text-slate-500">Shared workspace</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 md:hidden dark:hover:bg-slate-800"
          aria-label="Close navigation"
        >
          <X size={19} />
        </button>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Task views">
        <div className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = view.type === 'smart' && view.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView({ type: 'smart', id: item.id })}
                className={cn(
                  'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium',
                  active
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-600/20 dark:text-brand-100'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                )}
              >
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}
        </div>
        <div className="mt-7 flex items-center justify-between px-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Lists</p>
          <button
            type="button"
            onClick={() => setAdding((value) => !value)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-brand-600 dark:hover:bg-slate-800"
            aria-label="Add list"
          >
            <Plus size={17} />
          </button>
        </div>
        {adding && (
          <form onSubmit={addList} className="mt-2 px-2">
            <input
              autoFocus
              disabled={busy}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="List name"
              className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-brand-500 dark:border-slate-700"
            />
          </form>
        )}
        <div className="mt-2 space-y-1">
          {[...lists]
            .sort((a, b) => a.position - b.position)
            .map((list) => {
              const active = view.type === 'list' && view.id === list.id;
              return (
                <button
                  key={list.id}
                  type="button"
                  onClick={() => onSelectView({ type: 'list', id: list.id })}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm',
                    active
                      ? 'bg-slate-100 font-semibold text-slate-900 dark:bg-slate-800 dark:text-white'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  )}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: list.color }}
                  />
                  <span className="mr-1">{list.emoji}</span>
                  <span className="truncate">{list.name}</span>
                </button>
              );
            })}
          {lists.length === 0 && (
            <p className="px-3 py-2 text-sm text-slate-400">No lists yet</p>
          )}
        </div>
      </nav>
      <div className="border-t border-slate-100 p-4 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Layers size={16} className="shrink-0 text-slate-400" />
          <p className="min-w-0 flex-1 truncate text-xs text-slate-500">{userEmail}</p>
          <button
            type="button"
            onClick={onSignOut}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
            aria-label="Sign out"
          >
            <LogOut size={17} />
          </button>
        </div>
      </div>
    </aside>
  );
}
