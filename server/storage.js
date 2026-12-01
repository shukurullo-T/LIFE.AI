import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

function formatUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    avatarType: row.avatar_type || 'initial',
    avatarValue: row.avatar_value || '',
    avatarBg: row.avatar_bg || 'cosmic',
    bio: row.bio || '',
    title: row.title || '',
  };
}

export function createStorage(file) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  if (file !== ':memory:') {
    db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = FULL; PRAGMA busy_timeout = 5000;');
  }
  db.exec(`PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      salt TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      avatar_type TEXT NOT NULL DEFAULT 'initial',
      avatar_value TEXT NOT NULL DEFAULT '',
      avatar_bg TEXT NOT NULL DEFAULT 'cosmic',
      bio TEXT NOT NULL DEFAULT '',
      title TEXT NOT NULL DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS records (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, type TEXT NOT NULL, data TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS app_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS records_owner_type ON records(user_id, type, created_at DESC);`);

  try {
    db.exec('CREATE UNIQUE INDEX IF NOT EXISTS users_name_unique_ci ON users(lower(trim(name)));');
  } catch {
    // Existing legacy rows may share a name; app-level check still blocks new duplicates
  }

  const existingCols = new Set(db.prepare('PRAGMA table_info(users)').all().map(c => c.name));
  const migrations = [
    ['avatar_type', "ALTER TABLE users ADD COLUMN avatar_type TEXT NOT NULL DEFAULT 'initial'"],
    ['avatar_value', "ALTER TABLE users ADD COLUMN avatar_value TEXT NOT NULL DEFAULT ''"],
    ['avatar_bg', "ALTER TABLE users ADD COLUMN avatar_bg TEXT NOT NULL DEFAULT 'cosmic'"],
    ['bio', "ALTER TABLE users ADD COLUMN bio TEXT NOT NULL DEFAULT ''"],
    ['title', "ALTER TABLE users ADD COLUMN title TEXT NOT NULL DEFAULT ''"],
  ];
  for (const [col, sql] of migrations) {
    if (!existingCols.has(col)) db.exec(sql);
  }

  return {
    db,
    createUser(email, name, salt, hash) {
      const id = randomUUID();
      db.prepare(
        'INSERT INTO users (id, email, name, salt, password_hash, created_at, avatar_type, avatar_value, avatar_bg, bio, title) VALUES (?,?,?,?,?,?,?,?,?,?,?)'
      ).run(id, email, name, salt, hash, new Date().toISOString(), 'initial', '', 'cosmic', '', '');
      return formatUser({ id, email, name, avatar_type: 'initial', avatar_value: '', avatar_bg: 'cosmic', bio: '', title: '' });
    },
    userByEmail(email) {
      return db.prepare('SELECT * FROM users WHERE lower(trim(email))=lower(trim(?))').get(email);
    },
    userByName(name) {
      return db.prepare('SELECT * FROM users WHERE lower(trim(name))=lower(trim(?))').get(name);
    },
    userById(id) {
      return formatUser(db.prepare('SELECT * FROM users WHERE id=?').get(id));
    },
    userBySession(tokenHash) {
      const row = db
        .prepare(
          'SELECT users.id,users.email,users.name,users.avatar_type,users.avatar_value,users.avatar_bg,users.bio,users.title FROM users JOIN sessions ON sessions.user_id=users.id WHERE sessions.token_hash=? AND sessions.expires_at>?'
        )
        .get(tokenHash, Date.now());
      return formatUser(row);
    },
    addSession(tokenHash, id, expires) {
      db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now());
      db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(tokenHash, id, expires);
    },
    deleteSession(tokenHash) {
      db.prepare('DELETE FROM sessions WHERE token_hash=?').run(tokenHash);
    },
    list(id, type) {
      const rows = type
        ? db.prepare('SELECT * FROM records WHERE user_id=? AND type=? ORDER BY created_at DESC').all(id, type)
        : db.prepare('SELECT * FROM records WHERE user_id=? ORDER BY created_at DESC').all(id);
      return rows.map(row => ({ ...row, data: JSON.parse(row.data) }));
    },
    get(id, user) {
      const row = db.prepare('SELECT * FROM records WHERE id=? AND user_id=?').get(id, user);
      return row ? { ...row, data: JSON.parse(row.data) } : null;
    },
    add(user, type, data) {
      const id = randomUUID(),
        now = new Date().toISOString();
      db.prepare('INSERT INTO records VALUES(?,?,?,?,?,?)').run(id, user, type, JSON.stringify(data), now, now);
      return this.get(id, user);
    },
    update(id, user, data) {
      const info = db
        .prepare('UPDATE records SET data=?,updated_at=? WHERE id=? AND user_id=?')
        .run(JSON.stringify(data), new Date().toISOString(), id, user);
      return info.changes ? this.get(id, user) : null;
    },
    delete(id, user) {
      return db.prepare('DELETE FROM records WHERE id=? AND user_id=?').run(id, user).changes > 0;
    },
    deleteRecords(user) {
      db.prepare('DELETE FROM records WHERE user_id=?').run(user);
    },
    deleteAccount(user) {
      db.prepare('DELETE FROM users WHERE id=?').run(user);
    },
    updateName(user, name) {
      db.prepare('UPDATE users SET name=? WHERE id=?').run(name, user);
      return this.userById(user);
    },
    updateProfile(user, { name, avatarType, avatarValue, avatarBg, bio, title }) {
      const current = this.userById(user);
      if (!current) return null;
      db.prepare(
        'UPDATE users SET name=?, avatar_type=?, avatar_value=?, avatar_bg=?, bio=?, title=? WHERE id=?'
      ).run(
        name ?? current.name,
        avatarType ?? current.avatarType,
        avatarValue ?? current.avatarValue,
        avatarBg ?? current.avatarBg,
        bio ?? current.bio,
        title ?? current.title,
        user
      );
      return this.userById(user);
    },
    getSetting(key) {
      const row = db.prepare('SELECT value FROM app_settings WHERE key=?').get(key);
      return row ? row.value : '';
    },
    setSetting(key, value) {
      db.prepare('INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(
        key,
        String(value ?? '')
      );
    },
  };
}
