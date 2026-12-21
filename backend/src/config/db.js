const oracledb = require('oracledb');

// Configure OracleDB Thin Mode output defaults
oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
oracledb.autoCommit = false; // Explicit TCL control (COMMIT / ROLLBACK / SAVEPOINT)
oracledb.fetchAsString = [oracledb.CLOB];

let pool;

/**
 * Initialize Oracle connection pool (Thin Mode — no Oracle Instant Client required).
 */
async function initPool() {
  if (pool) return pool;
  pool = await oracledb.createPool({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    connectString: process.env.DB_CONNECT_STRING,
    poolMin: Number(process.env.DB_POOL_MIN) || 2,
    poolMax: Number(process.env.DB_POOL_MAX) || 10,
    poolIncrement: 1,
    poolTimeout: 60,
  });
  return pool;
}

async function closePool() {
  if (pool) {
    await pool.close(10);
    pool = null;
  }
}

/**
 * Normalize Oracle UPPERCASE column keys to lowercase camel/snake friendly keys.
 */
function normalizeRow(row) {
  if (!row || typeof row !== 'object') return row;
  const out = {};
  for (const [key, val] of Object.entries(row)) {
    out[key.toLowerCase()] = val;
  }
  return out;
}

/**
 * Execute a single query with automatic connection acquisition/release.
 * @param {string} sql
 * @param {object|array} binds
 * @param {object} opts { autoCommit?: boolean, maxRows?: number }
 */
async function query(sql, binds = {}, opts = {}) {
  let conn;
  try {
    const activePool = await initPool();
    conn = await activePool.getConnection();
    const result = await conn.execute(sql, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
      autoCommit: Boolean(opts.autoCommit),
      maxRows: opts.maxRows || 0,
    });
    if (result.rows) {
      result.rows = result.rows.map(normalizeRow);
    }
    return result;
  } finally {
    if (conn) {
      try {
        await conn.close();
      } catch (err) {
        console.error('Error closing Oracle connection:', err.message);
      }
    }
  }
}

/**
 * Execute multiple SQL statements inside a single atomic transaction.
 * Supports COMMIT on success and automatic ROLLBACK on failure.
 */
async function withTransaction(callback) {
  let conn;
  try {
    const activePool = await initPool();
    conn = await activePool.getConnection();
    const helpers = {
      conn,
      exec: async (sql, binds = {}, opts = {}) => {
        const res = await conn.execute(sql, binds, {
          outFormat: oracledb.OUT_FORMAT_OBJECT,
          autoCommit: false,
          ...opts,
        });
        if (res.rows) {
          res.rows = res.rows.map(normalizeRow);
        }
        return res;
      },
      oracledb,
    };
    const result = await callback(helpers);
    await conn.commit();
    return result;
  } catch (err) {
    if (conn) {
      try {
        await conn.rollback();
      } catch (rbErr) {
        console.error('Rollback failed:', rbErr.message);
      }
    }
    throw err;
  } finally {
    if (conn) {
      try {
        await conn.close();
      } catch (err) {
        console.error('Error closing Oracle connection:', err.message);
      }
    }
  }
}

module.exports = {
  oracledb,
  initPool,
  closePool,
  query,
  withTransaction,
  normalizeRow,
};
