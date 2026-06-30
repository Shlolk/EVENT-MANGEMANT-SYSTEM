import { getFirestore, admin } from './index';
import type { 
  DocumentData, 
  DocumentSnapshot, 
  QueryDocumentSnapshot, 
  WhereFilterOp,
  OrderByDirection,
} from 'firebase-admin/firestore';

type DocData = DocumentData;
type CollectionName = string;

interface WhereClause {
  field: string;
  op: WhereFilterOp;
  value: any;
}

interface OrderByClause {
  field: string;
  direction?: OrderByDirection;
}

interface QueryOpts {
  where?: WhereClause[];
  orderBy?: OrderByClause | OrderByClause[];
  limit?: number;
  offset?: number;
  select?: string[];
}

interface PaginationOpts {
  page?: number;
  limit?: number;
}

export class FirestoreDB {
  private db = getFirestore();

  // ─── Create ───

  async create(collection: CollectionName, data: DocData, id?: string): Promise<{ id: string } & DocData> {
    const ref = id
      ? this.db.collection(collection).doc(id)
      : this.db.collection(collection).doc();
    const docId = id || ref.id;
    const doc = {
      ...data,
      id: docId,
      createdAt: data.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await ref.set(doc);
    return doc;
  }

  async update(collection: CollectionName, id: string, data: Partial<DocData>): Promise<{ id: string } & DocData | null> {
    const ref = this.db.collection(collection).doc(id);
    const existing = await ref.get();
    if (!existing.exists) return null;
    const updateData = {
      ...data,
      updatedAt: new Date().toISOString(),
    };
    await ref.update(updateData);
    const updated = await ref.get();
    return { id, ...updated.data() } as { id: string } & DocData;
  }

  async delete(collection: CollectionName, id: string): Promise<boolean> {
    const ref = this.db.collection(collection).doc(id);
    const existing = await ref.get();
    if (!existing.exists) return false;
    await ref.delete();
    return true;
  }

  // ─── Read ───

  async getById<T = DocData>(collection: CollectionName, id: string): Promise<(T & { id: string }) | null> {
    const ref = this.db.collection(collection).doc(id);
    const snap = await ref.get();
    if (!snap.exists) return null;
    return { id: snap.id, ...snap.data() } as T & { id: string };
  }

  async getAll<T = DocData>(collection: CollectionName, opts: QueryOpts = {}): Promise<(T & { id: string })[]> {
    let query: FirebaseFirestore.Query = this.db.collection(collection);

    if (opts.where) {
      for (const w of opts.where) {
        query = query.where(w.field, w.op, w.value);
      }
    }

    if (opts.orderBy) {
      const orders = Array.isArray(opts.orderBy) ? opts.orderBy : [opts.orderBy];
      for (const o of orders) {
        query = query.orderBy(o.field, o.direction || 'asc');
      }
    }

    if (opts.limit) query = query.limit(opts.limit);
    if (opts.offset) query = query.offset(opts.offset);

    const snap = await query.get();
    return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() } as T & { id: string }));
  }

  async query<T = DocData>(
    collection: CollectionName,
    field: string,
    op: WhereFilterOp,
    value: any,
    opts: Omit<QueryOpts, 'where'> = {}
  ): Promise<(T & { id: string })[]> {
    return this.getAll<T>(collection, { ...opts, where: [{ field, op, value }] });
  }

  // ─── Pagination ───

  async findWithPagination<T = DocData>(
    collection: CollectionName,
    opts: QueryOpts & PaginationOpts = {}
  ): Promise<{ data: (T & { id: string })[]; total: number; page: number; totalPages: number; limit: number }> {
    const { page = 1, limit = 10, where, orderBy } = opts;

    let countQuery: FirebaseFirestore.Query = this.db.collection(collection);
    let dataQuery: FirebaseFirestore.Query = this.db.collection(collection);

    if (where) {
      for (const w of where) {
        countQuery = countQuery.where(w.field, w.op, w.value);
        dataQuery = dataQuery.where(w.field, w.op, w.value);
      }
    }

    const countSnap = await countQuery.count().get();
    const total = countSnap.data().count;

    if (orderBy) {
      const orders = Array.isArray(orderBy) ? orderBy : [orderBy];
      for (const o of orders) {
        dataQuery = dataQuery.orderBy(o.field, o.direction || 'asc');
      }
    }

    const offset = (page - 1) * limit;
    dataQuery = dataQuery.offset(offset).limit(limit);

    const snap = await dataQuery.get();
    const data = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() } as T & { id: string }));

    return {
      data,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      limit,
    };
  }

  // ─── Aggregation ───

  async count(collection: CollectionName, where?: WhereClause[]): Promise<number> {
    let query: FirebaseFirestore.Query = this.db.collection(collection);
    if (where) {
      for (const w of where) {
        query = query.where(w.field, w.op, w.value);
      }
    }
    const snap = await query.count().get();
    return snap.data().count;
  }

  async sum(collection: CollectionName, field: string, where?: WhereClause[]): Promise<number> {
    const items = await this.getAll(collection, { where, select: [field] });
    return items.reduce((acc, item) => acc + (Number((item as any)[field]) || 0), 0);
  }

  // ─── Batch ───

  async batchCreate(collection: CollectionName, items: DocData[]): Promise<({ id: string } & DocData)[]> {
    const batch = this.db.batch();
    const results: ({ id: string } & DocData)[] = [];

    for (const item of items) {
      const ref = this.db.collection(collection).doc();
      const doc = {
        ...item,
        id: ref.id,
        createdAt: item.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      batch.set(ref, doc);
      results.push(doc);
    }

    await batch.commit();
    return results;
  }

  // ─── Subcollections ───

  subcollection(parentCollection: string, parentId: string, subcollection: string) {
    return this.db.collection(parentCollection).doc(parentId).collection(subcollection);
  }

  async createSub(parentCol: string, parentId: string, subCol: string, data: DocData, id?: string) {
    const ref = id
      ? this.subcollection(parentCol, parentId, subCol).doc(id)
      : this.subcollection(parentCol, parentId, subCol).doc();
    const docId = id || ref.id;
    const doc = { ...data, id: docId, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    await ref.set(doc);
    return doc;
  }

  async getSubcollection<T = DocData>(parentCol: string, parentId: string, subCol: string): Promise<(T & { id: string })[]> {
    const snap = await this.subcollection(parentCol, parentId, subCol).get();
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as T & { id: string }));
  }

  async deleteSub(parentCol: string, parentId: string, subCol: string, id: string) {
    await this.subcollection(parentCol, parentId, subCol).doc(id).delete();
  }

  // ─── Increment / Counter ───

  async increment(collection: string, id: string, field: string, amount: number = 1) {
    const ref = this.db.collection(collection).doc(id);
    await ref.update({ [field]: admin.firestore.FieldValue.increment(amount) });
  }

  // ─── Timestamp helpers ───

  now() {
    return new Date().toISOString();
  }

  serverTimestamp() {
    return admin.firestore.FieldValue.serverTimestamp();
  }

  arrayUnion(...elements: any[]) {
    return admin.firestore.FieldValue.arrayUnion(...elements);
  }

  arrayRemove(...elements: any[]) {
    return admin.firestore.FieldValue.arrayRemove(...elements);
  }
}

export const db = new FirestoreDB();
export type { WhereClause, OrderByClause, QueryOpts, PaginationOpts, DocData };
