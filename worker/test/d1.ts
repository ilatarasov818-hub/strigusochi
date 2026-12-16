import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import initSqlJs, { type Database, type SqlValue } from 'sql.js'
import type { D1Like, D1Stmt } from '../src/store'

const MIGRATIONS = join(import.meta.dirname, '..', 'migrations')
const SQL = await initSqlJs()

/** In-memory SQLite (WASM, no native build) behind the same calls the worker makes on Cloudflare D1. */
export function testD1(): D1Like & { raw: Database } {
  const db = new SQL.Database()
  for (const file of readdirSync(MIGRATIONS).sort()) db.exec(readFileSync(join(MIGRATIONS, file), 'utf8'))

  const statement = (sql: string, params: unknown[] = []): D1Stmt => {
    const rows = () => {
      const st = db.prepare(sql)
      try {
        st.bind(params as SqlValue[])
        const out: Record<string, unknown>[] = []
        while (st.step()) out.push(st.getAsObject())
        return out
      } finally {
        st.free()
      }
    }
    return {
      bind: (...values) => statement(sql, values),
      first: async <T,>() => (rows()[0] as T | undefined) ?? null,
      all: async <T,>() => ({ results: rows() as T[] }),
      run: async () => {
        db.run(sql, params as SqlValue[])
        return { meta: { changes: db.getRowsModified() } }
      },
    }
  }
  return { prepare: (sql) => statement(sql), raw: db }
}
