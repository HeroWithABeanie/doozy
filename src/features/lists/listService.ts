import { addDoc, collection, doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { requireFirestore } from '../../lib/firebase';

export async function createSharedWorkspace(
  name: string,
  partnerEmail: string,
  user: User
) {
  const email = user.email;
  const partner = partnerEmail.trim().toLowerCase();

  if (!email) throw new Error('Your account needs an email address.');
  if (!partner) throw new Error('Enter your partner’s email address.');
  if (partner.toLowerCase() === email.toLowerCase()) {
    throw new Error('Use a different email for your partner.');
  }

  const database = requireFirestore();
  const workspaceReference = doc(collection(database, 'workspaces'));
  const listReference = doc(collection(database, 'lists'));
  const batch = writeBatch(database);

  batch.set(workspaceReference, {
    name: name.trim() || 'Our tasks',
    ownerId: user.uid,
    memberEmails: [email, partner],
    createdAt: serverTimestamp()
  });
  batch.set(listReference, {
    workspaceId: workspaceReference.id,
    name: 'Inbox',
    emoji: '📥',
    color: '#6366f1',
    position: 0,
    createdBy: user.uid,
    memberEmails: [email, partner]
  });

  await batch.commit();
  return workspaceReference.id;
}

export async function createList(
  workspaceId: string,
  name: string,
  createdBy: string,
  memberEmails: string[]
) {
  const reference = await addDoc(collection(requireFirestore(), 'lists'), {
    workspaceId,
    name: name.trim() || 'Untitled list',
    emoji: '📋',
    color: '#6366f1',
    position: Date.now(),
    createdBy,
    memberEmails
  });

  return reference.id;
}
