import pool from './pool.js';

// Runs "callback" inside one database transaction. The callback receives a
// connection (db) to pass to the query functions. If it finishes normally,
// everything is saved; if it throws, everything is undone.
export async function withTransaction(callback) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}