import { createServer } from 'node:http';
import { createReadStream, existsSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { randomBytes } from 'node:crypto';
import { db, nowIso, logActivity, cleanupExpiredSessions, databasePath } from './src/database.js';
import { hashPassword, verifyPassword, createSessionToken, hashSessionToken } from './src/security.js';

const ROOT = resolve('public');
const PORT = Number(process.env.PORT || 3000);
const SESSION_SECRET = process.env.RINK_SESSION_SECRET || 'rink-development-secret-change-before-deploy';
const SESSION_DAYS = Math.max(1, Math.min(30, Number(process.env.SESSION_DAYS || 7)));
const COOKIE_SECURE = process.env.COOKIE_SECURE === '1';
const SESSION_COOKIE = 'rink_session';
const MAX_BODY_BYTES = 1024 * 1024;

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const sendJson = (res, status, payload, headers = {}) => {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...headers
  });
  res.end(JSON.stringify(payload));
};

const fail = (status, message) => { throw new HttpError(status, message); };
const toBool = value => value === true || value === 1 || value === '1' || value === 'true';
const safeInt = (value, fallback = null) => {
  const n = Number(value);
  return Number.isInteger(n) ? n : fallback;
};
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function cleanText(value, maxLength = 4000) {
  return String(value ?? '').trim().slice(0, maxLength);
}

function requiredText(value, label, maxLength = 240) {
  const result = cleanText(value, maxLength);
  if (!result) fail(400, `Заполните поле «${label}».`);
  return result;
}

function validDate(value, label, required = false) {
  if (!value && !required) return null;
  const d = new Date(value);
  if (!value || Number.isNaN(d.getTime())) fail(400, `Укажите корректное значение поля «${label}».`);
  return d.toISOString();
}

function readCookies(req) {
  const raw = req.headers.cookie || '';
  const result = {};
  for (const part of raw.split(';')) {
    const index = part.indexOf('=');
    if (index < 0) continue;
    const key = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    try { result[key] = decodeURIComponent(value); } catch { result[key] = value; }
  }
  return result;
}

function cookieHeader(token, maxAge) {
  const parts = [`${SESSION_COOKIE}=${encodeURIComponent(token)}`, 'Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${maxAge}`];
  if (COOKIE_SECURE) parts.push('Secure');
  return parts.join('; ');
}

function clearCookieHeader() {
  const parts = [`${SESSION_COOKIE}=`, 'Path=/', 'HttpOnly', 'SameSite=Lax', 'Max-Age=0'];
  if (COOKIE_SECURE) parts.push('Secure');
  return parts.join('; ');
}

function getCurrentUser(req) {
  const token = readCookies(req)[SESSION_COOKIE];
  if (!token || token.length < 40 || token.length > 200) return null;
  const tokenHash = hashSessionToken(token, SESSION_SECRET);
  const row = db.prepare(`SELECT u.id, u.email, u.role, u.is_active, p.full_name
    FROM sessions s JOIN users u ON u.id=s.user_id
    LEFT JOIN profiles p ON p.user_id=u.id
    WHERE s.token_hash=? AND s.expires_at>?`).get(tokenHash, nowIso());
  if (!row || !row.is_active) return null;
  return { id: row.id, email: row.email, role: row.role, full_name: row.full_name || row.email };
}

function requireUser(user) {
  if (!user) fail(401, 'Для выполнения операции войдите в RINK.');
  return user;
}

function requireAdmin(user) {
  requireUser(user);
  if (user.role !== 'admin') fail(403, 'Недостаточно прав. Эта операция доступна только администратору.');
  return user;
}

async function readJson(req) {
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (Buffer.byteLength(body) > MAX_BODY_BYTES) fail(413, 'Размер запроса превышает допустимый предел.');
  }
  if (!body) return {};
  try {
    const parsed = JSON.parse(body);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) fail(400, 'Ожидался JSON-объект.');
    return parsed;
  } catch (error) {
    if (error instanceof HttpError) throw error;
    fail(400, 'Не удалось прочитать данные запроса.');
  }
}

function publicUser(userId) {
  return db.prepare(`SELECT u.id, u.email, u.role, p.full_name, p.phone, p.bio, p.avatar_url,
      tm.id AS team_member_id, tm.jersey_number, tm.position, tm.birth_date
    FROM users u
    LEFT JOIN profiles p ON p.user_id=u.id
    LEFT JOIN team_members tm ON tm.user_id=u.id
    WHERE u.id=?`).get(userId);
}

function setSession(req, res, userId) {
  const token = createSessionToken();
  const tokenHash = hashSessionToken(token, SESSION_SECRET);
  const expires = new Date(Date.now() + SESSION_DAYS * 86400000).toISOString();
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
    .run(tokenHash, userId, expires, nowIso());
  res.setHeader('Set-Cookie', cookieHeader(token, SESSION_DAYS * 86400));
}

function deleteSession(req, res) {
  const token = readCookies(req)[SESSION_COOKIE];
  if (token) db.prepare('DELETE FROM sessions WHERE token_hash=?').run(hashSessionToken(token, SESSION_SECRET));
  res.setHeader('Set-Cookie', clearCookieHeader());
}

function displayTraining(row, userId = null, includeParticipants = false) {
  if (!row) return null;
  const count = Number(row.participants_count ?? db.prepare('SELECT COUNT(*) AS n FROM training_signups WHERE training_id=?').get(row.id).n);
  const item = {
    id: row.id, title: row.title, description: row.description, start_at: row.start_at,
    end_at: row.end_at, location: row.location, address: row.address, capacity: row.capacity,
    status: row.status, participants_count: count,
    is_signed_up: userId ? Boolean(db.prepare('SELECT 1 FROM training_signups WHERE training_id=? AND user_id=?').get(row.id, userId)) : false
  };
  if (includeParticipants) item.participants = db.prepare(`SELECT u.id AS user_id, u.email, p.full_name, tm.jersey_number, tm.position
    FROM training_signups s JOIN users u ON u.id=s.user_id
    LEFT JOIN profiles p ON p.user_id=u.id
    LEFT JOIN team_members tm ON tm.user_id=u.id
    WHERE s.training_id=? ORDER BY s.created_at`).all(row.id);
  return item;
}

function listTrainings(userId = null, includeAll = false) {
  const rows = db.prepare(`SELECT t.*, COUNT(s.id) AS participants_count
    FROM trainings t LEFT JOIN training_signups s ON s.training_id=t.id
    ${includeAll ? '' : "WHERE t.status='scheduled'"}
    GROUP BY t.id ORDER BY t.start_at ${includeAll ? 'DESC' : 'ASC'} LIMIT 200`).all();
  return rows.map(row => ({
    id: row.id, title: row.title, description: row.description, start_at: row.start_at,
    end_at: row.end_at, location: row.location, address: row.address, capacity: row.capacity,
    status: row.status, participants_count: Number(row.participants_count),
    is_signed_up: userId ? Boolean(db.prepare('SELECT 1 FROM training_signups WHERE training_id=? AND user_id=?').get(row.id, userId)) : false
  }));
}

function eventList(startIso, endIso) {
  const records = db.prepare(`SELECT id, title, description, event_type, start_at, end_at, location
    FROM events WHERE start_at>=? AND start_at<? ORDER BY start_at`).all(startIso, endIso);
  const start = new Date(startIso);
  const end = new Date(endIso);
  const birthdays = db.prepare(`SELECT id, full_name, birth_date, jersey_number
    FROM team_members WHERE is_active=1 AND birth_date IS NOT NULL`).all();
  for (const member of birthdays) {
    const birth = new Date(`${member.birth_date}T12:00:00`);
    const year = start.getFullYear();
    const date = new Date(year, birth.getMonth(), birth.getDate(), 12, 0, 0);
    if (date >= start && date < end) {
      records.push({
        id: `birthday-${member.id}-${year}`,
        title: `День рождения: ${member.full_name}`,
        description: member.jersey_number ? `Игрок №${member.jersey_number}` : 'День рождения участника команды',
        event_type: 'birthday', start_at: date.toISOString(), end_at: null, location: 'Команда RINK', member_id: member.id
      });
    }
  }
  return records.sort((a, b) => a.start_at.localeCompare(b.start_at));
}

function nextBirthdays(days = 30) {
  const today = new Date();
  const limit = new Date(today.getTime() + days * 86400000);
  const members = db.prepare(`SELECT id, full_name, birth_date, jersey_number, position
    FROM team_members WHERE is_active=1 AND birth_date IS NOT NULL`).all();
  return members.map(member => {
    const birth = new Date(`${member.birth_date}T12:00:00`);
    let next = new Date(today.getFullYear(), birth.getMonth(), birth.getDate(), 12, 0, 0);
    if (next < new Date(today.getFullYear(), today.getMonth(), today.getDate()))
      next = new Date(today.getFullYear() + 1, birth.getMonth(), birth.getDate(), 12, 0, 0);
    return { ...member, next_birthday: next.toISOString(), days_until: Math.round((Date.UTC(next.getFullYear(), next.getMonth(), next.getDate()) - Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())) / 86400000) };
  }).filter(x => new Date(x.next_birthday) <= limit).sort((a, b) => a.next_birthday.localeCompare(b.next_birthday));
}

function listNews(includeUnpublished = false) {
  return db.prepare(`SELECT n.id, n.title, n.summary, n.body, n.image_url, n.is_published, n.created_at, n.updated_at,
      p.full_name AS author_name
    FROM news n LEFT JOIN profiles p ON p.user_id=n.author_id
    ${includeUnpublished ? '' : 'WHERE n.is_published=1'}
    ORDER BY n.created_at DESC LIMIT 100`).all().map(row => ({ ...row, is_published: Boolean(row.is_published) }));
}

function listAnnouncements(includeInactive = false) {
  return db.prepare(`SELECT a.id, a.title, a.body, a.priority, a.is_active, a.created_at, a.updated_at,
      p.full_name AS author_name
    FROM announcements a LEFT JOIN profiles p ON p.user_id=a.author_id
    ${includeInactive ? '' : 'WHERE a.is_active=1'}
    ORDER BY CASE a.priority WHEN 'urgent' THEN 0 WHEN 'important' THEN 1 ELSE 2 END, a.created_at DESC LIMIT 100`).all()
    .map(row => ({ ...row, is_active: Boolean(row.is_active) }));
}

function dashboardData(user) {
  const trainings = listTrainings(user?.id ?? null, false).filter(x => new Date(x.start_at) >= new Date()).slice(0, 4);
  const news = listNews(false).slice(0, 4);
  const announcements = listAnnouncements(false).slice(0, 4);
  const from = new Date();
  const to = new Date(Date.now() + 21 * 86400000);
  const events = eventList(from.toISOString(), to.toISOString()).slice(0, 5);
  const birthdays = nextBirthdays(30).slice(0, 5);
  const teamCount = db.prepare('SELECT COUNT(*) AS n FROM team_members WHERE is_active=1').get().n;
  const userSignupCount = user ? db.prepare('SELECT COUNT(*) AS n FROM training_signups WHERE user_id=?').get(user.id).n : 0;
  return { trainings, news, announcements, events, birthdays, team_count: teamCount, my_signups_count: userSignupCount };
}

function getResourceList(resource) {
  switch (resource) {
    case 'trainings': return listTrainings(null, true);
    case 'news': return listNews(true);
    case 'announcements': return listAnnouncements(true);
    case 'events': return db.prepare('SELECT * FROM events ORDER BY start_at DESC LIMIT 200').all();
    case 'team-members': return db.prepare('SELECT * FROM team_members ORDER BY sort_order, full_name').all().map(x => ({ ...x, is_active: Boolean(x.is_active) }));
    case 'users': return db.prepare(`SELECT u.id, u.email, u.role, u.is_active, u.created_at, u.last_login_at,
        p.full_name, tm.id AS team_member_id
      FROM users u LEFT JOIN profiles p ON p.user_id=u.id LEFT JOIN team_members tm ON tm.user_id=u.id
      ORDER BY u.created_at DESC`).all().map(x => ({ ...x, is_active: Boolean(x.is_active) }));
    default: fail(404, 'Раздел администрирования не найден.');
  }
}

function createEntity(resource, body, user) {
  const now = nowIso();
  if (resource === 'trainings') {
    const title = requiredText(body.title, 'Название тренировки');
    const startAt = validDate(body.start_at, 'Дата и время', true);
    const location = requiredText(body.location, 'Место проведения');
    const capacity = safeInt(body.capacity, 20);
    if (capacity < 1 || capacity > 500) fail(400, 'Вместимость должна быть от 1 до 500 участников.');
    const result = db.prepare(`INSERT INTO trainings
      (title, description, start_at, end_at, location, address, capacity, status, created_by, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'scheduled', ?, ?, ?)`)
      .run(title, cleanText(body.description), startAt, validDate(body.end_at, 'Окончание'), location,
        cleanText(body.address, 500), capacity, user.id, now, now);
    logActivity(user.id, 'create', 'training', Number(result.lastInsertRowid), `Добавлена тренировка «${title}»`);
    return Number(result.lastInsertRowid);
  }
  if (resource === 'news') {
    const title = requiredText(body.title, 'Заголовок новости');
    const bodyText = requiredText(body.body, 'Текст новости', 12000);
    const result = db.prepare(`INSERT INTO news
      (title, summary, body, image_url, is_published, author_id, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(title, cleanText(body.summary, 500), bodyText, cleanText(body.image_url, 1000), toBool(body.is_published ?? true) ? 1 : 0, user.id, now, now);
    logActivity(user.id, 'create', 'news', Number(result.lastInsertRowid), `Создана новость «${title}»`);
    return Number(result.lastInsertRowid);
  }
  if (resource === 'announcements') {
    const title = requiredText(body.title, 'Заголовок объявления');
    const bodyText = requiredText(body.body, 'Текст объявления', 12000);
    const priority = ['normal', 'important', 'urgent'].includes(body.priority) ? body.priority : 'normal';
    const result = db.prepare(`INSERT INTO announcements
      (title, body, priority, is_active, author_id, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)`)
      .run(title, bodyText, priority, toBool(body.is_active ?? true) ? 1 : 0, user.id, now, now);
    logActivity(user.id, 'create', 'announcement', Number(result.lastInsertRowid), `Создано объявление «${title}»`);
    return Number(result.lastInsertRowid);
  }
  if (resource === 'events') {
    const title = requiredText(body.title, 'Название события');
    const startAt = validDate(body.start_at, 'Дата и время', true);
    const eventType = ['match', 'tournament', 'team', 'other'].includes(body.event_type) ? body.event_type : 'team';
    const result = db.prepare(`INSERT INTO events
      (title, description, event_type, start_at, end_at, location, created_by, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(title, cleanText(body.description), eventType, startAt, validDate(body.end_at, 'Окончание'), cleanText(body.location, 500), user.id, now, now);
    logActivity(user.id, 'create', 'event', Number(result.lastInsertRowid), `Добавлено событие «${title}»`);
    return Number(result.lastInsertRowid);
  }
  if (resource === 'team-members') {
    const fullName = requiredText(body.full_name, 'Имя участника');
    const jersey = body.jersey_number === '' || body.jersey_number == null ? null : safeInt(body.jersey_number);
    if (jersey !== null && (jersey < 0 || jersey > 99)) fail(400, 'Номер игрока должен быть от 0 до 99.');
    const birthDate = body.birth_date ? cleanText(body.birth_date, 10) : null;
    if (birthDate && !/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) fail(400, 'Укажите дату рождения в формате ГГГГ-ММ-ДД.');
    const result = db.prepare(`INSERT INTO team_members
      (user_id, full_name, jersey_number, position, birth_date, photo_url, bio, is_active, sort_order, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`)
      .run(body.user_id ? safeInt(body.user_id) : null, fullName, jersey, cleanText(body.position, 100), birthDate,
        cleanText(body.photo_url, 1000), cleanText(body.bio, 2000), toBool(body.is_active ?? true) ? 1 : 0, now, now);
    logActivity(user.id, 'create', 'team_member', Number(result.lastInsertRowid), `Добавлен участник «${fullName}»`);
    return Number(result.lastInsertRowid);
  }
  fail(404, 'Раздел администрирования не найден.');
}

function updateEntity(resource, id, body, user) {
  const now = nowIso();
  const recordTables = {
    trainings: 'trainings', news: 'news', announcements: 'announcements', events: 'events', 'team-members': 'team_members'
  };
  const table = recordTables[resource];
  if (!table) fail(404, 'Изменение этого раздела недоступно.');
  const current = db.prepare(`SELECT * FROM ${table} WHERE id=?`).get(id);
  if (!current) fail(404, 'Запись не найдена.');

  if (resource === 'trainings') {
    const title = body.title === undefined ? current.title : requiredText(body.title, 'Название тренировки');
    const startAt = body.start_at === undefined ? current.start_at : validDate(body.start_at, 'Дата и время', true);
    const location = body.location === undefined ? current.location : requiredText(body.location, 'Место проведения');
    const capacity = body.capacity === undefined ? current.capacity : safeInt(body.capacity);
    if (!Number.isInteger(capacity) || capacity < 1 || capacity > 500) fail(400, 'Вместимость должна быть от 1 до 500 участников.');
    const status = body.status === undefined ? current.status : (body.status === 'cancelled' ? 'cancelled' : 'scheduled');
    db.prepare(`UPDATE trainings SET title=?, description=?, start_at=?, end_at=?, location=?, address=?, capacity=?, status=?, updated_at=? WHERE id=?`)
      .run(title, body.description === undefined ? current.description : cleanText(body.description), startAt,
        body.end_at === undefined ? current.end_at : validDate(body.end_at, 'Окончание'), location,
        body.address === undefined ? current.address : cleanText(body.address, 500), capacity, status, now, id);
    logActivity(user.id, 'update', 'training', id, `Изменена тренировка «${title}»`);
  } else if (resource === 'news') {
    const title = body.title === undefined ? current.title : requiredText(body.title, 'Заголовок новости');
    const text = body.body === undefined ? current.body : requiredText(body.body, 'Текст новости', 12000);
    db.prepare(`UPDATE news SET title=?, summary=?, body=?, image_url=?, is_published=?, updated_at=? WHERE id=?`)
      .run(title, body.summary === undefined ? current.summary : cleanText(body.summary, 500), text,
        body.image_url === undefined ? current.image_url : cleanText(body.image_url, 1000),
        body.is_published === undefined ? current.is_published : (toBool(body.is_published) ? 1 : 0), now, id);
    logActivity(user.id, 'update', 'news', id, `Изменена новость «${title}»`);
  } else if (resource === 'announcements') {
    const title = body.title === undefined ? current.title : requiredText(body.title, 'Заголовок объявления');
    const text = body.body === undefined ? current.body : requiredText(body.body, 'Текст объявления', 12000);
    const priority = body.priority === undefined ? current.priority : (['normal', 'important', 'urgent'].includes(body.priority) ? body.priority : 'normal');
    db.prepare(`UPDATE announcements SET title=?, body=?, priority=?, is_active=?, updated_at=? WHERE id=?`)
      .run(title, text, priority, body.is_active === undefined ? current.is_active : (toBool(body.is_active) ? 1 : 0), now, id);
    logActivity(user.id, 'update', 'announcement', id, `Изменено объявление «${title}»`);
  } else if (resource === 'events') {
    const title = body.title === undefined ? current.title : requiredText(body.title, 'Название события');
    const startAt = body.start_at === undefined ? current.start_at : validDate(body.start_at, 'Дата и время', true);
    const eventType = body.event_type === undefined ? current.event_type : (['match', 'tournament', 'team', 'other'].includes(body.event_type) ? body.event_type : 'team');
    db.prepare(`UPDATE events SET title=?, description=?, event_type=?, start_at=?, end_at=?, location=?, updated_at=? WHERE id=?`)
      .run(title, body.description === undefined ? current.description : cleanText(body.description), eventType, startAt,
        body.end_at === undefined ? current.end_at : validDate(body.end_at, 'Окончание'),
        body.location === undefined ? current.location : cleanText(body.location, 500), now, id);
    logActivity(user.id, 'update', 'event', id, `Изменено событие «${title}»`);
  } else if (resource === 'team-members') {
    const fullName = body.full_name === undefined ? current.full_name : requiredText(body.full_name, 'Имя участника');
    const jersey = body.jersey_number === undefined ? current.jersey_number : (body.jersey_number === '' || body.jersey_number == null ? null : safeInt(body.jersey_number));
    if (jersey !== null && (!Number.isInteger(jersey) || jersey < 0 || jersey > 99)) fail(400, 'Номер игрока должен быть от 0 до 99.');
    const birthDate = body.birth_date === undefined ? current.birth_date : (body.birth_date ? cleanText(body.birth_date, 10) : null);
    if (birthDate && !/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) fail(400, 'Укажите дату рождения в формате ГГГГ-ММ-ДД.');
    db.prepare(`UPDATE team_members SET full_name=?, jersey_number=?, position=?, birth_date=?, photo_url=?, bio=?, is_active=?, updated_at=? WHERE id=?`)
      .run(fullName, jersey, body.position === undefined ? current.position : cleanText(body.position, 100), birthDate,
        body.photo_url === undefined ? current.photo_url : cleanText(body.photo_url, 1000),
        body.bio === undefined ? current.bio : cleanText(body.bio, 2000),
        body.is_active === undefined ? current.is_active : (toBool(body.is_active) ? 1 : 0), now, id);
    if (current.user_id) {
      db.prepare('UPDATE profiles SET full_name=?, updated_at=? WHERE user_id=?').run(fullName, now, current.user_id);
    }
    logActivity(user.id, 'update', 'team_member', id, `Изменены данные участника «${fullName}»`);
  }
  return id;
}

function deleteEntity(resource, id, user) {
  const map = { trainings: 'trainings', news: 'news', announcements: 'announcements', events: 'events', 'team-members': 'team_members' };
  const table = map[resource];
  if (!table) fail(404, 'Удаление этой записи недоступно.');
  const current = db.prepare(`SELECT * FROM ${table} WHERE id=?`).get(id);
  if (!current) fail(404, 'Запись не найдена.');
  db.prepare(`DELETE FROM ${table} WHERE id=?`).run(id);
  logActivity(user.id, 'delete', resource, id, `Удалена запись из раздела «${resource}»`);
}

function adminSummary() {
  const count = table => Number(db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n);
  const recent = db.prepare(`SELECT l.id, l.description, l.action, l.entity_type, l.created_at, p.full_name AS actor_name
    FROM activity_log l LEFT JOIN profiles p ON p.user_id=l.actor_id
    ORDER BY l.created_at DESC LIMIT 12`).all();
  return {
    users: count('users'), active_users: Number(db.prepare('SELECT COUNT(*) AS n FROM users WHERE is_active=1').get().n),
    trainings: count('trainings'), news: count('news'), announcements: count('announcements'),
    events: count('events'), team_members: Number(db.prepare('SELECT COUNT(*) AS n FROM team_members WHERE is_active=1').get().n),
    recent_activity: recent
  };
}

const loginAttempts = new Map();
function checkLoginRate(req) {
  const ip = req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const entry = loginAttempts.get(ip) || { count: 0, start: now };
  if (now - entry.start > 60_000) { entry.count = 0; entry.start = now; }
  entry.count += 1;
  loginAttempts.set(ip, entry);
  if (entry.count > 12) fail(429, 'Слишком много попыток входа. Повторите позже.');
}

async function handleApi(req, res, url) {
  const path = url.pathname;
  const method = req.method || 'GET';
  const user = getCurrentUser(req);

  if (path === '/api/health' && method === 'GET') {
    sendJson(res, 200, { ok: true, service: 'RINK', database: 'connected' }); return;
  }

  if (path === '/api/auth/register' && method === 'POST') {
    const body = await readJson(req);
    const fullName = requiredText(body.full_name, 'Имя', 120);
    const email = requiredText(body.email, 'Электронная почта', 180).toLowerCase();
    const password = String(body.password || '');
    if (!emailPattern.test(email)) fail(400, 'Введите корректный адрес электронной почты.');
    if (password.length < 8 || password.length > 128) fail(400, 'Пароль должен содержать от 8 до 128 символов.');
    if (db.prepare('SELECT id FROM users WHERE email=?').get(email)) fail(409, 'Пользователь с такой электронной почтой уже зарегистрирован.');
    const now = nowIso();
    let userId;
    db.exec('BEGIN IMMEDIATE');
    try {
      const created = db.prepare(`INSERT INTO users (email, password_hash, role, is_active, created_at, updated_at)
        VALUES (?, ?, 'user', 1, ?, ?)`).run(email, hashPassword(password), now, now);
      userId = Number(created.lastInsertRowid);
      db.prepare(`INSERT INTO profiles (user_id, full_name, phone, bio, avatar_url, updated_at)
        VALUES (?, ?, '', '', '', ?)`).run(userId, fullName, now);
      db.prepare(`INSERT INTO team_members (user_id, full_name, jersey_number, position, birth_date, photo_url, bio, is_active, sort_order, created_at, updated_at)
        VALUES (?, ?, NULL, '', NULL, '', '', 1, 999, ?, ?)`).run(userId, fullName, now, now);
      db.prepare(`INSERT INTO activity_log (actor_id, action, entity_type, entity_id, description, created_at)
        VALUES (?, 'register', 'user', ?, ?, ?)`).run(userId, userId, `Зарегистрирован пользователь ${email}`, now);
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      if (String(error.message).includes('UNIQUE')) fail(409, 'Пользователь с такой электронной почтой уже зарегистрирован.');
      throw error;
    }
    setSession(req, res, userId);
    sendJson(res, 201, { user: publicUser(userId), message: 'Регистрация выполнена.' }); return;
  }

  if (path === '/api/auth/login' && method === 'POST') {
    checkLoginRate(req);
    const body = await readJson(req);
    const email = requiredText(body.email, 'Электронная почта', 180).toLowerCase();
    const password = String(body.password || '');
    const account = db.prepare('SELECT * FROM users WHERE email=?').get(email);
    if (!account || !verifyPassword(password, account.password_hash)) fail(401, 'Неверная электронная почта или пароль.');
    if (!account.is_active) fail(403, 'Учётная запись отключена администратором. Обратитесь к администратору команды.');
    const now = nowIso();
    db.prepare('UPDATE users SET last_login_at=?, updated_at=? WHERE id=?').run(now, now, account.id);
    setSession(req, res, account.id);
    logActivity(account.id, 'login', 'user', account.id, `Вход пользователя ${account.email}`);
    sendJson(res, 200, { user: publicUser(account.id), message: 'Вход выполнен.' }); return;
  }

  if (path === '/api/auth/logout' && method === 'POST') {
    deleteSession(req, res);
    if (user) logActivity(user.id, 'logout', 'user', user.id, 'Пользователь завершил сеанс');
    sendJson(res, 200, { message: 'Сеанс завершён.' }); return;
  }

  if (path === '/api/me' && method === 'GET') {
    sendJson(res, 200, { user: user ? publicUser(user.id) : null }); return;
  }

  if (path === '/api/profile' && method === 'PATCH') {
    requireUser(user);
    const body = await readJson(req);
    const current = db.prepare('SELECT * FROM profiles WHERE user_id=?').get(user.id);
    const fullName = body.full_name === undefined ? current.full_name : requiredText(body.full_name, 'Имя', 120);
    const phone = body.phone === undefined ? current.phone : cleanText(body.phone, 40);
    const bio = body.bio === undefined ? current.bio : cleanText(body.bio, 1000);
    const avatar = body.avatar_url === undefined ? current.avatar_url : cleanText(body.avatar_url, 1000);
    db.prepare('UPDATE profiles SET full_name=?, phone=?, bio=?, avatar_url=?, updated_at=? WHERE user_id=?')
      .run(fullName, phone, bio, avatar, nowIso(), user.id);
    db.prepare('UPDATE team_members SET full_name=?, photo_url=?, updated_at=? WHERE user_id=?')
      .run(fullName, avatar, nowIso(), user.id);
    logActivity(user.id, 'update', 'profile', user.id, 'Обновлён личный профиль');
    sendJson(res, 200, { user: publicUser(user.id), message: 'Профиль сохранён.' }); return;
  }

  if (path === '/api/dashboard' && method === 'GET') {
    sendJson(res, 200, dashboardData(user)); return;
  }

  if (path === '/api/trainings' && method === 'GET') {
    sendJson(res, 200, { items: listTrainings(user?.id ?? null, false) }); return;
  }

  let match = path.match(/^\/api\/trainings\/(\d+)$/);
  if (match && method === 'GET') {
    const id = Number(match[1]);
    const row = db.prepare(`SELECT t.*, COUNT(s.id) AS participants_count FROM trainings t
      LEFT JOIN training_signups s ON s.training_id=t.id WHERE t.id=? GROUP BY t.id`).get(id);
    if (!row) fail(404, 'Тренировка не найдена.');
    sendJson(res, 200, { training: displayTraining(row, user?.id ?? null, user?.role === 'admin') }); return;
  }

  match = path.match(/^\/api\/trainings\/(\d+)\/signup$/);
  if (match && method === 'POST') {
    requireUser(user);
    const id = Number(match[1]);
    db.exec('BEGIN IMMEDIATE');
    try {
      const training = db.prepare('SELECT * FROM trainings WHERE id=?').get(id);
      if (!training || training.status !== 'scheduled') fail(404, 'Тренировка недоступна для записи.');
      if (new Date(training.start_at) <= new Date()) fail(400, 'Запись на прошедшую тренировку недоступна.');
      const exists = db.prepare('SELECT id FROM training_signups WHERE training_id=? AND user_id=?').get(id, user.id);
      if (exists) fail(409, 'Вы уже записаны на эту тренировку.');
      const total = Number(db.prepare('SELECT COUNT(*) AS n FROM training_signups WHERE training_id=?').get(id).n);
      if (total >= training.capacity) fail(409, 'Свободных мест на тренировке больше нет.');
      db.prepare('INSERT INTO training_signups (training_id, user_id, created_at) VALUES (?, ?, ?)').run(id, user.id, nowIso());
      logActivity(user.id, 'signup', 'training', id, `Пользователь записался на тренировку «${training.title}»`);
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
    sendJson(res, 201, { message: 'Вы записаны на тренировку.' }); return;
  }

  if (match && method === 'DELETE') {
    requireUser(user);
    const id = Number(match[1]);
    const training = db.prepare('SELECT title FROM trainings WHERE id=?').get(id);
    const result = db.prepare('DELETE FROM training_signups WHERE training_id=? AND user_id=?').run(id, user.id);
    if (!result.changes) fail(404, 'Запись на эту тренировку не найдена.');
    logActivity(user.id, 'cancel_signup', 'training', id, `Пользователь отменил запись на тренировку «${training?.title || ''}»`);
    sendJson(res, 200, { message: 'Запись отменена.' }); return;
  }

  if (path === '/api/me/signups' && method === 'GET') {
    requireUser(user);
    const items = db.prepare(`SELECT t.*, s.created_at AS signup_created_at,
        (SELECT COUNT(*) FROM training_signups x WHERE x.training_id=t.id) AS participants_count
      FROM training_signups s JOIN trainings t ON t.id=s.training_id
      WHERE s.user_id=? ORDER BY t.start_at`).all(user.id).map(x => ({
      ...displayTraining(x, user.id, false), signup_created_at: x.signup_created_at
    }));
    sendJson(res, 200, { items }); return;
  }

  if (path === '/api/news' && method === 'GET') {
    sendJson(res, 200, { items: listNews(user?.role === 'admin') }); return;
  }
  match = path.match(/^\/api\/news\/(\d+)$/);
  if (match && method === 'GET') {
    const item = db.prepare(`SELECT n.*, p.full_name AS author_name FROM news n
      LEFT JOIN profiles p ON p.user_id=n.author_id WHERE n.id=?`).get(Number(match[1]));
    if (!item || (!item.is_published && user?.role !== 'admin')) fail(404, 'Новость не найдена.');
    sendJson(res, 200, { item: { ...item, is_published: Boolean(item.is_published) } }); return;
  }

  if (path === '/api/announcements' && method === 'GET') {
    sendJson(res, 200, { items: listAnnouncements(user?.role === 'admin') }); return;
  }

  if (path === '/api/events' && method === 'GET') {
    const month = url.searchParams.get('month');
    let start, end;
    if (month && /^\d{4}-\d{2}$/.test(month)) {
      const [year, monthNumber] = month.split('-').map(Number);
      start = new Date(year, monthNumber - 1, 1);
      end = new Date(year, monthNumber, 1);
    } else {
      start = new Date(); start.setDate(1); start.setHours(0, 0, 0, 0);
      end = new Date(start.getFullYear(), start.getMonth() + 2, 1);
    }
    sendJson(res, 200, { items: eventList(start.toISOString(), end.toISOString()) }); return;
  }

  if (path === '/api/team' && method === 'GET') {
    const items = db.prepare(`SELECT tm.id, tm.user_id, tm.full_name, tm.jersey_number, tm.position, tm.birth_date,
        tm.photo_url, tm.bio, tm.is_active, p.bio AS profile_bio
      FROM team_members tm LEFT JOIN profiles p ON p.user_id=tm.user_id
      WHERE tm.is_active=1 ORDER BY tm.sort_order, tm.jersey_number, tm.full_name`).all()
      .map(x => ({ ...x, is_active: Boolean(x.is_active) }));
    sendJson(res, 200, { items }); return;
  }
  match = path.match(/^\/api\/team\/(\d+)$/);
  if (match && method === 'GET') {
    const item = db.prepare(`SELECT tm.id, tm.user_id, tm.full_name, tm.jersey_number, tm.position, tm.birth_date,
        tm.photo_url, tm.bio, tm.is_active FROM team_members tm WHERE tm.id=? AND tm.is_active=1`).get(Number(match[1]));
    if (!item) fail(404, 'Участник команды не найден.');
    sendJson(res, 200, { item }); return;
  }

  if (path === '/api/admin/summary' && method === 'GET') {
    requireAdmin(user);
    sendJson(res, 200, adminSummary()); return;
  }

  match = path.match(/^\/api\/admin\/trainings\/(\d+)\/signups$/);
  if (match && method === 'GET') {
    requireAdmin(user);
    const id = Number(match[1]);
    const training = db.prepare('SELECT id, title FROM trainings WHERE id=?').get(id);
    if (!training) fail(404, 'Тренировка не найдена.');
    const participants = db.prepare(`SELECT u.id AS user_id, u.email, p.full_name, tm.jersey_number, tm.position, s.created_at
      FROM training_signups s JOIN users u ON u.id=s.user_id
      LEFT JOIN profiles p ON p.user_id=u.id LEFT JOIN team_members tm ON tm.user_id=u.id
      WHERE s.training_id=? ORDER BY s.created_at`).all(id);
    sendJson(res, 200, { training, participants }); return;
  }

  match = path.match(/^\/api\/admin\/(trainings|news|announcements|events|team-members|users)(?:\/(\d+))?$/);
  if (match) {
    requireAdmin(user);
    const resource = match[1];
    const id = match[2] ? Number(match[2]) : null;
    if (method === 'GET' && !id) { sendJson(res, 200, { items: getResourceList(resource) }); return; }
    if (resource === 'users' && id && method === 'PATCH') {
      const body = await readJson(req);
      const account = db.prepare('SELECT id, role, is_active FROM users WHERE id=?').get(id);
      if (!account) fail(404, 'Пользователь не найден.');
      const role = body.role === undefined ? account.role : (body.role === 'admin' ? 'admin' : 'user');
      const active = body.is_active === undefined ? account.is_active : (toBool(body.is_active) ? 1 : 0);
      if (id === user.id && (!active || role !== 'admin')) fail(400, 'Нельзя отключить или лишить прав собственную активную административную запись.');
      if (account.role === 'admin' && role !== 'admin') {
        const admins = Number(db.prepare("SELECT COUNT(*) AS n FROM users WHERE role='admin' AND is_active=1").get().n);
        if (admins <= 1) fail(400, 'В системе должен оставаться хотя бы один активный администратор.');
      }
      db.prepare('UPDATE users SET role=?, is_active=?, updated_at=? WHERE id=?').run(role, active, nowIso(), id);
      logActivity(user.id, 'update_access', 'user', id, `Изменены права доступа пользователя #${id}`);
      sendJson(res, 200, { message: 'Права пользователя обновлены.' }); return;
    }
    if (resource !== 'users' && method === 'POST' && !id) {
      const body = await readJson(req);
      const newId = createEntity(resource, body, user);
      sendJson(res, 201, { id: newId, message: 'Запись создана.' }); return;
    }
    if (resource !== 'users' && id && method === 'PATCH') {
      const body = await readJson(req);
      updateEntity(resource, id, body, user);
      sendJson(res, 200, { message: 'Изменения сохранены.' }); return;
    }
    if (resource !== 'users' && id && method === 'DELETE') {
      deleteEntity(resource, id, user);
      sendJson(res, 200, { message: 'Запись удалена.' }); return;
    }
    if (resource === 'users' && id && method === 'DELETE') {
      if (id === user.id) fail(400, 'Нельзя удалить собственную учётную запись из административной панели.');
      const account = db.prepare('SELECT id, role FROM users WHERE id=?').get(id);
      if (!account) fail(404, 'Пользователь не найден.');
      if (account.role === 'admin') {
        const admins = Number(db.prepare("SELECT COUNT(*) AS n FROM users WHERE role='admin' AND is_active=1").get().n);
        if (admins <= 1) fail(400, 'Нельзя удалить последнего активного администратора.');
      }
      db.prepare('DELETE FROM users WHERE id=?').run(id);
      logActivity(user.id, 'delete', 'user', id, `Удалён пользователь #${id}`);
      sendJson(res, 200, { message: 'Пользователь удалён.' }); return;
    }
  }

  fail(404, 'Запрашиваемый API-ресурс не найден.');
}

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.ico': 'image/x-icon', '.json': 'application/json; charset=utf-8'
};

function serveStatic(req, res, url) {
  let requested = decodeURIComponent(url.pathname);
  if (requested === '/') requested = '/index.html';
  const file = resolve(ROOT, `.${requested}`);
  if (file !== ROOT && !file.startsWith(ROOT + sep)) return sendJson(res, 403, { error: 'Доступ запрещён.' });
  let target = file;
  if (!existsSync(target) || !extname(target)) target = resolve(ROOT, 'index.html');
  const type = MIME[extname(target)] || 'application/octet-stream';
  res.writeHead(200, {
    'Content-Type': type,
    'Cache-Control': extname(target) === '.html' ? 'no-cache' : 'public, max-age=3600',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'DENY',
    'Content-Security-Policy': "default-src 'self'; img-src 'self' https: data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; base-uri 'self'; frame-ancestors 'none'"
  });
  createReadStream(target).pipe(res);
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    if (url.pathname.startsWith('/api/')) await handleApi(req, res, url);
    else if (req.method === 'GET' || req.method === 'HEAD') serveStatic(req, res, url);
    else sendJson(res, 405, { error: 'Метод не поддерживается.' });
  } catch (error) {
    if (res.headersSent) { res.destroy(); return; }
    const status = error instanceof HttpError ? error.status : 500;
    if (!(error instanceof HttpError)) console.error('[RINK]', error);
    sendJson(res, status, { error: status === 500 ? 'Внутренняя ошибка сервера. Проверьте журнал приложения.' : error.message });
  }
});

cleanupExpiredSessions();
const cleanupTimer = setInterval(cleanupExpiredSessions, 60 * 60 * 1000);
cleanupTimer.unref();
server.listen(PORT, () => {
  console.log(`RINK запущен: http://localhost:${PORT}`);
  console.log(`База данных: ${databasePath}`);
  if (SESSION_SECRET === 'rink-development-secret-change-before-deploy') {
    console.warn('ВНИМАНИЕ: замените RINK_SESSION_SECRET перед публикацией приложения.');
  }
});

function shutdown() {
  server.close(() => {
    try { db.close(); } catch {}
    process.exit(0);
  });
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
