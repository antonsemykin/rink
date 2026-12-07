'use strict';

const ICONS = {
  feed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H9l-5 4z"/><path d="M8 9h8M8 12h5"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M7.5 3v4M16.5 3v4M4 9.5h16"/></svg>',
  training: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2M4 3 2.5 4.5M20 3l1.5 1.5"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4.2 4.2L19.5 6"/><path d="M20 12v6.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13A1.5 1.5 0 0 1 5.5 4H15"/></svg>',
  news: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h14a1 1 0 0 1 1 1v14H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/><path d="M7 8h10M7 12h5M7 16h8"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><path d="M3 19a6 6 0 0 1 12 0M16 5a3 3 0 0 1 0 6M17 14a5 5 0 0 1 4 5"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.1.9-1.5 2.6-1.3-.5a7.6 7.6 0 0 1-1.7 1l-.2 1.4h-3l-.3-1.4a7 7 0 0 1-1.7-1l-1.3.5-1.5-2.6 1.1-1a6.5 6.5 0 0 1 0-2l-1.1-.9 1.5-2.6 1.3.5a7 7 0 0 1 1.7-1l.3-1.4h3l.2 1.4a7.6 7.6 0 0 1 1.7 1l1.3-.5 1.5 2.6-1.1.9a6.5 6.5 0 0 1 0 2Z"/></svg>',
  login: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/></svg>',
  logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M14 17l5-5-5-5M19 12H7"/><path d="M12 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 2.3 5.2 5.7.6-4.3 3.8 1.2 5.6-4.9-2.9-4.9 2.9 1.2-5.6L4 8.8l5.7-.6zM7 21h10"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="m6 6 12 12M18 6 6 18"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round"><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6M9 12h12"/></svg>',
  trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v5a4 4 0 0 1-8 0V4ZM8 6H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4M12 13v5m-4 2h8m-6-2h4"/></svg>'
};

document.querySelectorAll('[data-icon]').forEach(node => { node.innerHTML = ICONS[node.dataset.icon] || ''; });

const state = {
  view: 'feed', user: null, dashboard: null, month: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  selectedTrainingId: null, selectedNewsId: null, selectedMemberId: null,
  adminTab: 'trainings', adminCache: {}, authMode: 'login', editor: null, rosterSearch: '', renderSeq: 0
};

const PAGES = {
  feed: ['Лента команды', 'КОМАНДНЫЙ ЦЕНТР', 'Всё важное — в одном месте.'],
  calendar: ['Календарь', 'ПЛАНЫ КОМАНДЫ', 'Тренировки, игры, турниры и важные даты.'],
  workouts: ['Тренировки', 'ВЫХОДИМ НА ЛЁД', 'Расписание, информация и подтверждение участия.'],
  bookings: ['Мои записи', 'ТВОЙ ГРАФИК', 'Тренировки, на которые ты записан.'],
  news: ['Новости', 'ЖИЗНЬ КОМАНДЫ', 'Соревнования, достижения и события команды.'],
  announcements: ['Объявления', 'ВАЖНАЯ ИНФОРМАЦИЯ', 'Организационные сообщения для участников.'],
  roster: ['Состав команды', 'НАШИ ИГРОКИ', 'Состав и информация об участниках команды.'],
  profile: ['Личный профиль', 'ЛИЧНЫЙ КАБИНЕТ', 'Ваши контактные данные и информация профиля.'],
  admin: ['Панель администратора', 'УПРАВЛЕНИЕ RINK', 'Управление пользователями и содержимым команды.'],
  more: ['Разделы RINK', 'КОМАНДНОЕ ПРОСТРАНСТВО', 'Быстрые ссылки на остальные разделы.'],
  trainingDetail: ['Информация о тренировке', 'ТРЕНИРОВКА', 'Время, место, описание и участие.'],
  newsDetail: ['Новость', 'ПУБЛИКАЦИЯ', 'Подробная информация.'],
  memberDetail: ['Профиль участника', 'СОСТАВ КОМАНДЫ', 'Информация об участнике команды.'],
  adminParticipants: ['Список записавшихся', 'УЧАСТНИКИ ТРЕНИРОВКИ', 'Список участников, подтвердивших участие.']
};

const RESOURCE_TITLES = {
  trainings: 'Тренировки', news: 'Новости', announcements: 'Объявления', events: 'События',
  'team-members': 'Состав команды', users: 'Пользователи'
};

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}
function initials(name = '') {
  return String(name).trim().split(/\s+/).slice(0, 2).map(x => x[0] || '').join('').toUpperCase() || 'У';
}
function safeImage(url) {
  const value = String(url || '').trim();
  return /^(https:\/\/|\/)/i.test(value) ? value : '';
}
function avatar(name, photo = '', extra = '') {
  const src = safeImage(photo);
  return src ? `<img class="member-photo ${extra}" src="${escapeHtml(src)}" alt="${escapeHtml(name)}" loading="lazy">`
    : `<div class="avatar avatar-blue ${extra}" aria-hidden="true">${escapeHtml(initials(name))}</div>`;
}
function formatDate(value, options = {}) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('ru-RU', options).format(date);
}
function formatDateTime(value) {
  return formatDate(value, { day: 'numeric', month: 'long', weekday: 'short', hour: '2-digit', minute: '2-digit' });
}
function formatShortDate(value) {
  return formatDate(value, { day: 'numeric', month: 'short' }).replace('.', '');
}
function formatTime(value) { return formatDate(value, { hour: '2-digit', minute: '2-digit' }); }
function localDateKey(value) {
  const d = new Date(value);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function monthKey(date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`; }
function toLocalDateTimeInput(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function icon(name) { return ICONS[name] || ''; }

async function api(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body && !(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';
  const response = await fetch(path, { credentials: 'same-origin', ...options, headers });
  let data = {};
  try { data = await response.json(); } catch { data = {}; }
  if (!response.ok) {
    const error = new Error(data.error || `Ошибка запроса (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return data;
}

function toast(message) {
  const node = document.getElementById('toast');
  document.getElementById('toastText').textContent = message;
  node.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => node.classList.remove('show'), 2800);
}
function openModal(id) { document.getElementById(id)?.classList.add('open'); }
function closeModal(id) { document.getElementById(id)?.classList.remove('open'); }
function setView(view, id = null) {
  state.view = view;
  if (view === 'trainingDetail') state.selectedTrainingId = id;
  if (view === 'newsDetail') state.selectedNewsId = id;
  if (view === 'memberDetail') state.selectedMemberId = id;
  if (view === 'adminParticipants') state.selectedTrainingId = id;
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateIdentity() {
  const isLogged = Boolean(state.user);
  const userName = state.user?.full_name || 'Гость';
  document.getElementById('sidebarUserName').textContent = userName;
  document.getElementById('sidebarUserRole').textContent = state.user?.role === 'admin' ? 'Администратор' : isLogged ? 'Участник команды' : 'Не авторизован';
  document.getElementById('sidebarAvatar').textContent = initials(userName);
  document.getElementById('sidebarAuthButton').innerHTML = icon(isLogged ? 'logout' : 'login');
  document.getElementById('sidebarAuthButton').title = isLogged ? 'Выйти' : 'Войти';
  document.getElementById('topAuthButton').textContent = isLogged ? 'Выйти' : 'Войти / Регистрация';
  document.getElementById('adminNavGroup').hidden = state.user?.role !== 'admin';
}

function pageHeader(view = state.view, actions = '') {
  const page = PAGES[view] || PAGES.feed;
  return `<div class="page-header"><div><div class="eyebrow">${page[1]}</div><h1>${page[0]}</h1><div class="page-subtitle">${page[2]}</div></div>${actions ? `<div class="page-actions">${actions}</div>` : ''}</div>`;
}
function emptyState(title, text, action = '') {
  return `<div class="empty-state"><div class="empty-symbol">${icon('calendar')}</div><strong>${escapeHtml(title)}</strong><p>${escapeHtml(text)}</p>${action}</div>`;
}
function noticeCard(item) {
  const kind = item.priority === 'urgent' ? 'СРОЧНО' : item.priority === 'important' ? 'ВАЖНО' : 'ОБЪЯВЛЕНИЕ';
  return `<article class="notice-card ${item.priority === 'urgent' ? 'urgent' : ''}"><div class="notice-top"><span class="notice-tag">${kind}</span><span class="notice-date">${formatDate(item.created_at, { day: 'numeric', month: 'long' })}</span></div><strong>${escapeHtml(item.title)}</strong><p>${escapeHtml(item.body)}</p></article>`;
}
function newsCard(item, compact = false) {
  const body = item.summary || item.body || '';
  return `<article class="post" data-open-news="${item.id}" tabindex="0" role="button" aria-label="Открыть новость: ${escapeHtml(item.title)}">
    <div class="post-head">${avatar(item.author_name || 'RINK')}<div><div class="post-author">${escapeHtml(item.author_name || 'RINK')}</div><div class="post-subline">${formatDate(item.created_at, { day: 'numeric', month: 'long', year: 'numeric' })}</div></div><div class="post-type blue">${icon('news')}НОВОСТЬ</div></div>
    ${safeImage(item.image_url) ? `<img class="post-image" src="${escapeHtml(safeImage(item.image_url))}" alt="" loading="lazy">` : ''}
    <div class="post-copy"><strong>${escapeHtml(item.title)}</strong><br>${escapeHtml(body).slice(0, compact ? 180 : 420)}${body.length > (compact ? 180 : 420) ? '…' : ''}</div>
    <div class="post-foot"><span class="post-action">${icon('news')}<span>Подробнее</span></span><span class="post-action more">${formatShortDate(item.created_at)} ↗</span></div>
  </article>`;
}
function trainingDateBlock(value) {
  const date = new Date(value);
  return `<div class="workout-date-block"><b>${date.getDate()}</b><span>${formatDate(value, { month: 'short' }).replace('.', '').toUpperCase()}</span></div>`;
}
function workoutRow(item, compact = false) {
  const date = formatDate(item.start_at, { weekday: 'short', day: 'numeric', month: 'long' });
  const joined = item.is_signed_up;
  const full = item.participants_count >= item.capacity;
  const actions = `<div class="workout-actions"><button class="small-outline" data-open-training="${item.id}">Подробнее</button>${joined
    ? `<button class="small-outline danger" data-cancel-signup="${item.id}">Отменить запись</button>`
    : `<button class="small-outline ${full ? '' : 'is-joined'}" data-signup="${item.id}" ${full ? 'disabled' : ''}>${full ? 'Мест нет' : 'Записаться'}</button>`}</div>`;
  return `<div class="workout-row ${new Date(item.start_at) < new Date() ? 'past' : ''}">${trainingDateBlock(item.start_at)}<div class="workout-details"><strong>${escapeHtml(item.title)}</strong><span>${date} · ${formatTime(item.start_at)} · ${escapeHtml(item.location)}</span>${compact ? '' : `<div class="workout-description">${escapeHtml(item.description || 'Дополнительная информация не указана.')}</div>`}<span>${item.participants_count} из ${item.capacity} участников ${joined ? '· <b class="status-pill green">Вы записаны</b>' : ''}</span></div>${actions}</div>`;
}
function eventTypeLabel(type) {
  return ({ match: 'Игра', tournament: 'Турнир', team: 'Команда', other: 'Событие', birthday: 'День рождения', training: 'Тренировка' })[type] || 'Событие';
}
function eventRow(item) {
  const kind = eventTypeLabel(item.event_type);
  return `<div class="calendar-event-row"><div class="calendar-event-date"><b>${new Date(item.start_at).getDate()}</b><span>${formatDate(item.start_at, { month: 'short' }).replace('.', '')}</span></div><div class="calendar-event-main"><strong>${escapeHtml(item.title)}</strong><small>${formatTime(item.start_at)}${item.location ? ` · ${escapeHtml(item.location)}` : ''}</small></div><span class="calendar-event-kind">${kind}</span></div>`;
}

function rightColumn(dashboard) {
  if (!dashboard) return '';
  const training = dashboard.trainings?.[0];
  let trainingBlock = '';
  if (training) {
    const percent = Math.min(100, Math.round(training.participants_count / training.capacity * 100));
    const circumference = 276.46;
    const offset = circumference * (1 - percent / 100);
    trainingBlock = `<section class="training-card"><div class="training-top"><div class="training-tag"><span class="live-dot"></span>БЛИЖАЙШАЯ ТРЕНИРОВКА</div><div class="training-date-chip">${formatDate(training.start_at, { day: 'numeric', month: 'short' }).toUpperCase()}</div></div>
      <div class="training-title">${escapeHtml(training.title)}</div><div class="training-time">${formatDate(training.start_at, { weekday: 'long' })} · ${formatTime(training.start_at)}</div>
      <div class="training-middle"><div class="ring-wrap"><svg viewBox="0 0 100 100"><circle class="ring-track" cx="50" cy="50" r="44"></circle><circle class="ring-progress" cx="50" cy="50" r="44" style="stroke-dasharray:${circumference};stroke-dashoffset:${offset}"></circle></svg><div class="ring-label"><div class="ring-number">${training.participants_count}<span>/${training.capacity}</span></div><div class="ring-caption">участников</div></div></div><div class="training-stats"><div class="stat-label">Заполненность</div><div class="stat-number">${percent}%</div><div class="capacity-bar"><div class="capacity-fill" style="width:${percent}%"></div></div><div class="capacity-note">${Math.max(0, training.capacity - training.participants_count)} свободных мест</div></div></div>
      <div class="training-info"><div class="info-row"><div class="info-icon">${icon('pin')}</div><div><b>${escapeHtml(training.location)}</b><small>${escapeHtml(training.address || 'Место проведения уточняется')}</small></div></div><div class="info-row"><div class="info-icon">${icon('clock')}</div><div><b>${formatTime(training.start_at)}${training.end_at ? ` — ${formatTime(training.end_at)}` : ''}</b><small>Сбор команды за 20 минут</small></div></div></div>
      ${state.user ? `<button class="primary-button ${training.is_signed_up ? 'joined' : ''}" data-${training.is_signed_up ? 'cancel-signup' : 'signup'}="${training.id}">${training.is_signed_up ? icon('check') : icon('plus')}<span>${training.is_signed_up ? 'Вы записаны · Отменить' : 'Записаться на тренировку'}</span></button>` : `<button class="primary-button" data-open-auth="login">Войти и записаться</button>`}
      <div class="training-footnote">${training.is_signed_up ? 'Запись сохранена в вашем профиле' : 'Запись доступна авторизованным участникам'}</div></section>`;
  } else {
    trainingBlock = `<section class="training-card"><div class="training-top"><div class="training-tag">РАСПИСАНИЕ</div></div><div class="training-title">Ближайших тренировок пока нет</div><div class="training-time">Новые занятия появятся после публикации администратором.</div><button class="primary-button" data-view="workouts">Открыть расписание</button></section>`;
  }
  const upcoming = (dashboard.trainings || []).slice(0, 3);
  const week = `<div class="mini-card"><div class="side-heading"><h2>Ближайшие занятия</h2><button data-view="workouts">Все ↗</button></div><div class="week-list">${upcoming.length ? upcoming.map(item => `<div class="week-item"><div class="week-date"><b>${new Date(item.start_at).getDate()}</b><span>${formatDate(item.start_at, { weekday: 'short' })}</span></div><div class="week-item-main"><div class="week-item-title">${escapeHtml(item.title)}</div><div class="week-item-meta">${formatTime(item.start_at)} · ${escapeHtml(item.location)}</div></div><span class="week-dot ${item.is_signed_up ? 'green' : 'yellow'}"></span></div>`).join('') : '<div class="muted-text" style="font-size:11px;padding:8px 0">Занятий пока нет.</div>'}</div></div>`;
  const birthday = dashboard.birthdays?.[0];
  const birthdayBlock = `<div class="mini-card"><div class="side-heading"><h2>Ближайшие дни рождения</h2><button data-view="calendar">Календарь ↗</button></div>${birthday ? `<div class="birthday-row">${avatar(birthday.full_name)}<div class="birthday-copy"><strong>${escapeHtml(birthday.full_name)}</strong><span>${birthday.days_until === 0 ? 'Сегодня' : `Через ${birthday.days_until} дн.`}</span></div><div class="birthday-date">${formatDate(birthday.next_birthday, { day: 'numeric', month: 'short' })}</div></div>` : '<div class="muted-text" style="font-size:11px">Дни рождения не указаны.</div>'}<div class="roster-chipline"><span>${dashboard.team_count} участников в составе</span></div></div>`;
  return `${trainingBlock}${week}${birthdayBlock}`;
}

function feedView() {
  const dash = state.dashboard || {};
  const actions = state.user?.role === 'admin'
    ? `<button class="secondary-action" data-create="news">${icon('plus')} Новость</button><button class="primary-button compact" data-create="announcements">${icon('plus')} Объявление</button>` : '';
  const news = (dash.news || []);
  const notices = dash.announcements || [];
  const announcementsBlock = notices.length ? `<div class="feed-section-head"><div class="section-title">Важные объявления</div><button class="filter-btn" data-view="announcements">Все объявления ↗</button></div>${notices.slice(0, 2).map(noticeCard).join('')}` : '';
  const newsBlock = news.length ? `<div class="feed-section-head"><div class="section-title">Последние новости</div><button class="filter-btn" data-view="news">Все новости ↗</button></div>${news.map(x => newsCard(x, true)).join('')}` : emptyState('Новостей пока нет', 'Когда администратор опубликует новость, она появится в этом разделе.');
  const eventBlock = (dash.events || []).length ? `<div class="feed-section-head"><div class="section-title">Ближайшие события</div><button class="filter-btn" data-view="calendar">Календарь ↗</button></div><div class="mini-card">${dash.events.slice(0, 3).map(eventRow).join('')}</div>` : '';
  return `${pageHeader('feed', actions)}<div class="feed">${announcementsBlock}${newsBlock}${eventBlock}</div>`;
}

async function calendarView() {
  const month = new Date(state.month.getFullYear(), state.month.getMonth(), 1);
  const data = await api(`/api/events?month=${monthKey(month)}`);
  const events = data.items || [];
  const title = formatDate(month, { month: 'long', year: 'numeric' });
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1).getDay();
  const mondayOffset = (firstDay + 6) % 7;
  const lastDate = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const prevLast = new Date(month.getFullYear(), month.getMonth(), 0).getDate();
  const byDay = new Map();
  for (const event of events) {
    const key = localDateKey(event.start_at);
    if (!byDay.has(key)) byDay.set(key, []);
    byDay.get(key).push(event);
  }
  let cells = '';
  for (let i = 0; i < 42; i++) {
    let day, cellMonth = month.getMonth(), muted = false;
    if (i < mondayOffset) { day = prevLast - mondayOffset + i + 1; cellMonth -= 1; muted = true; }
    else if (i >= mondayOffset + lastDate) { day = i - mondayOffset - lastDate + 1; cellMonth += 1; muted = true; }
    else day = i - mondayOffset + 1;
    const cellDate = new Date(month.getFullYear(), cellMonth, day);
    const key = localDateKey(cellDate);
    const dayEvents = byDay.get(key) || [];
    const today = key === localDateKey(new Date());
    const chips = dayEvents.slice(0, 2).map(ev => `<span class="day-event ${ev.event_type === 'birthday' ? 'birthday' : ev.event_type === 'match' ? 'match' : ev.event_type === 'training' ? 'yellow' : ''}" title="${escapeHtml(ev.title)}">${escapeHtml(ev.title)}</span>`).join('');
    cells += `<div class="day-cell ${muted ? 'muted' : ''} ${today ? 'today' : ''} ${dayEvents.length ? 'has-event' : ''}"><span>${day}</span>${chips}${dayEvents.length > 2 ? `<span class="day-event">+${dayEvents.length - 2} ещё</span>` : ''}</div>`;
  }
  const actions = `<div class="month-nav"><button data-month="-1" aria-label="Предыдущий месяц">‹</button><button data-month="1" aria-label="Следующий месяц">›</button></div>`;
  const list = events.length ? `<div class="calendar-event-list">${events.map(eventRow).join('')}</div>` : emptyState('На этот месяц событий нет', 'Здесь появятся тренировки, соревнования, турниры и важные даты.');
  return `${pageHeader('calendar', state.user?.role === 'admin' ? `<button class="primary-button compact" data-create="events">${icon('plus')} Добавить событие</button>` : '')}<section class="view-panel"><div class="month-top"><strong>${title.charAt(0).toUpperCase() + title.slice(1)}</strong>${actions}</div><div class="calendar-grid">${['ПН','ВТ','СР','ЧТ','ПТ','СБ','ВС'].map(d => `<div class="weekday">${d}</div>`).join('')}${cells}</div></section><section class="view-panel"><div class="panel-toolbar"><h2>События месяца</h2><span class="section-meta">${events.length} записей</span></div>${list}</section>`;
}

async function workoutsView() {
  const data = await api('/api/trainings');
  const items = data.items || [];
  const future = items.filter(x => new Date(x.start_at) >= new Date());
  const body = future.length ? `<div class="view-list">${future.map(x => workoutRow(x)).join('')}</div>` : emptyState('Тренировки не запланированы', 'Администратор добавит занятия в расписание, и они появятся здесь.', state.user?.role === 'admin' ? `<button class="primary-button compact" data-create="trainings">Добавить тренировку</button>` : '');
  return `${pageHeader('workouts', state.user?.role === 'admin' ? `<button class="primary-button compact" data-create="trainings">${icon('plus')} Добавить тренировку</button>` : '')}<section class="view-panel"><div class="panel-toolbar"><h2>Предстоящие тренировки</h2><span class="section-meta">${future.length} занятий</span></div><p class="view-desc">Для каждой тренировки указаны дата, время, место и количество свободных мест.</p>${body}</section>`;
}

async function trainingDetailView() {
  const id = state.selectedTrainingId;
  const data = await api(`/api/trainings/${id}`);
  const item = data.training;
  const participants = item.participants || [];
  const isPast = new Date(item.start_at) < new Date();
  const isFull = item.participants_count >= item.capacity;
  const signupAction = item.is_signed_up
    ? `<button class="small-outline danger" data-cancel-signup="${item.id}">Отменить запись</button>`
    : `<button class="primary-button compact" data-signup="${item.id}" ${isFull || isPast ? 'disabled' : ''}>${isFull ? 'Мест нет' : 'Записаться на тренировку'}</button>`;
  const attendeeBlock = state.user?.role === 'admin' ? `<section class="view-panel"><div class="panel-toolbar"><h2>Записавшиеся участники</h2><span class="section-meta">${participants.length} человек</span></div>${participants.length ? `<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Участник</th><th>Номер</th><th>Позиция</th><th>Электронная почта</th></tr></thead><tbody>${participants.map(p => `<tr><td><strong>${escapeHtml(p.full_name || 'Без имени')}</strong></td><td>${p.jersey_number ?? '—'}</td><td>${escapeHtml(p.position || '—')}</td><td>${escapeHtml(p.email)}</td></tr>`).join('')}</tbody></table></div>` : '<div class="muted-text" style="font-size:11px">Пока никто не записался.</div>'}</section>` : '';
  return `${pageHeader('trainingDetail', `<button class="secondary-action" data-view="workouts">${icon('back')} К расписанию</button>`)}<section class="view-panel"><div class="panel-kicker">ТРЕНИРОВКА №${item.id}</div><h2>${escapeHtml(item.title)}</h2><p class="view-desc">${formatDateTime(item.start_at)}</p><div class="detail-meta"><div class="detail-meta-item"><span>Место проведения</span><strong>${escapeHtml(item.location)}</strong></div><div class="detail-meta-item"><span>Адрес</span><strong>${escapeHtml(item.address || 'Не указан')}</strong></div><div class="detail-meta-item"><span>Окончание</span><strong>${item.end_at ? formatDateTime(item.end_at) : 'Не указано'}</strong></div><div class="detail-meta-item"><span>Участники</span><strong>${item.participants_count} из ${item.capacity}</strong></div></div><p class="post-copy">${escapeHtml(item.description || 'Дополнительная информация отсутствует.')}</p><div class="panel-toolbar"><span class="status-pill ${item.is_signed_up ? 'green' : isFull ? 'red' : 'yellow'}">${item.is_signed_up ? 'Вы записаны' : isFull ? 'Свободных мест нет' : 'Есть свободные места'}</span>${state.user ? signupAction : `<button class="primary-button compact" data-open-auth="login">Войти и записаться</button>`}</div></section>${attendeeBlock}`;
}

async function bookingsView() {
  if (!state.user) return `${pageHeader('bookings')}${emptyState('Нужна авторизация', 'Войдите в систему, чтобы просматривать свои записи на тренировки.', `<button class="primary-button compact" data-open-auth="login">Войти</button>`)}`;
  const data = await api('/api/me/signups');
  const items = data.items || [];
  return `${pageHeader('bookings')}<section class="view-panel"><div class="panel-toolbar"><h2>Мои тренировки</h2><span class="section-meta">${items.length} записей</span></div>${items.length ? `<div class="view-list">${items.map(x => workoutRow(x)).join('')}</div>` : emptyState('У вас пока нет записей', 'Откройте расписание и подтвердите участие в подходящей тренировке.', `<button class="primary-button compact" data-view="workouts">Открыть расписание</button>`)}</section>`;
}

async function newsView() {
  const data = await api('/api/news');
  const items = data.items || [];
  return `${pageHeader('news', state.user?.role === 'admin' ? `<button class="primary-button compact" data-create="news">${icon('plus')} Добавить новость</button>` : '')}<section class="view-panel"><div class="panel-toolbar"><h2>Новости команды</h2><span class="section-meta">${items.length} публикаций</span></div><div class="feed">${items.length ? items.map(x => newsCard(x)).join('') : emptyState('Новостей пока нет', 'Опубликованные новости будут отображаться в этом разделе.')}</div></section>`;
}

async function newsDetailView() {
  const data = await api(`/api/news/${state.selectedNewsId}`);
  const item = data.item;
  return `${pageHeader('newsDetail', `<button class="secondary-action" data-view="news">${icon('back')} К новостям</button>`)}<article class="view-panel"><div class="post-head">${avatar(item.author_name || 'RINK')}<div><div class="post-author">${escapeHtml(item.author_name || 'RINK')}</div><div class="post-subline">${formatDate(item.created_at, { day: 'numeric', month: 'long', year: 'numeric' })}</div></div><div class="post-type blue">${icon('news')}НОВОСТЬ</div></div><h2 style="margin-top:20px">${escapeHtml(item.title)}</h2>${item.summary ? `<p class="view-desc">${escapeHtml(item.summary)}</p>` : ''}${safeImage(item.image_url) ? `<img class="post-image" src="${escapeHtml(safeImage(item.image_url))}" alt="">` : ''}<div class="post-copy">${escapeHtml(item.body).replace(/\n/g, '<br>')}</div>${state.user?.role === 'admin' ? `<div class="modal-actions"><button class="secondary-action" data-edit="news:${item.id}">Изменить новость</button></div>` : ''}</article>`;
}

async function announcementsView() {
  const data = await api('/api/announcements');
  const items = data.items || [];
  return `${pageHeader('announcements', state.user?.role === 'admin' ? `<button class="primary-button compact" data-create="announcements">${icon('plus')} Добавить объявление</button>` : '')}<section class="view-panel"><div class="panel-toolbar"><h2>Объявления для команды</h2><span class="section-meta">${items.length} записей</span></div>${items.length ? items.map(noticeCard).join('') : emptyState('Активных объявлений нет', 'Важные организационные сообщения будут опубликованы здесь.')}</section>`;
}

async function rosterView() {
  const data = await api('/api/team');
  const items = data.items || [];
  const filter = state.rosterSearch.toLocaleLowerCase('ru');
  const filtered = items.filter(x => `${x.full_name} ${x.position} ${x.jersey_number ?? ''}`.toLocaleLowerCase('ru').includes(filter));
  return `${pageHeader('roster', state.user?.role === 'admin' ? `<button class="primary-button compact" data-create="team-members">${icon('plus')} Добавить участника</button>` : '')}<section class="view-panel"><div class="roster-toolbar"><label class="searchbox">${icon('search')}<input id="rosterSearch" type="search" value="${escapeHtml(state.rosterSearch)}" placeholder="Поиск по имени, номеру или позиции"></label><span class="status-pill">${items.length} игроков</span></div>${filtered.length ? `<div class="roster-grid">${filtered.map(x => `<article class="member-card" tabindex="0" role="button" data-open-member="${x.id}">${avatar(x.full_name, x.photo_url)}<span class="member-number">${x.jersey_number == null ? '№ —' : `№ ${x.jersey_number}`}</span><strong>${escapeHtml(x.full_name)}</strong><span>${escapeHtml(x.position || 'Позиция не указана')}</span><span class="member-bio">${escapeHtml(x.bio || 'Участник команды')}</span></article>`).join('')}</div>` : emptyState('Участники не найдены', 'Измените поисковый запрос.')}</section>`;
}

async function memberDetailView() {
  const data = await api(`/api/team/${state.selectedMemberId}`);
  const m = data.item;
  return `${pageHeader('memberDetail', `<button class="secondary-action" data-view="roster">${icon('back')} К составу</button>`)}<section class="view-panel"><div class="member-detail-head">${avatar(m.full_name, m.photo_url)}<div><h2>${escapeHtml(m.full_name)}</h2><p>${escapeHtml(m.position || 'Позиция не указана')}</p></div></div><div class="detail-meta"><div class="detail-meta-item"><span>Игровой номер</span><strong>${m.jersey_number == null ? 'Не указан' : `№ ${m.jersey_number}`}</strong></div><div class="detail-meta-item"><span>Дата рождения</span><strong>${m.birth_date ? formatDate(`${m.birth_date}T12:00:00`, { day: 'numeric', month: 'long', year: 'numeric' }) : 'Не указана'}</strong></div></div><p class="post-copy">${escapeHtml(m.bio || 'Дополнительная информация об участнике не указана.')}</p>${state.user?.role === 'admin' ? `<div class="modal-actions"><button class="secondary-action" data-edit="team-members:${m.id}">Изменить данные участника</button></div>` : ''}</section>`;
}

async function profileView() {
  if (!state.user) return `${pageHeader('profile')}${emptyState('Войдите в RINK', 'Личный профиль доступен после авторизации.', `<button class="primary-button compact" data-open-auth="login">Войти или зарегистрироваться</button>`)}`;
  const data = await api('/api/me');
  const u = data.user;
  return `${pageHeader('profile')}<section class="view-panel"><div class="panel-toolbar"><h2>Данные профиля</h2><span class="status-pill green">Учётная запись активна</span></div><form id="profileForm" class="profile-form">
    <div class="field-wrap"><label class="field-label" for="profileName">Имя и фамилия</label><input id="profileName" class="field-input" name="full_name" maxlength="120" value="${escapeHtml(u.full_name || '')}" required></div>
    <div class="field-wrap"><label class="field-label" for="profileEmail">Электронная почта</label><input id="profileEmail" class="field-input" value="${escapeHtml(u.email)}" disabled><div class="field-help">Электронная почта используется для входа.</div></div>
    <div class="field-wrap"><label class="field-label" for="profilePhone">Телефон</label><input id="profilePhone" class="field-input" name="phone" maxlength="40" value="${escapeHtml(u.phone || '')}" placeholder="Необязательно"></div>
    <div class="field-wrap"><label class="field-label" for="profilePhoto">Ссылка на фотографию</label><input id="profilePhoto" class="field-input" name="avatar_url" maxlength="1000" value="${escapeHtml(u.avatar_url || '')}" placeholder="https://…"></div>
    <div class="field-wrap full"><label class="field-label" for="profileBio">О себе</label><textarea id="profileBio" class="field-textarea" name="bio" maxlength="1000" rows="4">${escapeHtml(u.bio || '')}</textarea></div>
    <div class="field-wrap full"><div class="field-help">Игровой номер, позицию и дату рождения изменяет администратор команды в разделе «Состав команды».</div></div>
    <div class="field-wrap full modal-actions"><button class="modal-primary" type="submit">Сохранить профиль</button></div>
  </form></section><section class="view-panel"><div class="panel-toolbar"><h2>Учётная запись</h2><span class="section-meta">${u.role === 'admin' ? 'Администратор' : 'Участник команды'}</span></div><div class="detail-meta"><div class="detail-meta-item"><span>Роль</span><strong>${u.role === 'admin' ? 'Администратор' : 'Пользователь'}</strong></div><div class="detail-meta-item"><span>Игровой номер</span><strong>${u.jersey_number ?? 'Не назначен'}</strong></div><div class="detail-meta-item"><span>Позиция</span><strong>${escapeHtml(u.position || 'Не указана')}</strong></div><div class="detail-meta-item"><span>Дата рождения</span><strong>${u.birth_date ? formatDate(`${u.birth_date}T12:00:00`, { day: 'numeric', month: 'long', year: 'numeric' }) : 'Не указана'}</strong></div></div></section>`;
}

function moreView() {
  const links = [
    ['bookings', 'check', 'Мои записи', 'Тренировки, на которые вы записаны.'],
    ['news', 'news', 'Новости', 'Соревнования и достижения команды.'],
    ['announcements', 'bell', 'Объявления', 'Важные организационные сообщения.'],
    ['profile', 'user', 'Личный профиль', 'Контактные данные и информация профиля.']
  ];
  if (state.user?.role === 'admin') links.push(['admin', 'settings', 'Панель администратора', 'Управление всеми данными RINK.']);
  return `${pageHeader('more')}<section class="view-panel"><div class="more-grid">${links.map(x => `<button class="more-link" data-view="${x[0]}"><span class="more-icon">${icon(x[1])}</span><span><strong>${x[2]}</strong><small>${x[3]}</small></span></button>`).join('')}</div></section>`;
}

async function adminView() {
  if (state.user?.role !== 'admin') return `${pageHeader('admin')}${emptyState('Нет доступа', 'Административная панель доступна только пользователям с ролью администратора.', `<button class="secondary-action" data-view="feed">Вернуться на главную</button>`)}`;
  const summary = await api('/api/admin/summary');
  const resource = state.adminTab;
  let content = '';
  if (resource === 'overview') {
    content = `<section class="view-panel"><div class="panel-toolbar"><h2>Последние действия</h2><span class="section-meta">Журнал системы</span></div><div class="activity-list">${summary.recent_activity.length ? summary.recent_activity.map(a => `<div class="activity-row"><div class="activity-mark">${icon('check')}</div><div class="activity-copy"><strong>${escapeHtml(a.description)}</strong><small>${escapeHtml(a.actor_name || 'Система')} · ${formatDateTime(a.created_at)}</small></div></div>`).join('') : '<div class="muted-text">Действий пока нет.</div>'}</div></section>`;
  } else {
    const data = await api(`/api/admin/${resource}`);
    state.adminCache[resource] = data.items || [];
    content = adminResourceTable(resource, data.items || []);
  }
  const tabs = [['overview', 'Обзор'], ['trainings', 'Тренировки'], ['news', 'Новости'], ['announcements', 'Объявления'], ['events', 'События'], ['team-members', 'Состав'], ['users', 'Пользователи']];
  const stats = [
    ['Пользователи', summary.users], ['Активные', summary.active_users], ['Тренировки', summary.trainings], ['Участники', summary.team_members]
  ];
  return `${pageHeader('admin')}<section class="view-panel"><div class="admin-stats">${stats.map(s => `<div class="admin-stat"><span>${s[0]}</span><strong>${s[1]}</strong></div>`).join('')}</div><div class="admin-tabs">${tabs.map(t => `<button class="admin-tab ${resource === t[0] ? 'active' : ''}" data-admin-tab="${t[0]}">${t[1]}</button>`).join('')}</div>${content}</section>`;
}

function adminResourceTable(resource, items) {
  const title = RESOURCE_TITLES[resource];
  const canCreate = resource !== 'users';
  const create = canCreate ? `<button class="primary-button compact" data-create="${resource}">${icon('plus')} Добавить</button>` : '';
  let rows = '';
  if (resource === 'trainings') rows = items.map(x => `<tr><td><strong>${escapeHtml(x.title)}</strong><small>${escapeHtml(x.location)} · ${formatDateTime(x.start_at)}</small></td><td>${x.participants_count}/${x.capacity}</td><td><span class="status-pill ${x.status === 'cancelled' ? 'red' : 'green'}">${x.status === 'cancelled' ? 'Отменена' : 'Запланирована'}</span></td><td><div class="table-actions"><button class="table-action" data-participants="${x.id}">Список участников</button><button class="table-action" data-edit="trainings:${x.id}">Изменить</button><button class="table-action danger" data-delete="trainings:${x.id}">Удалить</button></div></td></tr>`).join('');
  if (resource === 'news') rows = items.map(x => `<tr><td><strong>${escapeHtml(x.title)}</strong><small>${formatDate(x.created_at, { day: 'numeric', month: 'long', year: 'numeric' })}</small></td><td><span class="status-pill ${x.is_published ? 'green' : 'yellow'}">${x.is_published ? 'Опубликована' : 'Черновик'}</span></td><td><div class="table-actions"><button class="table-action" data-edit="news:${x.id}">Изменить</button><button class="table-action danger" data-delete="news:${x.id}">Удалить</button></div></td></tr>`).join('');
  if (resource === 'announcements') rows = items.map(x => `<tr><td><strong>${escapeHtml(x.title)}</strong><small>${formatDate(x.created_at, { day: 'numeric', month: 'long', year: 'numeric' })}</small></td><td><span class="status-pill ${x.priority === 'urgent' ? 'red' : x.priority === 'important' ? 'yellow' : ''}">${x.priority === 'urgent' ? 'Срочное' : x.priority === 'important' ? 'Важное' : 'Обычное'}</span></td><td><span class="status-pill ${x.is_active ? 'green' : 'red'}">${x.is_active ? 'Активно' : 'Скрыто'}</span></td><td><div class="table-actions"><button class="table-action" data-edit="announcements:${x.id}">Изменить</button><button class="table-action danger" data-delete="announcements:${x.id}">Удалить</button></div></td></tr>`).join('');
  if (resource === 'events') rows = items.map(x => `<tr><td><strong>${escapeHtml(x.title)}</strong><small>${formatDateTime(x.start_at)} · ${escapeHtml(x.location || 'Место не указано')}</small></td><td>${eventTypeLabel(x.event_type)}</td><td><div class="table-actions"><button class="table-action" data-edit="events:${x.id}">Изменить</button><button class="table-action danger" data-delete="events:${x.id}">Удалить</button></div></td></tr>`).join('');
  if (resource === 'team-members') rows = items.map(x => `<tr><td><strong>${escapeHtml(x.full_name)}</strong><small>${x.user_id ? 'Есть учётная запись' : 'Без учётной записи'}</small></td><td>${x.jersey_number ?? '—'}</td><td>${escapeHtml(x.position || '—')}</td><td><span class="status-pill ${x.is_active ? 'green' : 'red'}">${x.is_active ? 'В составе' : 'Неактивен'}</span></td><td><div class="table-actions"><button class="table-action" data-edit="team-members:${x.id}">Изменить</button><button class="table-action danger" data-delete="team-members:${x.id}">Удалить</button></div></td></tr>`).join('');
  if (resource === 'users') rows = items.map(x => `<tr><td><strong>${escapeHtml(x.full_name || 'Без имени')}</strong><small>${escapeHtml(x.email)}</small></td><td><span class="status-pill ${x.role === 'admin' ? 'yellow' : ''}">${x.role === 'admin' ? 'Администратор' : 'Пользователь'}</span></td><td><span class="status-pill ${x.is_active ? 'green' : 'red'}">${x.is_active ? 'Активен' : 'Отключён'}</span></td><td><div class="table-actions"><button class="table-action" data-user-role="${x.id}" data-role="${x.role === 'admin' ? 'user' : 'admin'}">${x.role === 'admin' ? 'Снять права' : 'Сделать админом'}</button><button class="table-action" data-user-active="${x.id}" data-active="${x.is_active ? '0' : '1'}">${x.is_active ? 'Отключить' : 'Включить'}</button><button class="table-action danger" data-delete-user="${x.id}">Удалить</button></div></td></tr>`).join('');

  const colSpan = resource === 'trainings' || resource === 'team-members' || resource === 'users' || resource === 'announcements' ? 4 : 3;
  const headers = {
    trainings: ['Тренировка', 'Записи', 'Статус', 'Действия'],
    news: ['Новость', 'Публикация', 'Действия'],
    announcements: ['Объявление', 'Важность', 'Статус', 'Действия'],
    events: ['Событие', 'Тип', 'Действия'],
    'team-members': ['Участник', 'Номер', 'Позиция', 'Статус', 'Действия'],
    users: ['Пользователь', 'Роль', 'Доступ', 'Действия']
  }[resource];
  const realSpan = headers.length;
  return `<div class="panel-toolbar"><h2>${title}</h2><div class="panel-toolbar-actions">${create}</div></div><div class="admin-table-wrap"><table class="admin-table"><thead><tr>${headers.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows || `<tr><td colspan="${realSpan}" class="muted-text">Записей пока нет.</td></tr>`}</tbody></table></div>`;
}

async function adminParticipantsView() {
  if (state.user?.role !== 'admin') throw new Error('Недостаточно прав.');
  const data = await api(`/api/admin/trainings/${state.selectedTrainingId}/signups`);
  const rows = data.participants || [];
  return `${pageHeader('adminParticipants', `<button class="secondary-action" data-view="admin">${icon('back')} К управлению</button>`)}<section class="view-panel"><div class="panel-toolbar"><h2>${escapeHtml(data.training.title)}</h2><span class="status-pill green">${rows.length} участников</span></div>${rows.length ? `<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Участник</th><th>Номер</th><th>Позиция</th><th>Электронная почта</th><th>Дата записи</th></tr></thead><tbody>${rows.map(p => `<tr><td><strong>${escapeHtml(p.full_name || 'Без имени')}</strong></td><td>${p.jersey_number ?? '—'}</td><td>${escapeHtml(p.position || '—')}</td><td>${escapeHtml(p.email)}</td><td>${formatDateTime(p.created_at)}</td></tr>`).join('')}</tbody></table></div>` : emptyState('Пока нет записавшихся', 'Когда участники подтвердят участие, список появится здесь.')}</section>`;
}

async function render() {
  const seq = ++state.renderSeq;
  updateIdentity();
  const page = PAGES[state.view] || PAGES.feed;
  document.getElementById('breadcrumbCurrent').textContent = page[0];
  document.querySelectorAll('[data-view]').forEach(node => node.classList.toggle('active', node.dataset.view === state.view));
  const main = document.getElementById('mainColumn');
  const side = document.getElementById('rightColumn');
  main.innerHTML = `<div class="view-panel"><div class="muted-text">Загрузка…</div></div>`;
  try {
    state.dashboard = await api('/api/dashboard').catch(() => null);
    if (seq !== state.renderSeq) return;
    let html;
    switch (state.view) {
      case 'calendar': html = await calendarView(); break;
      case 'workouts': html = await workoutsView(); break;
      case 'trainingDetail': html = await trainingDetailView(); break;
      case 'bookings': html = await bookingsView(); break;
      case 'news': html = await newsView(); break;
      case 'newsDetail': html = await newsDetailView(); break;
      case 'announcements': html = await announcementsView(); break;
      case 'roster': html = await rosterView(); break;
      case 'memberDetail': html = await memberDetailView(); break;
      case 'profile': html = await profileView(); break;
      case 'admin': html = await adminView(); break;
      case 'adminParticipants': html = await adminParticipantsView(); break;
      case 'more': html = moreView(); break;
      default: html = feedView(); break;
    }
    if (seq !== state.renderSeq) return;
    main.innerHTML = html;
    side.innerHTML = state.dashboard && !['admin', 'adminParticipants', 'profile'].includes(state.view) ? rightColumn(state.dashboard) : '';
  } catch (error) {
    if (seq !== state.renderSeq) return;
    main.innerHTML = `${pageHeader()}<div class="view-panel"><div class="empty-state"><div class="empty-symbol">${icon('bell')}</div><strong>Не удалось загрузить данные</strong><p>${escapeHtml(error.message)}</p><button class="secondary-action" id="retryRender">Повторить</button></div></div>`;
    side.innerHTML = '';
  }
}

function authOpen(mode = 'login') {
  state.authMode = mode;
  updateAuthModal();
  openModal('authModal');
  setTimeout(() => document.getElementById('authEmail').focus(), 50);
}
function updateAuthModal() {
  const isRegister = state.authMode === 'register';
  document.getElementById('authModalTitle').textContent = isRegister ? 'Регистрация в RINK' : 'Вход в RINK';
  document.getElementById('authModalIntro').textContent = isRegister ? 'Создайте учётную запись участника команды.' : 'Используйте учётную запись участника команды.';
  document.getElementById('authNameField').hidden = !isRegister;
  document.getElementById('authFullName').required = isRegister;
  document.getElementById('authPassword').autocomplete = isRegister ? 'new-password' : 'current-password';
  document.getElementById('authSubmit').textContent = isRegister ? 'Зарегистрироваться' : 'Войти';
  document.querySelectorAll('[data-auth-mode]').forEach(node => node.classList.toggle('active', node.dataset.authMode === state.authMode));
}

const EDITOR_FIELDS = {
  trainings: [
    ['title', 'Название тренировки', 'text', true, true], ['start_at', 'Дата и время начала', 'datetime-local', true, false],
    ['end_at', 'Дата и время окончания', 'datetime-local', false, false], ['location', 'Место проведения', 'text', true, false],
    ['address', 'Адрес', 'text', false, false], ['capacity', 'Максимум участников', 'number', true, false],
    ['description', 'Дополнительная информация', 'textarea', false, true]
  ],
  news: [
    ['title', 'Заголовок новости', 'text', true, true], ['summary', 'Краткое описание', 'textarea', false, true],
    ['body', 'Текст новости', 'textarea', true, true], ['image_url', 'Ссылка на изображение', 'url', false, true],
    ['is_published', 'Опубликовать новость', 'checkbox', false, true]
  ],
  announcements: [
    ['title', 'Заголовок объявления', 'text', true, true], ['body', 'Текст объявления', 'textarea', true, true],
    ['priority', 'Важность', 'select', true, false, [['normal','Обычное'],['important','Важное'],['urgent','Срочное']]],
    ['is_active', 'Показывать участникам', 'checkbox', false, true]
  ],
  events: [
    ['title', 'Название события', 'text', true, true], ['event_type', 'Тип события', 'select', true, false, [['team','Командное мероприятие'],['match','Соревнование / игра'],['tournament','Турнир'],['other','Другое']]],
    ['start_at', 'Дата и время начала', 'datetime-local', true, false], ['end_at', 'Дата и время окончания', 'datetime-local', false, false],
    ['location', 'Место проведения', 'text', false, false], ['description', 'Описание', 'textarea', false, true]
  ],
  'team-members': [
    ['full_name', 'Имя и фамилия', 'text', true, true], ['jersey_number', 'Игровой номер', 'number', false, false],
    ['position', 'Позиция', 'text', false, false], ['birth_date', 'Дата рождения', 'date', false, false],
    ['photo_url', 'Ссылка на фотографию', 'url', false, true], ['bio', 'Дополнительная информация', 'textarea', false, true],
    ['is_active', 'Участник входит в состав', 'checkbox', false, true]
  ]
};

function openEditor(resource, item = null) {
  if (state.user?.role !== 'admin') return toast('Недостаточно прав.');
  const fields = EDITOR_FIELDS[resource];
  if (!fields) return;
  state.editor = { resource, id: item?.id || null };
  document.getElementById('editorTitle').textContent = `${item ? 'Изменить' : 'Добавить'}: ${RESOURCE_TITLES[resource]}`;
  document.getElementById('editorIntro').textContent = item ? 'Измените необходимые поля и сохраните запись.' : 'Новая запись появится в соответствующем разделе после сохранения.';
  document.getElementById('editorFields').innerHTML = fields.map(field => {
    const [name, label, type, required, full, options] = field;
    let value = item?.[name];
    if (type === 'datetime-local') value = toLocalDateTimeInput(value);
    if (value === undefined || value === null) {
      if (name === 'capacity') value = 20;
      else if (name === 'is_published' || name === 'is_active') value = true;
      else if (name === 'priority') value = 'normal';
      else if (name === 'event_type') value = 'team';
      else value = '';
    }
    if (type === 'checkbox') return `<label class="checkbox-field field-wrap ${full ? 'full' : ''}"><input type="checkbox" name="${name}" ${value ? 'checked' : ''}>${label}</label>`;
    if (type === 'textarea') return `<div class="field-wrap ${full ? 'full' : ''}"><label class="field-label" for="edit_${name}">${label}${required ? ' *' : ''}</label><textarea id="edit_${name}" class="field-textarea" name="${name}" rows="4" ${required ? 'required' : ''}>${escapeHtml(value)}</textarea></div>`;
    if (type === 'select') return `<div class="field-wrap ${full ? 'full' : ''}"><label class="field-label" for="edit_${name}">${label}${required ? ' *' : ''}</label><select id="edit_${name}" class="field-select" name="${name}" ${required ? 'required' : ''}>${options.map(o => `<option value="${o[0]}" ${value === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></div>`;
    return `<div class="field-wrap ${full ? 'full' : ''}"><label class="field-label" for="edit_${name}">${label}${required ? ' *' : ''}</label><input id="edit_${name}" class="field-input" name="${name}" type="${type}" value="${escapeHtml(value)}" ${required ? 'required' : ''} ${type === 'number' ? 'min="0" max="500"' : ''}></div>`;
  }).join('');
  openModal('editorModal');
}

async function saveEditor(form) {
  if (!state.editor) return;
  const { resource, id } = state.editor;
  const body = {};
  for (const [key, value] of new FormData(form).entries()) body[key] = value;
  form.querySelectorAll('input[type="checkbox"]').forEach(input => body[input.name] = input.checked);
  for (const field of ['capacity', 'jersey_number']) if (body[field] !== undefined && body[field] !== '') body[field] = Number(body[field]);
  for (const field of ['start_at', 'end_at']) if (body[field]) body[field] = new Date(body[field]).toISOString();
  await api(`/api/admin/${resource}${id ? `/${id}` : ''}`, { method: id ? 'PATCH' : 'POST', body: JSON.stringify(body) });
  closeModal('editorModal');
  state.editor = null;
  delete state.adminCache[resource];
  toast(id ? 'Изменения сохранены.' : 'Запись добавлена.');
  await render();
}

async function submitAuth(form) {
  const body = Object.fromEntries(new FormData(form).entries());
  const isRegister = state.authMode === 'register';
  const result = await api(isRegister ? '/api/auth/register' : '/api/auth/login', { method: 'POST', body: JSON.stringify(body) });
  state.user = result.user;
  closeModal('authModal');
  form.reset();
  toast(isRegister ? 'Регистрация выполнена.' : 'Вы вошли в RINK.');
  await render();
}

async function submitProfile(form) {
  if (!state.user) return authOpen('login');
  const body = Object.fromEntries(new FormData(form).entries());
  const result = await api('/api/profile', { method: 'PATCH', body: JSON.stringify(body) });
  state.user = result.user;
  toast('Профиль сохранён.');
  await render();
}

async function signUp(id, cancel = false) {
  if (!state.user) return authOpen('login');
  const path = `/api/trainings/${id}/signup`;
  const result = await api(path, { method: cancel ? 'DELETE' : 'POST' });
  toast(result.message);
  await render();
}

async function removeRecord(resource, id) {
  if (!confirm('Удалить выбранную запись? Это действие нельзя отменить.')) return;
  await api(`/api/admin/${resource}/${id}`, { method: 'DELETE' });
  toast('Запись удалена.');
  await render();
}

async function adminUserPatch(id, patch) {
  await api(`/api/admin/users/${id}`, { method: 'PATCH', body: JSON.stringify(patch) });
  toast('Права доступа обновлены.');
  await render();
}

async function deleteUser(id) {
  if (!confirm('Удалить учётную запись пользователя? Связанные записи на тренировки также будут удалены.')) return;
  await api(`/api/admin/users/${id}`, { method: 'DELETE' });
  toast('Пользователь удалён.');
  await render();
}

async function logout() {
  await api('/api/auth/logout', { method: 'POST' });
  state.user = null;
  state.view = 'feed';
  toast('Вы вышли из системы.');
  await render();
}

async function clickHandler(event) {
  const target = event.target.closest('button, [data-open-news], [data-open-member], [data-open-training], .member-card, article[data-open-news]');
  if (!target) return;
  if (target.dataset.close) { closeModal(target.dataset.close); return; }
  if (target.dataset.view) { setView(target.dataset.view); return; }
  if (target.dataset.month) { state.month = new Date(state.month.getFullYear(), state.month.getMonth() + Number(target.dataset.month), 1); render(); return; }
  if (target.dataset.authMode) { state.authMode = target.dataset.authMode; updateAuthModal(); return; }
  if (target.dataset.openAuth !== undefined) { authOpen(target.dataset.openAuth || 'login'); return; }
  if (target.id === 'topAuthButton' || target.id === 'sidebarAuthButton') { state.user ? logout().catch(e => toast(e.message)) : authOpen('login'); return; }
  if (target.id === 'retryRender') { render(); return; }
  if (target.dataset.openTraining) { setView('trainingDetail', target.dataset.openTraining); return; }
  if (target.dataset.openNews) { setView('newsDetail', target.dataset.openNews); return; }
  if (target.dataset.openMember) { setView('memberDetail', target.dataset.openMember); return; }
  if (target.dataset.signup) { signUp(target.dataset.signup, false).catch(e => toast(e.message)); return; }
  if (target.dataset.cancelSignup) { signUp(target.dataset.cancelSignup, true).catch(e => toast(e.message)); return; }
  if (target.dataset.create) { openEditor(target.dataset.create); return; }
  if (target.dataset.edit) {
    const [resource, id] = target.dataset.edit.split(':');
    const item = (state.adminCache[resource] || []).find(x => String(x.id) === id);
    if (item) openEditor(resource, item);
    else if (resource === 'news' || resource === 'team-members') {
      const endpoint = resource === 'news' ? `/api/news/${id}` : `/api/team/${id}`;
      api(endpoint).then(d => openEditor(resource, d.item)).catch(e => toast(e.message));
    } else toast('Обновите список записей и повторите попытку.');
    return;
  }
  if (target.dataset.delete) {
    const [resource, id] = target.dataset.delete.split(':');
    removeRecord(resource, id).catch(e => toast(e.message));
    return;
  }
  if (target.dataset.participants) { setView('adminParticipants', target.dataset.participants); return; }
  if (target.dataset.adminTab) { state.adminTab = target.dataset.adminTab; render(); return; }
  if (target.dataset.userRole) { adminUserPatch(target.dataset.userRole, { role: target.dataset.role }).catch(e => toast(e.message)); return; }
  if (target.dataset.userActive) { adminUserPatch(target.dataset.userActive, { is_active: target.dataset.active === '1' }).catch(e => toast(e.message)); return; }
  if (target.dataset.deleteUser) { deleteUser(target.dataset.deleteUser).catch(e => toast(e.message)); return; }
  if (target.id === 'copyInvite') {
    const invite = `${location.origin}/`;
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(invite).then(() => toast('Адрес сайта скопирован.')).catch(() => toast(invite));
    else toast(invite);
    return;
  }
  if (target.classList.contains('member-card') && target.dataset.openMember) { setView('memberDetail', target.dataset.openMember); return; }
}

document.addEventListener('click', event => { clickHandler(event).catch(error => toast(error.message)); });
document.addEventListener('submit', event => {
  if (event.target.id === 'authForm') {
    event.preventDefault();
    submitAuth(event.target).catch(error => toast(error.message));
  } else if (event.target.id === 'editorForm') {
    event.preventDefault();
    saveEditor(event.target).catch(error => toast(error.message));
  } else if (event.target.id === 'profileForm') {
    event.preventDefault();
    submitProfile(event.target).catch(error => toast(error.message));
  }
});
document.addEventListener('input', event => {
  if (event.target.id === 'rosterSearch') {
    state.rosterSearch = event.target.value;
    const cursor = event.target.selectionStart;
    const oldFocus = event.target;
    const cards = document.querySelector('.roster-grid');
    if (!cards) return;
    const allCards = [...cards.querySelectorAll('.member-card')];
    const term = state.rosterSearch.toLocaleLowerCase('ru');
    allCards.forEach(card => { card.hidden = !card.textContent.toLocaleLowerCase('ru').includes(term); });
    const count = allCards.filter(card => !card.hidden).length;
    const counter = document.querySelector('.roster-toolbar .status-pill');
    if (counter) counter.textContent = `${count} найдено`;
    oldFocus.setSelectionRange(cursor, cursor);
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') document.querySelectorAll('.modal-backdrop.open').forEach(node => node.classList.remove('open'));
  if (event.key === 'Enter' && event.target.matches('[data-open-news], .member-card')) event.target.click();
});
document.querySelectorAll('.modal-backdrop').forEach(backdrop => backdrop.addEventListener('click', event => {
  if (event.target === backdrop) backdrop.classList.remove('open');
}));

async function initialize() {
  try {
    const response = await api('/api/me');
    state.user = response.user;
  } catch (error) {
    toast(error.message);
  }
  await render();
}

initialize();
