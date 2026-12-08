import { connect, Connection, Tx } from '@tidbcloud/serverless';

const databaseUrl = `mysql://${encodeURIComponent(process.env.DB_USER!)}:${encodeURIComponent(
  process.env.DB_PASSWORD!
)}@${process.env.DB_HOST}/${process.env.DB_NAME}`;

const baseConn = connect({ url: databaseUrl });

function normalizeResult(res: unknown) {
  if (Array.isArray(res)) {
    return [res, []];
  }

  const obj = (res || {}) as {
    rows?: unknown[];
    lastInsertId?: number | string | null;
    rowsAffected?: number | null;
    types?: Record<string, string> | null;
  };

  // Jika query adalah INSERT / UPDATE / DELETE (memiliki lastInsertId > 0 atau tidak memiliki column types)
  const hasInsertId = obj.lastInsertId !== undefined && obj.lastInsertId !== null && Number(obj.lastInsertId) > 0;
  const isMutation = hasInsertId || (obj.rows && obj.rows.length === 0 && !obj.types);

  if (isMutation) {
    return [
      {
        insertId: Number(obj.lastInsertId || 0),
        affectedRows: Number(obj.rowsAffected || 0),
      },
      [],
    ];
  }

  if (Array.isArray(obj.rows)) {
    return [obj.rows, []];
  }

  return [
    {
      insertId: Number(obj.lastInsertId || 0),
      affectedRows: Number(obj.rowsAffected || 0),
    },
    [],
  ];
}

class ServerlessConnection {
  private tx: Tx | null = null;
  private conn: Connection;

  constructor(conn: Connection) {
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

  async execute(sql: string, params: unknown[] = []) {
    const executor = this.tx ?? this.conn;
    const res = await executor.execute(sql, params, { fullResult: true });
    return normalizeResult(res);
  }

  release() {
    // HTTP connection does not require release
  }
}

export const db = {
  async execute(sql: string, params: unknown[] = []) {
    const res = await baseConn.execute(sql, params, { fullResult: true });
    return normalizeResult(res);
  },

  async getConnection() {
    return new ServerlessConnection(baseConn);
  },
};