import 'server-only';
import { connect } from '@tidbcloud/serverless';

const databaseUrl = `mysql://${encodeURIComponent(process.env.DB_USER!)}:${encodeURIComponent(
  process.env.DB_PASSWORD!
)}@${process.env.DB_HOST}/${process.env.DB_NAME}`;

const baseConn = connect({ url: databaseUrl });

type BaseConnection = typeof baseConn;
type BaseTx = Awaited<ReturnType<BaseConnection['begin']>>;

export interface MutationResult {
  insertId: number;
  affectedRows: number;
}

function normalizeResult<T>(res: unknown, sql: string): [T, unknown[]] {
  if (Array.isArray(res)) {
    return [res as T, []];
  }

  const obj = (res || {}) as {
    rows?: unknown[];
    lastInsertId?: number | string | null;
    rowsAffected?: number | null;
    types?: Record<string, string> | null;
  };

  // Cek apakah query merupakan perintah pembacaan data (SELECT / SHOW / DESCRIBE / WITH)
  const trimmedSql = sql.trim().toUpperCase();
  const isReadQuery =
    trimmedSql.startsWith('SELECT') ||
    trimmedSql.startsWith('SHOW') ||
    trimmedSql.startsWith('DESCRIBE') ||
    trimmedSql.startsWith('DESC ') ||
    trimmedSql.startsWith('WITH');

  if (isReadQuery) {
    return [(Array.isArray(obj.rows) ? obj.rows : []) as unknown as T, []];
  }

  const hasInsertId =
    obj.lastInsertId !== undefined &&
    obj.lastInsertId !== null &&
    Number(obj.lastInsertId) > 0;

  const hasAffectedRows =
    obj.rowsAffected !== undefined &&
    obj.rowsAffected !== null &&
    Number(obj.rowsAffected) > 0;

  if (hasInsertId || hasAffectedRows || !Array.isArray(obj.rows)) {
    return [
      {
        insertId: Number(obj.lastInsertId || 0),
        affectedRows: Number(obj.rowsAffected || 0),
      } as unknown as T,
      [],
    ];
  }

  if (obj.rows.length > 0 || (obj.types && Object.keys(obj.types).length > 0)) {
    return [obj.rows as T, []];
  }

  return [
    {
      insertId: Number(obj.lastInsertId || 0),
      affectedRows: Number(obj.rowsAffected || 0),
    } as unknown as T,
    [],
  ];
}

class ServerlessConnection {
  private tx: BaseTx | null = null;
  private conn: BaseConnection;

  constructor(conn: BaseConnection) {
    this.conn = conn;
  }

  async beginTransaction() {
    this.tx = await this.conn.begin();
  }

  async commit() {
    if (this.tx) {
      await this.tx.commit();
      this.tx = null;
    }
  }

  async rollback() {
    if (this.tx) {
      await this.tx.rollback();
      this.tx = null;
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async execute<T = any>(sql: string, params: unknown[] = []): Promise<[T, unknown[]]> {
    const executor = this.tx ?? this.conn;
    const res = await executor.execute(sql, params, { fullResult: true });
    return normalizeResult<T>(res, sql);
  }

  release() {
    // HTTP connection does not require release
  }
}

export const db = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async execute<T = any>(sql: string, params: unknown[] = []): Promise<[T, unknown[]]> {
    const res = await baseConn.execute(sql, params, { fullResult: true });
    return normalizeResult<T>(res, sql);
  },

  async getConnection() {
    return new ServerlessConnection(baseConn);
  },
};