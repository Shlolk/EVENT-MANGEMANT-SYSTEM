import { getFirestore } from '../firebase';
import type { WhereFilterOp, OrderByDirection } from 'firebase-admin/firestore';

const firestore = getFirestore();

const COLLECTIONS: Record<string, string> = {
  user: 'users', organizer: 'organizers', event: 'events', venue: 'venues',
  ticket: 'tickets', registration: 'registrations', payment: 'payments',
  coupon: 'coupons', checkIn: 'check_ins', review: 'reviews',
  speaker: 'speakers', sponsor: 'sponsors', attachment: 'attachments',
  notification: 'notifications', refreshToken: 'refresh_tokens',
  auditLog: 'audit_logs', category: 'categories',
};

// Relation field mapping: { collection: { relatedModel: 'fieldOnRelated' } }
const HAS_MANY: Record<string, Record<string, string>> = {
  users: { organizer: 'userId', registrations: 'userId', reviews: 'userId', checkIns: 'userId', notifications: 'userId', refreshTokens: 'userId', auditLogs: 'userId', speakerProfiles: 'userId' },
  organizers: { events: 'organizerId', sponsors: 'organizerId', coupons: 'organizerId' },
  events: { speakers: 'eventId', tickets: 'eventId', sponsors: 'eventId', registrations: 'eventId', reviews: 'eventId', attachments: 'eventId' },
  venues: { events: 'venueId' },
  tickets: { registrations: 'ticketId' },
  registrations: { payment: 'registrationId', checkIn: 'registrationId' },
  coupons: { registrations: 'couponId' },
};

const BELONGS_TO: Record<string, Record<string, string>> = {
  events: { organizer: 'organizerId', venue: 'venueId' },
  tickets: { event: 'eventId' },
  registrations: { user: 'userId', event: 'eventId', ticket: 'ticketId', coupon: 'couponId' },
  payments: { registration: 'registrationId', user: 'userId' },
  check_ins: { registration: 'registrationId', event: 'eventId', user: 'userId' },
  reviews: { user: 'userId', event: 'eventId' },
  speakers: { event: 'eventId', user: 'userId' },
  sponsors: { event: 'eventId', organizer: 'organizerId' },
  attachments: { event: 'eventId' },
  notifications: { user: 'userId' },
  refresh_tokens: { user: 'userId' },
  audit_logs: { user: 'userId' },
  organizers: { user: 'userId' },
  coupons: { organizer: 'organizerId' },
};

function singularize(word: string): string {
  const map: Record<string, string> = {
    users: 'user', organizers: 'organizer', events: 'event', venues: 'venue',
    tickets: 'ticket', registrations: 'registration', payments: 'payment',
    coupons: 'coupon', check_ins: 'checkIn', reviews: 'review',
    speakers: 'speaker', sponsors: 'sponsor', attachments: 'attachment',
    notifications: 'notification', refresh_tokens: 'refreshToken',
    audit_logs: 'auditLog', categories: 'category',
  };
  return map[word] || word.replace(/s$/, '');
}

function collectionFor(relationName: string): string {
  const lookup: Record<string, string> = {
    users: 'users', organizers: 'organizers', events: 'events', venues: 'venues',
    tickets: 'tickets', registrations: 'registrations', payments: 'payments',
    coupons: 'coupons', check_ins: 'check_ins', reviews: 'reviews',
    speakers: 'speakers', sponsors: 'sponsors', attachments: 'attachments',
    notifications: 'notifications', refresh_tokens: 'refresh_tokens',
    audit_logs: 'audit_logs',
  };

  // Check if it's already a known plural collection name
  if (lookup[relationName]) return relationName;

  // Check if it's a relation field name (e.g., "registrations" on events)
  const relToCol: Record<string, string> = {
    registrations: 'registrations', reviews: 'reviews', tickets: 'tickets',
    speakers: 'speakers', sponsors: 'sponsors', attachments: 'attachments',
    notifications: 'notifications', events: 'events', payments: 'payments',
    coupons: 'coupons', checkIns: 'check_ins', organizer: 'organizers',
    venue: 'venues', user: 'users', ticket: 'tickets', coupon: 'coupons',
    event: 'events', payment: 'payments', checkIn: 'check_ins',
    speaker: 'speakers', sponsor: 'sponsors', attachment: 'attachments',
    notification: 'notifications', refreshToken: 'refresh_tokens',
    auditLog: 'audit_logs', category: 'categories',
  };

  return relToCol[relationName] || `${relationName}s`;
}

class PrismaModel {
  private col: string;

  constructor(collection: string) {
    this.col = collection;
  }

  async findUnique(args: { where: Record<string, any>; include?: any; select?: any }): Promise<any> {
    const { where, include, select } = args;
    const field = Object.keys(where)[0];
    const value = where[field];

    let result: any;

    if (field === 'id') {
      const doc = await firestore.collection(this.col).doc(value).get();
      if (!doc.exists) return null;
      result = { id: doc.id, ...doc.data() };
    } else {
      const snap = await firestore.collection(this.col).where(field, '==', value).limit(1).get();
      if (snap.empty) return null;
      result = { id: snap.docs[0].id, ...snap.docs[0].data() };
    }

    if (include) result = await this.resolveIncludes(result, include);
    if (select) result = this.pick(result, select);
    return result;
  }

  async findFirst(args: { where?: any; include?: any; orderBy?: any }): Promise<any> {
    let query: FirebaseFirestore.Query = firestore.collection(this.col);
    if (args.where) query = this.buildWhere(query, args.where);
    if (args.orderBy) {
      const [field, dir] = Object.entries(args.orderBy)[0];
      query = query.orderBy(field, dir as OrderByDirection);
    }
    const snap = await query.limit(1).get();
    if (snap.empty) return null;
    let result = { id: snap.docs[0].id, ...snap.docs[0].data() };
    if (args.include) result = await this.resolveIncludes(result, args.include);
    return result;
  }

  async findMany(args: { where?: any; orderBy?: any; skip?: number; take?: number; include?: any; select?: any }): Promise<any[]> {
    let query: FirebaseFirestore.Query = firestore.collection(this.col);
    if (args.where) query = this.buildWhere(query, args.where);
    if (args.orderBy) {
      const orders = Array.isArray(args.orderBy) ? args.orderBy : [args.orderBy];
      for (const o of orders) {
        const [field, dir] = Object.entries(o)[0];
        query = query.orderBy(field, dir as OrderByDirection);
      }
    }
    if (args.skip) query = query.offset(args.skip);
    if (args.take) query = query.limit(args.take);

    const snap = await query.get();
    let results = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

    if (args.include) {
      for (let i = 0; i < results.length; i++) {
        results[i] = await this.resolveIncludes(results[i], args.include);
      }
    }
    if (args.select) {
      results = results.map((r) => this.pick(r, args.select));
    }
    return results;
  }

  async create(args: { data: any; select?: any; include?: any }): Promise<any> {
    const { data, select, include } = args;
    const ref = firestore.collection(this.col).doc();
    const nested: { col: string; items: any[] }[] = [];

    for (const key of Object.keys(data)) {
      if (typeof data[key] === 'object' && data[key] && 'create' in data[key]) {
        const subCol = collectionFor(key);
        const items = Array.isArray(data[key].create) ? data[key].create : [data[key].create];
        nested.push({ col: subCol, items });
        delete data[key];
      }
    }

    const doc = this.serializeDates({
      ...data,
      id: ref.id,
      createdAt: data.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    await ref.set(doc);

    if (nested.length > 0) {
      for (const n of nested) {
        for (const item of n.items) {
          const subRef = firestore.collection(n.col).doc();
          await subRef.set({
            ...item,
            id: subRef.id,
            [this.foreignKeyField(n.col)]: ref.id,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
        }
      }
    }

    let result = { id: ref.id, ...doc };
    if (include) result = await this.resolveIncludes(result, include);
    if (select) result = this.pick(result, select);
    return result;
  }

  async update(args: { where: Record<string, any>; data: any; select?: any; include?: any }): Promise<any> {
    const id = args.where.id;
    if (!id) throw new Error('update requires where.id');
    const ref = firestore.collection(this.col).doc(id);
    const existing = await ref.get();
    if (!existing.exists) throw new Error(`Not found: ${this.col}`);

    const updateData = this.processUpdateData(args.data);
    await ref.update(updateData);
    const updated = await ref.get();
    let result = { id: updated.id, ...updated.data() };
    if (args.include) result = await this.resolveIncludes(result, args.include);
    if (args.select) result = this.pick(result, args.select);
    return result;
  }

  async updateMany(args: { where: any; data: any }): Promise<{ count: number }> {
    let query: FirebaseFirestore.Query = firestore.collection(this.col);
    if (args.where) query = this.buildWhere(query, args.where);
    const snap = await query.get();
    const batch = firestore.batch();
    const updateData = this.processUpdateData(args.data);
    snap.docs.forEach((doc) => batch.update(doc.ref, updateData));
    await batch.commit();
    return { count: snap.size };
  }

  async delete(args: { where: Record<string, any> }): Promise<any> {
    const id = args.where.id;
    if (!id) throw new Error('delete requires where.id');
    const ref = firestore.collection(this.col).doc(id);
    const existing = await ref.get();
    if (!existing.exists) throw new Error(`Not found: ${this.col}`);
    const data = { id, ...existing.data() };
    await ref.delete();
    return data;
  }

  async count(args: { where?: any }): Promise<number> {
    let query: FirebaseFirestore.Query = firestore.collection(this.col);
    if (args.where) query = this.buildWhere(query, args.where);
    const snap = await query.count().get();
    return snap.data().count;
  }

  async aggregate(args: { where?: any; _sum?: any; _count?: any }): Promise<any> {
    let query: FirebaseFirestore.Query = firestore.collection(this.col);
    if (args.where) query = this.buildWhere(query, args.where);
    const snap = await query.get();
    const result: any = {};
    if (args._sum) {
      result._sum = {};
      for (const [key, field] of Object.entries(args._sum)) {
        const fieldName = field === true ? key : (field as string);
        result._sum[key] = snap.docs.reduce((acc, d) => acc + (Number(d.data()[fieldName]) || 0), 0);
      }
    }
    if (args._count) {
      result._count = snap.size;
    }
    return result;
  }

  async groupBy(args: { by: string[]; _count?: any }): Promise<any[]> {
    // Firestore doesn't support groupBy. Fetch all and group in-memory.
    const snap = await firestore.collection(this.col).get();
    const groups: Record<string, any[]> = {};
    snap.docs.forEach((d) => {
      const key = args.by.map((b) => d.data()[b] || 'unknown').join('|');
      if (!groups[key]) groups[key] = [];
      groups[key].push({ id: d.id, ...d.data() });
    });

    return Object.entries(groups).map(([key, items]) => {
      const result: any = {};
      args.by.forEach((b, i) => {
        const parts = key.split('|');
        result[b] = parts[i];
      });
      if (args._count) {
        result._count = items.length;
      }
      return result;
    });
  }

  // ─── Private helpers ───

  private ops = new Set(['gte', 'lte', 'gt', 'lt', 'in', 'notIn', 'not', 'contains', 'mode', 'has', 'startsWith', 'endsWith']);

  private isOperator(value: any): boolean {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
    const keys = Object.keys(value);
    return keys.length > 0 && keys.every((k) => this.ops.has(k));
  }

  private buildWhere(query: FirebaseFirestore.Query, where: any): FirebaseFirestore.Query {
    for (const [key, value] of Object.entries(where)) {
      if (key === 'OR' && Array.isArray(value)) {
        for (const condition of value) {
          query = this.applyCondition(query, condition);
        }
      } else if (key === 'AND' && Array.isArray(value)) {
        for (const condition of value) {
          query = this.applyCondition(query, condition);
        }
      } else if (key === 'NOT' && value) {
        continue; // NOT not supported in simple Firestore queries
      } else if (typeof value === 'object' && value !== null && !Array.isArray(value) && !this.isOperator(value)) {
        // Nested relation filter like { event: { organizerId: id } }
        continue; // Skip - not directly queryable in Firestore
      } else {
        query = this.applyCondition(query, { [key]: value });
      }
    }
    return query;
  }

  private applyCondition(query: FirebaseFirestore.Query, condition: any): FirebaseFirestore.Query {
    for (const [key, value] of Object.entries(condition)) {
      if (typeof value === 'object' && value !== null) {
        const entries = Object.entries(value);
        if (entries.length === 1) {
          const [op, val] = entries[0];
          if (op === 'contains' || op === 'mode') continue;
          if (op === 'gte') query = query.where(key, '>=', val);
          else if (op === 'lte') query = query.where(key, '<=', val);
          else if (op === 'gt') query = query.where(key, '>', val);
          else if (op === 'lt') query = query.where(key, '<', val);
          else if (op === 'has') query = query.where(key, 'array-contains', val);
          else if (op === 'in') query = query.where(key, 'in', val);
          else if (op === 'notIn') query = query.where(key, 'not-in', val);
          else if (op === 'not') query = query.where(key, '!=', val);
        }
      } else {
        query = query.where(key, '==', value);
      }
    }
    return query;
  }

  private async resolveIncludes(result: any, include: any): Promise<any> {
    for (const [key, config] of Object.entries(include)) {
      if (key === '_count') {
        result._count = {};
        for (const [countKey, countConfig] of Object.entries(config as Record<string, any>)) {
          if (countConfig === true || (typeof countConfig === 'object' && countConfig !== null)) {
            const relatedCol = collectionFor(countKey);
            const fkField = (HAS_MANY[this.col] || {})[countKey] || `${singularize(this.col)}Id`;
            const snap = await firestore.collection(relatedCol).where(fkField, '==', result.id).count().get();
            result._count[countKey] = snap.data().count;
          }
        }
        continue;
      }

      if (config === true) {
        // belongsTo - lookup by the relation field
        const relField = BELONGS_TO[this.col]?.[key];
        if (relField && result[relField]) {
          const related = await firestore.collection(collectionFor(key)).doc(result[relField]).get();
          result[key] = related.exists ? { id: related.id, ...related.data() } : null;
        } else {
          // hasMany - lookup by foreign key
          const fkField = HAS_MANY[this.col]?.[key] || `${singularize(this.col)}Id`;
          const relatedSnap = await firestore.collection(collectionFor(key)).where(fkField, '==', result.id).get();
          result[key] = relatedSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        }
      } else if (typeof config === 'object' && config !== null) {
        const relField = BELONGS_TO[this.col]?.[key];
        if (relField && result[relField]) {
          // belongsTo with sub-config
          const related = await firestore.collection(collectionFor(key)).doc(result[relField]).get();
          if (related.exists) {
            let item = { id: related.id, ...related.data() };
            if ((config as any).select) {
              item = this.pick(item, (config as any).select);
            } else {
              if ((config as any).include) {
                const model = new PrismaModel(collectionFor(key));
                item = await model.resolveIncludes(item, (config as any).include);
              }
              if ((config as any).select) {
                item = this.pick(item, (config as any).select);
              }
            }
            result[key] = item;
          } else {
            result[key] = null;
          }
        } else {
          // hasMany with sub-config (where, orderBy, take, select, include)
          const fkField = HAS_MANY[this.col]?.[key] || `${singularize(this.col)}Id`;
          let subQuery: FirebaseFirestore.Query = firestore.collection(collectionFor(key));
          subQuery = subQuery.where(fkField, '==', result.id);

          const c = config as any;
          if (c.where) {
            for (const [wk, wv] of Object.entries(c.where)) {
              if (typeof wv === 'object' && wv !== null && !Array.isArray(wv)) {
                const [op, val] = Object.entries(wv)[0];
                if (op === 'gte') subQuery = subQuery.where(wk, '>=', val);
                else if (op === 'lte') subQuery = subQuery.where(wk, '<=', val);
                else if (op === 'gt') subQuery = subQuery.where(wk, '>', val);
                else if (op === 'lt') subQuery = subQuery.where(wk, '<', val);
                else subQuery = subQuery.where(wk, op as WhereFilterOp, val);
              } else {
                subQuery = subQuery.where(wk, '==', wv);
              }
            }
          }
          if (c.orderBy) {
            const orders = Array.isArray(c.orderBy) ? c.orderBy : [c.orderBy];
            for (const o of orders) {
              const [f, d] = Object.entries(o)[0];
              subQuery = subQuery.orderBy(f, (d || 'asc') as OrderByDirection);
            }
          }
          if (c.take) subQuery = subQuery.limit(c.take);

          const subSnap = await subQuery.get();
          let items = subSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
          if (c.select) {
            items = items.map((item) => this.pick(item, c.select));
          }
          result[key] = items;
        }
      }
    }
    return result;
  }

  private pick(obj: any, select: Record<string, any>): any {
    if (!select) return obj;
    const result: Record<string, any> = {};
    for (const [key, value] of Object.entries(select)) {
      if (value === true) {
        result[key] = obj[key];
      } else if (typeof value === 'object' && value !== null) {
        if (Array.isArray(obj[key])) {
          result[key] = obj[key].map((item: any) => this.pick(item, value as Record<string, any>));
        } else if (obj[key] && typeof obj[key] === 'object') {
          result[key] = this.pick(obj[key], value as Record<string, any>);
        }
      }
    }
    return result;
  }

  private processUpdateData(data: any): any {
    const result: Record<string, any> = { updatedAt: new Date().toISOString() };
    for (const [key, value] of Object.entries(data)) {
      if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        if ('increment' in value) {
          result[key] = admin.firestore.FieldValue.increment(value.increment as number);
        } else if ('decrement' in value) {
          result[key] = admin.firestore.FieldValue.increment(-(value.decrement as number));
        } else if (value instanceof Date) {
          result[key] = value.toISOString();
        } else if (Object.keys(value).length === 0) {
          result[key] = value;
        } else {
          // Could be an operator object, but for simplicity pass as-is
          result[key] = this.serializeDates(value);
        }
      } else {
        result[key] = value instanceof Date ? value.toISOString() : value;
      }
    }
    return result;
  }

  private serializeDates(obj: any): any {
    if (obj === null || obj === undefined) return obj;
    if (obj instanceof Date) return obj.toISOString();
    if (Array.isArray(obj)) return obj.map((item) => this.serializeDates(item));
    if (typeof obj === 'object') {
      const result: Record<string, any> = {};
      for (const [key, value] of Object.entries(obj)) {
        result[key] = this.serializeDates(value);
      }
      return result;
    }
    return obj;
  }

  private foreignKeyField(relatedCollection: string): string {
    const map: Record<string, string> = {
      tickets: 'eventId', speakers: 'eventId', sponsors: 'eventId',
      registrations: 'eventId', reviews: 'eventId', attachments: 'eventId',
    };
    return map[relatedCollection] || `${singularize(relatedCollection)}Id`;
  }
}

import { admin } from '../firebase';

function createPrismaModels(): Record<string, PrismaModel> {
  const models = [
    'user', 'organizer', 'event', 'venue', 'ticket', 'registration',
    'payment', 'coupon', 'checkIn', 'review', 'speaker', 'sponsor',
    'attachment', 'notification', 'refreshToken', 'auditLog', 'category',
  ];
  const result: Record<string, PrismaModel> = {};
  for (const m of models) {
    result[m] = new PrismaModel(COLLECTIONS[m]);
  }
  return result;
}

export const prisma = createPrismaModels() as any;
