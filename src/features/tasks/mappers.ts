import type { DocumentData, QueryDocumentSnapshot } from 'firebase/firestore';
import type { Priority, Task, TaskList, TaskStatus, Workspace } from '../../types';

export function mapTask(snapshot: QueryDocumentSnapshot<DocumentData>): Task {
  const data = snapshot.data();

  return {
    id: snapshot.id,
    workspaceId: data.workspaceId,
    listId: data.listId,
    createdBy: data.createdBy,
    assigneeId: data.assigneeId ?? null,
    title: data.title,
    notes: data.notes ?? '',
    status: data.status as TaskStatus,
    priority: data.priority as Priority,
    dueAt: data.dueAt?.toMillis() ?? null,
    completedAt: data.completedAt?.toMillis() ?? null,
    tagIds: data.tagIds ?? [],
    position: data.position ?? 0,
    createdAt: data.createdAt?.toMillis() ?? null,
    updatedAt: data.updatedAt?.toMillis() ?? null
  };
}

export function mapList(snapshot: QueryDocumentSnapshot<DocumentData>): TaskList {
  const data = snapshot.data();

  return {
    id: snapshot.id,
    workspaceId: data.workspaceId,
    name: data.name,
    emoji: data.emoji ?? '📋',
    color: data.color ?? '#6366f1',
    position: data.position ?? 0,
    createdBy: data.createdBy
  };
}

export function mapWorkspace(snapshot: QueryDocumentSnapshot<DocumentData>): Workspace {
  const data = snapshot.data();

  return {
    id: snapshot.id,
    name: data.name,
    ownerId: data.ownerId,
    memberEmails: data.memberEmails ?? []
  };
}
