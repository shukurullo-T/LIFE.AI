import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

export function createStorage(file) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(`PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, salt TEXT NOT NULL, password_hash TEXT NOT NULL, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS records (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, type TEXT NOT NULL, data TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS records_owner_type ON records(user_id, type, created_at DESC);`);
  return {
    db,
    createUser(email, name, salt, hash) { const id=randomUUID(); db.prepare('INSERT INTO users VALUES(?,?,?,?,?,?)').run(id,email,name,salt,hash,new Date().toISOString()); return {id,email,name}; },
    userByEmail(email) { return db.prepare('SELECT * FROM users WHERE email=?').get(email); },
    userBySession(tokenHash) { return db.prepare('SELECT users.id,users.email,users.name FROM users JOIN sessions ON sessions.user_id=users.id WHERE sessions.token_hash=? AND sessions.expires_at>?').get(tokenHash,Date.now()); },
    addSession(tokenHash,id,expires) { db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now()); db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(tokenHash,id,expires); },
    deleteSession(tokenHash) { db.prepare('DELETE FROM sessions WHERE token_hash=?').run(tokenHash); },
    list(id,type) { const rows=type ? db.prepare('SELECT * FROM records WHERE user_id=? AND type=? ORDER BY created_at DESC').all(id,type) : db.prepare('SELECT * FROM records WHERE user_id=? ORDER BY created_at DESC').all(id); return rows.map(row=>({...row,data:JSON.parse(row.data)})); },
    get(id,user) { const row=db.prepare('SELECT * FROM records WHERE id=? AND user_id=?').get(id,user); return row ? {...row,data:JSON.parse(row.data)} : null; },
    add(user,type,data) { const id=randomUUID(), now=new Date().toISOString(); db.prepare('INSERT INTO records VALUES(?,?,?,?,?,?)').run(id,user,type,JSON.stringify(data),now,now); return this.get(id,user); },
    update(id,user,data) { const info=db.prepare('UPDATE records SET data=?,updated_at=? WHERE id=? AND user_id=?').run(JSON.stringify(data),new Date().toISOString(),id,user); return info.changes ? this.get(id,user) : null; },
    delete(id,user) { return db.prepare('DELETE FROM records WHERE id=? AND user_id=?').run(id,user).changes > 0; },
    deleteRecords(user) { db.prepare('DELETE FROM records WHERE user_id=?').run(user); },
    deleteAccount(user) { db.prepare('DELETE FROM users WHERE id=?').run(user); },
    updateName(user,name) { db.prepare('UPDATE users SET name=? WHERE id=?').run(name,user); }
  };
}
