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
    CREATE TABLE IF NOT EXISTS screen_time_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      device_id TEXT NOT NULL DEFAULT 'web',
      platform TEXT NOT NULL DEFAULT 'manual',
      app_name TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'other',
      minutes INTEGER NOT NULL DEFAULT 0,
      date TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT 'manual',
      recorded_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS screen_time_limits (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      app_name TEXT NOT NULL,
      display_name TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'social',
      daily_limit_minutes INTEGER NOT NULL DEFAULT 30,
      focus_blocked INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (user_id, app_name)
    );
    CREATE TABLE IF NOT EXISTS discipline_settings (
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      mentor_mode TEXT NOT NULL DEFAULT 'balanced',
      sleep_start TEXT NOT NULL DEFAULT '23:00',
      sleep_end TEXT NOT NULL DEFAULT '07:00',
      notifications_enabled INTEGER NOT NULL DEFAULT 1,
      max_notifications_per_day INTEGER NOT NULL DEFAULT 6,
      tracking_consent INTEGER NOT NULL DEFAULT 0,
      sync_token_hash TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS notification_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      app_name TEXT NOT NULL DEFAULT '',
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'reminder',
      date TEXT NOT NULL,
      sent_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS subjects (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'general',
      daily_goal_minutes INTEGER NOT NULL DEFAULT 45,
      daily_goal_words INTEGER NOT NULL DEFAULT 50,
      current_level TEXT NOT NULL DEFAULT 'Boshlang‘ich',
      mastery_pct INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS study_items (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
      item_type TEXT NOT NULL DEFAULT 'word',
      prompt TEXT NOT NULL,
      answer TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      mastery_score INTEGER NOT NULL DEFAULT 40,
      correct_count INTEGER NOT NULL DEFAULT 0,
      wrong_count INTEGER NOT NULL DEFAULT 0,
      interval_days INTEGER NOT NULL DEFAULT 1,
      next_review_date TEXT NOT NULL,
      last_reviewed_at TEXT NOT NULL DEFAULT '',
      created_date TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS quiz_attempts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      subject_id TEXT,
      quiz_type TEXT NOT NULL,
      total_questions INTEGER NOT NULL,
      correct_count INTEGER NOT NULL,
      score_pct INTEGER NOT NULL,
      questions_json TEXT NOT NULL,
      date TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS focus_sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      duration_minutes INTEGER NOT NULL,
      actual_minutes INTEGER NOT NULL DEFAULT 0,
      blocked_apps_json TEXT NOT NULL DEFAULT '[]',
      subject_name TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'active',
      emergency_reason TEXT NOT NULL DEFAULT '',
      started_at TEXT NOT NULL,
      ended_at TEXT NOT NULL DEFAULT '',
      date TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS records_owner_type ON records(user_id, type, created_at DESC);
    CREATE INDEX IF NOT EXISTS screen_time_owner_date ON screen_time_logs(user_id, date DESC, app_name);
    CREATE INDEX IF NOT EXISTS study_items_review ON study_items(user_id, next_review_date, subject_id);
    CREATE INDEX IF NOT EXISTS notif_owner_date ON notification_logs(user_id, date DESC);
    CREATE INDEX IF NOT EXISTS focus_owner_date ON focus_sessions(user_id, date DESC);`);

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
    userBySyncToken(tokenHash) {
      if (!tokenHash) return null;
      const row = db
        .prepare(
          'SELECT users.id,users.email,users.name,users.avatar_type,users.avatar_value,users.avatar_bg,users.bio,users.title FROM users JOIN discipline_settings ds ON ds.user_id=users.id WHERE ds.sync_token_hash=?'
        )
        .get(tokenHash);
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
      for (const tbl of ['screen_time_logs', 'notification_logs', 'study_items', 'quiz_attempts', 'focus_sessions', 'subjects']) {
        db.prepare(`DELETE FROM ${tbl} WHERE user_id=?`).run(user);
      }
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
