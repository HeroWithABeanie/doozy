export type Priority = 0 | 1 | 2 | 3;

export type TaskStatus = 'active' | 'completed' | 'wont_do' | 'trashed';

export interface Workspace {
  id: string;
  name: string;
  ownerId: string;
  memberEmails: string[];
}

export interface TaskList {
  id: string;
  workspaceId: string;
  name: string;
  emoji: string;
  color: string;
  position: number;
  createdBy: string;
}

export interface Task {
  id: string;
  workspaceId: string;
  listId: string;
  createdBy: string;
  assigneeId: string | null;
  title: string;
  notes: string;
  status: TaskStatus;
  priority: Priority;
  dueAt: number | null;
  completedAt: number | null;
  tagIds: string[];
  position: number;
  createdAt: number | null;
  updatedAt: number | null;
}

export interface TaskDraft {
  listId: string;
  title: string;
  notes?: string;
  status?: TaskStatus;
  priority?: Priority;
  dueAt?: Date | null;
  tagIds?: string[];
}

export interface ParsedTaskInput {
  title: string;
  dueAt: Date | null;
  priority: Priority;
  tagIds: string[];
}
