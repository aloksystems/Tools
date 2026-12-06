import { collection, deleteDoc, doc, getDocs, onSnapshot, setDoc, type Firestore, type Unsubscribe } from 'firebase/firestore'
import { getFirebaseAuth, getFirestoreDb } from './firebase'
import { newId } from './types'

export type CloudTable = 'transactions' | 'debts' | 'debtPayments'
export const CLOUD_TABLES: CloudTable[] = ['transactions', 'debts', 'debtPayments']

interface Session {
  fs: Firestore
  uid: string
}

/** Cloud data is keyed to the signed-in user; there is no local fallback. */
function requireSession(): Session {
  const fs = getFirestoreDb()
  const uid = getFirebaseAuth()?.currentUser?.uid
  if (!fs || !uid) throw new Error('Sign in to access your data.')
  return { fs, uid }
}

function tableCollection(session: Session, table: CloudTable) {
  return collection(session.fs, 'users', session.uid, table)
}

/** Firestore rejects `undefined` field values; strip them before writing. */
function sanitize(record: object): Record<string, unknown> {
  const clean: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(record)) {
    if (value !== undefined) clean[key] = value
  }
  return clean
}

function nowIso() {
  return new Date().toISOString()
}

export async function listRecords<T>(table: CloudTable): Promise<(T & { id: string })[]> {
  const session = requireSession()
  const snapshot = await getDocs(tableCollection(session, table))
  return snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }) as unknown as T & { id: string })
}

export async function createRecord<T>(table: CloudTable, data: T): Promise<T & { id: string; createdAt: string; updatedAt: string }> {
  const session = requireSession()
  const id = newId()
  const timestamp = nowIso()
  const record = { ...data, id, createdAt: timestamp, updatedAt: timestamp }
  await setDoc(doc(tableCollection(session, table), id), sanitize(record))
  return record as T & { id: string; createdAt: string; updatedAt: string }
}

export async function updateRecord(table: CloudTable, id: string, changes: object): Promise<void> {
  const session = requireSession()
  await setDoc(doc(tableCollection(session, table), id), sanitize({ ...changes, updatedAt: nowIso() }), { merge: true })
}

export async function removeRecord(table: CloudTable, id: string): Promise<void> {
  const session = requireSession()
  await deleteDoc(doc(tableCollection(session, table), id))
}

/** Replaces every row in a table with `records` (used by backup restore). */
export async function replaceAllRaw<T>(table: CloudTable, records: (T & { id: string })[]): Promise<void> {
  const session = requireSession()
  const ref = tableCollection(session, table)
  const snapshot = await getDocs(ref)
  await Promise.all(snapshot.docs.map((entry) => deleteDoc(entry.ref)))
  await Promise.all(records.map((record) => setDoc(doc(ref, record.id), sanitize(record))))
}

export async function clearAllRecords(): Promise<void> {
  const session = requireSession()
  for (const table of CLOUD_TABLES) {
    const snapshot = await getDocs(tableCollection(session, table))
    await Promise.all(snapshot.docs.map((entry) => deleteDoc(entry.ref)))
  }
}

/**
 * Subscribes to live Firestore changes for every table and calls `onChange`
 * so the UI can refresh when another device edits the data. Returns an
 * unsubscribe function.
 */
export function subscribeToCloud(onChange: () => void): Unsubscribe {
  const fs = getFirestoreDb()
  const uid = getFirebaseAuth()?.currentUser?.uid
  if (!fs || !uid) return () => {}
  const unsubscribers = CLOUD_TABLES.map((table) =>
    onSnapshot(
      tableCollection({ fs, uid }, table),
      () => onChange(),
      (error) => {
        // Ignore transient real-time errors; next change / manual refresh recovers.
        console.error('Realtime cloud error:', error)
      },
    ),
  )
  return () => unsubscribers.forEach((unsub) => unsub())
}
