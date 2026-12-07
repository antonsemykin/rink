import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const tempDir = mkdtempSync(join(tmpdir(), 'rink-tests-'));
const port = 34000 + Math.floor(Math.random() * 10000);
const base = `http://127.0.0.1:${port}`;
let child;

async function waitForServer() {
  for (let i = 0; i < 80; i++) {
    try {
      const response = await fetch(`${base}/api/health`);
      if (response.ok) return;
    } catch {}
    await delay(100);
  }
  throw new Error('RINK server did not start');
}

before(async () => {
  child = spawn(process.execPath, [resolve('server.js')], {
    cwd: resolve('.'),
    env: {
      ...process.env,
      PORT: String(port),
      RINK_DB_PATH: join(tempDir, 'test.sqlite'),
      RINK_SESSION_SECRET: 'test-secret-rink-suite'
    },
    stdio: 'ignore'
  });
  await waitForServer();
});

after(async () => {
  if (child && !child.killed) child.kill('SIGTERM');
  await delay(150);
  rmSync(tempDir, { recursive: true, force: true });
});

async function request(path, { method = 'GET', body, cookie } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (cookie) headers.Cookie = cookie;
  const response = await fetch(`${base}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const data = await response.json().catch(() => ({}));
  return { response, data };
}

async function login(email, password) {
  const { response, data } = await request('/api/auth/login', { method: 'POST', body: { email, password } });
  assert.equal(response.status, 200, data.error || 'login failed');
  const setCookie = response.headers.get('set-cookie');
  assert.ok(setCookie, 'session cookie should be set');
  return { cookie: setCookie.split(';')[0], user: data.user };
}

test('serves the template-based application and health endpoint', async () => {
  const health = await request('/api/health');
  assert.equal(health.response.status, 200);
  assert.equal(health.data.database, 'connected');
  const page = await fetch(base);
  assert.equal(page.status, 200);
  const html = await page.text();
  assert.match(html, /RINK/);
  assert.match(html, /Панель администратора/);
  const css = await fetch(`${base}/styles.css`);
  assert.equal(css.status, 200);
  assert.match(await css.text(), /--yellow:#FFD600/);
});

test('registration creates a user profile and prevents duplicate email', async () => {
  const payload = { full_name: 'Тестовый участник', email: 'new-player@example.test', password: 'StrongPass123' };
  const created = await request('/api/auth/register', { method: 'POST', body: payload });
  assert.equal(created.response.status, 201, created.data.error);
  assert.equal(created.data.user.role, 'user');
  assert.equal(created.data.user.full_name, payload.full_name);
  const duplicate = await request('/api/auth/register', { method: 'POST', body: payload });
  assert.equal(duplicate.response.status, 409);
});

test('user session, own profile and server-side admin restriction', async () => {
  const player = await login('player@rink.local', 'Player2026!');
  const me = await request('/api/me', { cookie: player.cookie });
  assert.equal(me.data.user.email, 'player@rink.local');
  const updated = await request('/api/profile', {
    method: 'PATCH', cookie: player.cookie,
    body: { full_name: 'Антон Морозов Тест', phone: '+70000000000', bio: 'Обновлённый профиль' }
  });
  assert.equal(updated.response.status, 200, updated.data.error);
  assert.equal(updated.data.user.full_name, 'Антон Морозов Тест');
  const denied = await request('/api/admin/summary', { cookie: player.cookie });
  assert.equal(denied.response.status, 403);
});

test('training signup, duplicate protection, own bookings and cancellation', async () => {
  const player = await login('player@rink.local', 'Player2026!');
  const trainingList = await request('/api/trainings');
  assert.ok(trainingList.data.items.length > 0);
  const training = trainingList.data.items[0];
  const signed = await request(`/api/trainings/${training.id}/signup`, { method: 'POST', cookie: player.cookie });
  assert.equal(signed.response.status, 201, signed.data.error);
  const duplicate = await request(`/api/trainings/${training.id}/signup`, { method: 'POST', cookie: player.cookie });
  assert.equal(duplicate.response.status, 409);
  const bookings = await request('/api/me/signups', { cookie: player.cookie });
  assert.ok(bookings.data.items.some(item => item.id === training.id));
  const cancelled = await request(`/api/trainings/${training.id}/signup`, { method: 'DELETE', cookie: player.cookie });
  assert.equal(cancelled.response.status, 200);
  const after = await request('/api/me/signups', { cookie: player.cookie });
  assert.ok(!after.data.items.some(item => item.id === training.id));
});

test('admin CRUD for training, news, announcement, event and team member', async () => {
  const admin = await login('admin@rink.local', 'RinkAdmin2026!');

  const training = await request('/api/admin/trainings', {
    method: 'POST', cookie: admin.cookie,
    body: { title: 'Тестовая тренировка', start_at: '2030-01-03T16:00:00.000Z', location: 'Тестовый лёд', capacity: 18 }
  });
  assert.equal(training.response.status, 201, training.data.error);
  const trainingUpdate = await request(`/api/admin/trainings/${training.data.id}`, {
    method: 'PATCH', cookie: admin.cookie, body: { capacity: 19 }
  });
  assert.equal(trainingUpdate.response.status, 200);
  const signups = await request(`/api/admin/trainings/${training.data.id}/signups`, { cookie: admin.cookie });
  assert.equal(signups.response.status, 200);
  const trainingDelete = await request(`/api/admin/trainings/${training.data.id}`, { method: 'DELETE', cookie: admin.cookie });
  assert.equal(trainingDelete.response.status, 200);

  const news = await request('/api/admin/news', {
    method: 'POST', cookie: admin.cookie,
    body: { title: 'Тестовая новость', summary: 'Кратко', body: 'Полный текст новости', is_published: true }
  });
  assert.equal(news.response.status, 201, news.data.error);
  const newsUpdate = await request(`/api/admin/news/${news.data.id}`, {
    method: 'PATCH', cookie: admin.cookie, body: { title: 'Обновлённая новость' }
  });
  assert.equal(newsUpdate.response.status, 200);
  const newsDelete = await request(`/api/admin/news/${news.data.id}`, { method: 'DELETE', cookie: admin.cookie });
  assert.equal(newsDelete.response.status, 200);

  const announcement = await request('/api/admin/announcements', {
    method: 'POST', cookie: admin.cookie,
    body: { title: 'Тестовое объявление', body: 'Текст объявления', priority: 'urgent', is_active: true }
  });
  assert.equal(announcement.response.status, 201);
  assert.equal((await request(`/api/admin/announcements/${announcement.data.id}`, { method: 'PATCH', cookie: admin.cookie, body: { is_active: false } })).response.status, 200);
  assert.equal((await request(`/api/admin/announcements/${announcement.data.id}`, { method: 'DELETE', cookie: admin.cookie })).response.status, 200);

  const event = await request('/api/admin/events', {
    method: 'POST', cookie: admin.cookie,
    body: { title: 'Тестовое событие', event_type: 'match', start_at: '2030-01-05T12:00:00.000Z', location: 'Арена' }
  });
  assert.equal(event.response.status, 201);
  assert.equal((await request(`/api/admin/events/${event.data.id}`, { method: 'PATCH', cookie: admin.cookie, body: { title: 'Изменённое событие' } })).response.status, 200);
  assert.equal((await request(`/api/admin/events/${event.data.id}`, { method: 'DELETE', cookie: admin.cookie })).response.status, 200);

  const member = await request('/api/admin/team-members', {
    method: 'POST', cookie: admin.cookie,
    body: { full_name: 'Новый игрок', jersey_number: 44, position: 'Защитник', birth_date: '2000-05-04' }
  });
  assert.equal(member.response.status, 201, member.data.error);
  assert.equal((await request(`/api/admin/team-members/${member.data.id}`, { method: 'PATCH', cookie: admin.cookie, body: { position: 'Нападающий' } })).response.status, 200);
  assert.equal((await request(`/api/admin/team-members/${member.data.id}`, { method: 'DELETE', cookie: admin.cookie })).response.status, 200);
});

test('calendar returns custom events and birthday entries; admin can manage user access', async () => {
  const admin = await login('admin@rink.local', 'RinkAdmin2026!');
  const calendar = await request('/api/events?month=2030-01');
  assert.equal(calendar.response.status, 200);
  assert.ok(Array.isArray(calendar.data.items));
  const users = await request('/api/admin/users', { cookie: admin.cookie });
  assert.equal(users.response.status, 200);
  const player = users.data.items.find(x => x.email === 'player@rink.local');
  assert.ok(player);
  const elevated = await request(`/api/admin/users/${player.id}`, { method: 'PATCH', cookie: admin.cookie, body: { role: 'admin' } });
  assert.equal(elevated.response.status, 200);
  const playerSession = await login('player@rink.local', 'Player2026!');
  const adminNow = await request('/api/admin/summary', { cookie: playerSession.cookie });
  assert.equal(adminNow.response.status, 200);
  const disabled = await request(`/api/admin/users/${player.id}`, { method: 'PATCH', cookie: admin.cookie, body: { is_active: false } });
  assert.equal(disabled.response.status, 200);
  const blocked = await request('/api/admin/summary', { cookie: playerSession.cookie });
  assert.equal(blocked.response.status, 401);
});
