import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  type DocumentData,
  serverTimestamp,
  Timestamp,
  updateDoc
} from 'firebase/firestore';
import { requireFirestore } from '../../lib/firebase';
import type { TaskDraft, TaskStatus } from '../../types';

export async function createTask(
  workspaceId: string,
  draft: TaskDraft,
  createdBy: string,
  memberEmails: string[]
) {
  const reference = await addDoc(collection(requireFirestore(), 'tasks'), {
    workspaceId,
    memberEmails,
    listId: draft.listId,
    createdBy,
    assigneeId: null,
    title: draft.title.trim(),
    notes: draft.notes ?? '',
    status: draft.status ?? 'active',
    priority: draft.priority ?? 0,
    dueAt: draft.dueAt ? Timestamp.fromDate(draft.dueAt) : null,
    completedAt: draft.status === 'completed' ? serverTimestamp() : null,
    tagIds: draft.tagIds ?? [],
    position: Date.now(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });

  return reference.id;
}

export async function updateTask(
  taskId: string,
  changes: Partial<Omit<TaskDraft, 'listId'>> & { listId?: string }
) {
  const data: DocumentData = { updatedAt: serverTimestamp() };

  if (changes.listId !== undefined) data.listId = changes.listId;
  if (changes.title !== undefined) data.title = changes.title.trim();
  if (changes.notes !== undefined) data.notes = changes.notes;
  if (changes.status !== undefined) data.status = changes.status;
  if (changes.priority !== undefined) data.priority = changes.priority;
  if (changes.dueAt !== undefined) {
    data.dueAt = changes.dueAt ? Timestamp.fromDate(changes.dueAt) : null;
  }
  if (changes.tagIds !== undefined) data.tagIds = changes.tagIds;

  await updateDoc(doc(requireFirestore(), 'tasks', taskId), data);
}

export async function setTaskStatus(taskId: string, status: TaskStatus) {
  await updateDoc(doc(requireFirestore(), 'tasks', taskId), {
    status,
    completedAt: status === 'completed' ? serverTimestamp() : null,
    updatedAt: serverTimestamp()
  });
}

export async function deleteTaskForever(taskId: string) {
  await deleteDoc(doc(requireFirestore(), 'tasks', taskId));
}
