import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { hashPassword } from './security.js';

const dbPath = resolve(process.env.RINK_DB_PATH || './data/rink.sqlite');
mkdirSync(dirname(dbPath), { recursive: true });

export const db = new DatabaseSync(dbPath);
db.exec(`
  PRAGMA foreign_keys = ON;
  PRAGMA journal_mode = WAL;
  PRAGMA busy_timeout = 5000;

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    last_login_at TEXT
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
  CREATE INDEX IF NOT EXISTS idx_sessions_expiry ON sessions(expires_at);

  CREATE TABLE IF NOT EXISTS profiles (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    bio TEXT NOT NULL DEFAULT '',
    avatar_url TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS team_members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER UNIQUE REFERENCES users(id) ON DELETE SET NULL,
    full_name TEXT NOT NULL,
    jersey_number INTEGER,
    position TEXT NOT NULL DEFAULT '',
    birth_date TEXT,
    photo_url TEXT NOT NULL DEFAULT '',
    bio TEXT NOT NULL DEFAULT '',
    is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_team_members_active ON team_members(is_active, sort_order);

  CREATE TABLE IF NOT EXISTS trainings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    start_at TEXT NOT NULL,
    end_at TEXT,
    location TEXT NOT NULL,
    address TEXT NOT NULL DEFAULT '',
    capacity INTEGER NOT NULL DEFAULT 20 CHECK (capacity > 0),
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'cancelled')),
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_trainings_start ON trainings(start_at);

  CREATE TABLE IF NOT EXISTS training_signups (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    training_id INTEGER NOT NULL REFERENCES trainings(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    UNIQUE(training_id, user_id)
  );
  CREATE INDEX IF NOT EXISTS idx_signups_training ON training_signups(training_id);
  CREATE INDEX IF NOT EXISTS idx_signups_user ON training_signups(user_id);

  CREATE TABLE IF NOT EXISTS news (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    summary TEXT NOT NULL DEFAULT '',
    body TEXT NOT NULL,
    image_url TEXT NOT NULL DEFAULT '',
    is_published INTEGER NOT NULL DEFAULT 1 CHECK (is_published IN (0, 1)),
    author_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_news_published ON news(is_published, created_at);

  CREATE TABLE IF NOT EXISTS announcements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal', 'important', 'urgent')),
    is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
    author_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_announcements_active ON announcements(is_active, priority, created_at);

  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    event_type TEXT NOT NULL DEFAULT 'team' CHECK (event_type IN ('match', 'tournament', 'team', 'other')),
    start_at TEXT NOT NULL,
    end_at TEXT,
    location TEXT NOT NULL DEFAULT '',
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_events_start ON events(start_at);

  CREATE TABLE IF NOT EXISTS activity_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    actor_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id INTEGER,
    description TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_activity_created ON activity_log(created_at);
`);

export const nowIso = () => new Date().toISOString();

function dateInDays(days, hour = 19, minute = 30) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function seedIfEmpty() {
  const count = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
  if (count > 0) return;

  const now = nowIso();
  const insertUser = db.prepare(`INSERT INTO users (email, password_hash, role, is_active, created_at, updated_at, last_login_at)
    VALUES (?, ?, ?, 1, ?, ?, NULL)`);
  const adminResult = insertUser.run('admin@rink.local', hashPassword('RinkAdmin2026!'), 'admin', now, now);
  const playerResult = insertUser.run('player@rink.local', hashPassword('Player2026!'), 'user', now, now);
  const adminId = Number(adminResult.lastInsertRowid);
  const playerId = Number(playerResult.lastInsertRowid);

  const insertProfile = db.prepare(`INSERT INTO profiles (user_id, full_name, phone, bio, avatar_url, updated_at)
    VALUES (?, ?, '', ?, '', ?)`);
  insertProfile.run(adminId, 'Администратор RINK', 'Администратор команды', now);
  insertProfile.run(playerId, 'Антон Морозов', 'Нападающий основного состава', now);

  const members = [
    ['Антон Морозов', 11, 'Нападающий', '1999-03-14', playerId, 'Участник основного состава'],
    ['Алексей Воронов', 7, 'Нападающий', '1997-10-12', null, 'Капитан команды'],
    ['Егор Кузнецов', 31, 'Вратарь', '2000-02-04', null, 'Вратарь'],
    ['Денис Смирнов', 5, 'Защитник', '1998-06-18', null, 'Защитник'],
    ['Михаил Котов', 19, 'Нападающий', '1999-12-18', null, 'Нападающий'],
    ['Илья Волков', 22, 'Защитник', '2001-04-09', null, 'Защитник'],
    ['Павел Лебедев', 12, 'Нападающий', '1996-08-25', null, 'Нападающий'],
    ['Артём Фёдоров', 4, 'Защитник', '2000-11-02', null, 'Защитник'],
    ['Роман Никитин', 30, 'Вратарь', '1998-01-21', null, 'Вратарь'],
    ['Сергей Орлов', 17, 'Нападающий', '1997-09-06', null, 'Нападающий']
  ];
  const insertMember = db.prepare(`INSERT INTO team_members
    (full_name, jersey_number, position, birth_date, user_id, bio, is_active, sort_order, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`);
  members.forEach((m, i) => insertMember.run(m[0], m[1], m[2], m[3], m[4], m[5], i, now, now));

  const insertTraining = db.prepare(`INSERT INTO trainings
    (title, description, start_at, end_at, location, address, capacity, status, created_by, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'scheduled', ?, ?, ?)`);
  insertTraining.run('Тренировка основного состава', 'Работа над катанием, передачами и игровыми комбинациями. Сбор за 20 минут до начала.', dateInDays(2, 19, 30), dateInDays(2, 21, 0), 'Ледовый дворец «Айсберг»', 'ул. Спортивная, 12', 20, adminId, now, now);
  insertTraining.run('Техника и броски', 'Индивидуальная техника, бросковые упражнения и игровые ситуации.', dateInDays(5, 20, 0), dateInDays(5, 21, 30), 'Ледовый дворец «Айсберг»', 'ул. Спортивная, 12', 20, adminId, now, now);
  insertTraining.run('Товарищеская игра', 'Контрольная игра с приглашённой командой.', dateInDays(8, 18, 0), dateInDays(8, 20, 0), 'Ледовая арена «Север»', 'проспект Спорта, 4', 22, adminId, now, now);

  const insertNews = db.prepare(`INSERT INTO news
    (title, summary, body, image_url, is_published, author_id, created_at, updated_at)
    VALUES (?, ?, ?, '', 1, ?, ?, ?)`);
  insertNews.run('Расписание на следующую неделю готово', 'Тренировки основного состава запланированы на вторник и пятницу.', 'Забронировали лёд на ближайшие дни. Откройте раздел тренировок, чтобы посмотреть время и место проведения, а также подтвердить участие.', adminId, now, now);
  insertNews.run('Хорошая тренировка начинается с команды', 'Спасибо всем, кто был на льду на этой неделе.', 'Продолжаем работать над сыгранностью и командными взаимодействиями. Увидимся на следующей тренировке — не забывайте форму и хорошее настроение!', adminId, now, now);
  insertNews.run('Подготовка к товарищеской игре', 'В календаре добавлена ближайшая контрольная игра.', 'Администратор добавил товарищескую игру в календарь. Проверьте дату, место проведения и информацию в разделе событий.', adminId, now, now);

  const insertAnnouncement = db.prepare(`INSERT INTO announcements
    (title, body, priority, is_active, author_id, created_at, updated_at)
    VALUES (?, ?, 'important', 1, ?, ?, ?)`);
  insertAnnouncement.run('Проверьте экипировку перед выходом на лёд', 'Перед тренировкой проверьте наличие формы, шлема и защитной экипировки. Сбор команды — за 20 минут до начала занятия.', adminId, now, now);

  const insertEvent = db.prepare(`INSERT INTO events
    (title, description, event_type, start_at, end_at, location, created_by, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  insertEvent.run('Командное собрание', 'Обсуждение плана подготовки и ближайших игр.', 'team', dateInDays(4, 18, 30), dateInDays(4, 19, 15), 'Раздевалка команды', adminId, now, now);
  insertEvent.run('Товарищеская игра', 'Контрольная игра с приглашённой командой.', 'match', dateInDays(8, 18, 0), dateInDays(8, 20, 0), 'Ледовая арена «Север»', adminId, now, now);

  db.prepare(`INSERT INTO activity_log (actor_id, action, entity_type, entity_id, description, created_at)
    VALUES (?, 'create', 'system', NULL, 'Первоначальная настройка базы данных RINK', ?)`)
    .run(adminId, now);
}

seedIfEmpty();

export function logActivity(actorId, action, entityType, entityId, description) {
  db.prepare(`INSERT INTO activity_log (actor_id, action, entity_type, entity_id, description, created_at)
    VALUES (?, ?, ?, ?, ?, ?)`).run(actorId ?? null, action, entityType, entityId ?? null, description, nowIso());
}

export function cleanupExpiredSessions() {
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(nowIso());
}

export const databasePath = dbPath;
