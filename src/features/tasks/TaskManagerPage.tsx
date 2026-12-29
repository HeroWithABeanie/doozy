import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { signOut } from 'firebase/auth';
import { isToday } from 'date-fns';
import { Menu, Moon, Plus, Sun } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Sidebar, type ViewState } from '../../components/Sidebar';
import { TaskDetailPane } from '../../components/TaskDetailPane';
import { TaskRow } from '../../components/TaskRow';
import { requireAuth } from '../../lib/firebase';
import type { Task, Workspace } from '../../types';
import { useAuth } from '../auth/AuthProvider';
import { createList } from '../lists/listService';
import { parseTaskInput } from './parser';
import { createTask, setTaskStatus } from './taskService';
import { useWorkspaceData } from './useWorkspaceData';

const viewTitles = {
  inbox: 'Inbox',
  today: 'Today',
  all: 'All tasks',
  completed: 'Completed'
} as const;

export function TaskManagerPage({ workspace }: { workspace: Workspace }) {
  const { user } = useAuth();
  const { taskId } = useParams();
  const navigate = useNavigate();
  const { tasks, lists, loading, error: loadError } = useWorkspaceData(workspace.id);
  const [view, setView] = useState<ViewState>({ type: 'smart', id: 'inbox' });
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [quickInput, setQuickInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [dark, setDark] = useState(
    () => window.localStorage.getItem('doozy-theme') === 'dark'
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    window.localStorage.setItem('doozy-theme', dark ? 'dark' : 'light');
  }, [dark]);

  const inboxList = lists.find((list) => list.name === 'Inbox') ?? lists[0];
  const inboxListId = inboxList?.id;
  const selectedTask = taskId ? tasks.find((task) => task.id === taskId) : undefined;
  const title =
    view.type === 'list'
      ? lists.find((list) => list.id === view.id)?.name ?? 'List'
      : viewTitles[view.id];

  const visibleTasks = useMemo(() => {
    let filtered: Task[];
    if (view.type === 'list') {
      filtered = tasks.filter((task) => task.status === 'active' && task.listId === view.id);
    } else if (view.id === 'completed') {
      filtered = tasks.filter((task) => task.status === 'completed');
    } else {
      const active = tasks.filter((task) => task.status === 'active');
      if (view.id === 'today') {
        filtered = active.filter((task) => task.dueAt && isToday(new Date(task.dueAt)));
      } else if (view.id === 'inbox') {
        filtered = active.filter((task) => task.listId === inboxListId);
      } else {
        filtered = active;
      }
    }

    return [...filtered].sort((a, b) => {
      if (view.type === 'smart' && view.id === 'completed') {
        return (b.updatedAt ?? 0) - (a.updatedAt ?? 0);
      }
      if (a.dueAt && b.dueAt && a.dueAt !== b.dueAt) return a.dueAt - b.dueAt;
      if (a.dueAt && !b.dueAt) return -1;
      if (!a.dueAt && b.dueAt) return 1;
      return b.position - a.position;
    });
  }, [tasks, view, inboxListId]);

  async function quickAdd(event: FormEvent) {
    event.preventDefault();
    if (!quickInput.trim() || !user) return;
    const listId = view.type === 'list' ? view.id : inboxListId;
    if (!listId) {
      setActionError('Create a list before adding a task.');
      return;
    }
    setBusy(true);
    setActionError(null);
    try {
      const parsed = parseTaskInput(quickInput);
      await createTask(workspace.id, { listId, ...parsed }, user.uid, workspace.memberEmails);
      setQuickInput('');
    } catch {
      setActionError('We could not add that task. Try again.');
    } finally {
      setBusy(false);
    }
  }

  async function toggleTask(task: Task) {
    setActionError(null);
    try {
      await setTaskStatus(task.id, task.status === 'active' ? 'completed' : 'active');
    } catch {
      setActionError('We could not update that task.');
    }
  }

  async function addList(name: string) {
    if (!user) return;
    const id = await createList(workspace.id, name, user.uid, workspace.memberEmails);
    setView({ type: 'list', id });
  }

  const error = actionError ?? loadError;

  return (
    <div className="h-screen overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="flex h-full">
        {sidebarOpen && (
          <button
            type="button"
            className="fixed inset-0 z-30 bg-slate-950/30 md:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation overlay"
          />
        )}
        <Sidebar
          workspace={workspace}
          lists={lists}
          view={view}
          open={sidebarOpen}
          userEmail={user?.email}
          onClose={() => setSidebarOpen(false)}
          onSelectView={(nextView) => {
            setView(nextView);
            navigate('/');
          }}
          onAddList={addList}
          onSignOut={() => signOut(requireAuth())}
        />
        <main className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center gap-3 border-b border-slate-200 bg-white/80 px-4 py-4 backdrop-blur md:px-8 dark:border-slate-800 dark:bg-slate-900/80">
            <button
              type="button"
              onClick={() => setSidebarOpen((open) => !open)}
              className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Toggle navigation"
            >
              <Menu size={21} />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-xl font-bold md:text-2xl">{title}</h1>
              <p className="text-xs text-slate-500">
                {visibleTasks.length} {visibleTasks.length === 1 ? 'task' : 'tasks'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDark((value) => !value)}
              className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label={dark ? 'Use light theme' : 'Use dark theme'}
            >
              {dark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </header>
          <div className="flex-1 overflow-y-auto p-4 md:p-8">
            <div className="mx-auto max-w-3xl">
              <form
                onSubmit={quickAdd}
                className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm focus-within:border-brand-500 dark:border-slate-700 dark:bg-slate-900"
              >
                <Plus className="ml-2 shrink-0 text-slate-400" size={20} />
                <input
                  value={quickInput}
                  onChange={(event) => setQuickInput(event.target.value)}
                  className="min-w-0 flex-1 bg-transparent px-1 py-2 outline-none"
                  placeholder="Add a task… try “Call dentist Friday 3pm !1 #health”"
                  aria-label="Quick add task"
                />
                <button
                  type="submit"
                  disabled={busy || !quickInput.trim()}
                  className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
                >
                  Add
                </button>
              </form>
              <p className="mt-2 px-1 text-xs text-slate-400">
                Dates are parsed automatically. Use !1 for high, !2 for medium, !3 for low, and #tags.
              </p>
              {error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-600 dark:bg-red-500/10">{error}</p>}
              <section className="mt-6 space-y-2" aria-label="Tasks">
                {loading ? (
                  <div className="flex items-center gap-3 rounded-2xl bg-white p-6 text-slate-500 dark:bg-slate-900">
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
                    Loading tasks…
                  </div>
                ) : visibleTasks.length > 0 ? (
                  visibleTasks.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      list={lists.find((list) => list.id === task.listId)}
                      onToggle={() => toggleTask(task)}
                      onOpen={() => navigate(`/tasks/${task.id}`)}
                    />
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900/60">
                    <p className="text-lg font-semibold text-slate-700 dark:text-slate-200">Nothing here yet</p>
                    <p className="mt-2 text-sm text-slate-500">Add a task above and it will show up here.</p>
                  </div>
                )}
              </section>
            </div>
          </div>
        </main>
      </div>
      {selectedTask && (
        <TaskDetailPane
          task={selectedTask}
          lists={lists}
          onClose={() => navigate('/')}
        />
      )}
    </div>
  );
}
