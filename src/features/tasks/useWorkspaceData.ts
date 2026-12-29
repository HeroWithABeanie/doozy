import { useEffect, useState } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { firestore } from '../../lib/firebase';
import type { Task, TaskList } from '../../types';
import { useAuth } from '../auth/AuthProvider';
import { mapList, mapTask } from './mappers';

export function useWorkspaceData(workspaceId: string) {
  const { user } = useAuth();
  const email = user?.email;
  const [tasks, setTasks] = useState<Task[]>([]);
  const [lists, setLists] = useState<TaskList[]>([]);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [listsLoading, setListsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!firestore || !email) {
      setTasksLoading(false);
      setListsLoading(false);
      return;
    }

    setTasksLoading(true);
    setListsLoading(true);

    const tasksQuery = query(
      collection(firestore, 'tasks'),
      where('memberEmails', 'array-contains', email)
    );
    const listsQuery = query(
      collection(firestore, 'lists'),
      where('memberEmails', 'array-contains', email)
    );

    const unsubscribeTasks = onSnapshot(
      tasksQuery,
      (snapshot) => {
        setTasks(
          snapshot.docs
            .map(mapTask)
            .filter((task) => task.workspaceId === workspaceId)
        );
        setError(null);
        setTasksLoading(false);
      },
      () => {
        setError('We could not load tasks. Check your connection and try again.');
        setTasksLoading(false);
      }
    );
    const unsubscribeLists = onSnapshot(
      listsQuery,
      (snapshot) => {
        setLists(
          snapshot.docs
            .map(mapList)
            .filter((list) => list.workspaceId === workspaceId)
        );
        setError(null);
        setListsLoading(false);
      },
      () => {
        setError('We could not load lists. Check your connection and try again.');
        setListsLoading(false);
      }
    );

    return () => {
      unsubscribeTasks();
      unsubscribeLists();
    };
  }, [workspaceId, email]);

  return {
    tasks,
    lists,
    loading: tasksLoading || listsLoading,
    error
  };
}
