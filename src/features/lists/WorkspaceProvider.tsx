import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { firestore } from '../../lib/firebase';
import type { Workspace } from '../../types';
import { useAuth } from '../auth/AuthProvider';
import { mapWorkspace } from '../tasks/mappers';

interface WorkspaceContextValue {
  workspace: Workspace | null;
  loading: boolean;
  error: string | null;
}

const WorkspaceContext = createContext<WorkspaceContextValue>({
  workspace: null,
  loading: true,
  error: null
});

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const email = user?.email;

  useEffect(() => {
    if (!firestore || !email) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const workspacesQuery = query(
      collection(firestore, 'workspaces'),
      where('memberEmails', 'array-contains', email)
    );

    return onSnapshot(
      workspacesQuery,
      (snapshot) => {
        setWorkspace(snapshot.empty ? null : mapWorkspace(snapshot.docs[0]));
        setError(null);
        setLoading(false);
      },
      () => {
        setError('We could not load your shared workspace.');
        setLoading(false);
      }
    );
  }, [email]);

  const value = useMemo(() => ({ workspace, loading, error }), [workspace, loading, error]);

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  return useContext(WorkspaceContext);
}
