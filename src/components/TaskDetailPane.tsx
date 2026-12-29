import { useEffect, useState, type FormEvent } from 'react';
import { Save, Trash2, X } from 'lucide-react';
import { setTaskStatus, updateTask } from '../features/tasks/taskService';
import type { Priority, Task, TaskList, TaskDraft } from '../types';

function toInputValue(timestamp: number | null) {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

interface TaskDetailPaneProps {
  task: Task;
  lists: TaskList[];
  onClose: () => void;
}

export function TaskDetailPane({ task, lists, onClose }: TaskDetailPaneProps) {
  const [title, setTitle] = useState(task.title);
  const [notes, setNotes] = useState(task.notes);
  const [listId, setListId] = useState(task.listId);
  const [priority, setPriority] = useState<string>(String(task.priority));
  const [dueAt, setDueAt] = useState(toInputValue(task.dueAt));
  const [tags, setTags] = useState(task.tagIds.join(', '));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setTitle(task.title);
    setNotes(task.notes);
    setListId(task.listId);
    setPriority(String(task.priority));
    setDueAt(toInputValue(task.dueAt));
    setTags(task.tagIds.join(', '));
  }, [task]);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) {
      setError('A task needs a title.');
      return;
    }
    setBusy(true);
    setError(null);
    setSaved(false);
    const changes: Partial<TaskDraft> = {
      title,
      notes,
      listId,
      priority: Number(priority) as Priority,
      dueAt: dueAt ? new Date(dueAt) : null,
      tagIds: tags
        .split(/[,\n]/)
        .map((tag) => tag.trim().replace(/^#/, '').toLowerCase())
        .filter(Boolean)
    };
    try {
      await updateTask(task.id, changes);
      setSaved(true);
    } catch {
      setError('We could not save this task.');
    } finally {
      setBusy(false);
    }
  }

  async function trash() {
    setBusy(true);
    try {
      await setTaskStatus(task.id, 'trashed');
      onClose();
    } catch {
      setError('We could not move this task to trash.');
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/30"
      role="dialog"
      aria-modal="true"
      aria-label="Task details"
      onMouseDown={onClose}
    >
      <aside
        className="h-full w-full max-w-md overflow-y-auto bg-white shadow-pane dark:bg-slate-900"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5 dark:border-slate-800">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Task details</p>
            <p className="mt-1 text-sm text-slate-500">{task.status.replace('_', ' ')}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close task details"
          >
            <X size={21} />
          </button>
        </div>
        <form onSubmit={save} className="space-y-5 p-6">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Title
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-base outline-none focus:border-brand-500 dark:border-slate-700"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Notes
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={5}
              className="mt-1 w-full resize-none rounded-xl border border-slate-300 bg-transparent px-3 py-3 outline-none focus:border-brand-500 dark:border-slate-700"
              placeholder="Add notes, links, or context…"
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              List
              <select
                value={listId}
                onChange={(event) => setListId(event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900"
              >
                {lists.map((list) => (
                  <option key={list.id} value={list.id}>
                    {list.emoji} {list.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Priority
              <select
                value={priority}
                onChange={(event) => setPriority(event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="0">None</option>
                <option value="1">High</option>
                <option value="2">Medium</option>
                <option value="3">Low</option>
              </select>
            </label>
          </div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Due date and time
            <input
              type="datetime-local"
              value={dueAt}
              onChange={(event) => setDueAt(event.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 outline-none focus:border-brand-500 dark:border-slate-700"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Tags
            <input
              value={tags}
              onChange={(event) => setTags(event.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 outline-none focus:border-brand-500 dark:border-slate-700"
              placeholder="health, errands"
            />
            <span className="mt-1 block text-xs font-normal text-slate-400">Separate tags with commas.</span>
          </label>
          {error && <p className="text-sm text-red-600">{error}</p>}
          {saved && <p className="text-sm text-emerald-600">Saved.</p>}
          <div className="flex items-center gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
            <button
              type="submit"
              disabled={busy}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              <Save size={18} />
              {busy ? 'Saving…' : 'Save changes'}
            </button>
            <button
              type="button"
              onClick={trash}
              disabled={busy}
              className="flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 font-medium text-red-600 hover:bg-red-50 disabled:opacity-60 dark:border-red-500/30 dark:hover:bg-red-500/10"
            >
              <Trash2 size={18} />
              Trash
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
