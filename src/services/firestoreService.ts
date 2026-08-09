import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  getDocs
} from 'firebase/firestore';
import { db, auth } from '../firebase/config';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error Details:', JSON.stringify(errInfo));
  return errInfo;
}

export function sanitizeForFirestore(obj: any): any {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map(sanitizeForFirestore);
  }
  const cleanObj: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      cleanObj[key] = sanitizeForFirestore(value);
    }
  }
  return cleanObj;
}

export class FirestoreService {
  /**
   * Subscribe to real-time updates for a user's collection in Firestore.
   */
  static subscribeCollection<T extends { id: string; userId?: string }>(
    collectionName: string,
    userId: string,
    onData: (data: T[]) => void,
    onError?: (err: any) => void
  ) {
    try {
      const colRef = collection(db, collectionName);
      const q = query(colRef, where('userId', '==', userId));
      
      return onSnapshot(
        q,
        (snapshot) => {
          const items: T[] = [];
          snapshot.forEach((docSnap) => {
            items.push({ id: docSnap.id, ...docSnap.data() } as T);
          });
          onData(items);
        },
        (err) => {
          handleFirestoreError(err, OperationType.GET, collectionName);
          if (onError) onError(err);
        }
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, collectionName);
      if (onError) onError(err);
      return () => {};
    }
  }

  /**
   * Save or update a document in a Firestore collection.
   */
  static async saveDocument<T extends { id: string; userId?: string }>(
    collectionName: string,
    data: T
  ): Promise<void> {
    try {
      const docRef = doc(db, collectionName, data.id);
      const payload = sanitizeForFirestore({
        ...data,
        updatedAt: new Date().toISOString(),
      });
      await setDoc(docRef, payload, { merge: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `${collectionName}/${data.id}`);
      throw err;
    }
  }

  /**
   * Delete a document from a Firestore collection.
   */
  static async deleteDocument(collectionName: string, docId: string): Promise<void> {
    try {
      const docRef = doc(db, collectionName, docId);
      await deleteDoc(docRef);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `${collectionName}/${docId}`);
      throw err;
    }
  }

  /**
   * Seed initial demo data to Firestore if collection is empty for new user.
   */
  static async seedInitialDataIfEmpty(
    userId: string,
    collectionName: string,
    demoItems: any[]
  ): Promise<void> {
    try {
      const colRef = collection(db, collectionName);
      const q = query(colRef, where('userId', '==', userId));
      const snap = await getDocs(q);
      
      if (snap.empty && demoItems && demoItems.length > 0) {
        for (const item of demoItems) {
          const docRef = doc(db, collectionName, item.id);
          const payload = sanitizeForFirestore({ ...item, userId, createdAt: new Date().toISOString() });
          await setDoc(docRef, payload);
        }
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, collectionName);
    }
  }
}
