/*
Bu dosya, projedeki "user.js" JavaScript kodunun nasıl çalıştığını
basit, adım adım ve örnekli olarak açıklamak için hazırlandı.

Amacım, gerçek uygulama kodunu bozmadan senin için bir öğrenme rehberi
sunmak.
*/

// 1) Uygulamanın merkezî hafızası: state
// --------------------------------------
// "state" değişkeni, uygulamanın çalışması için gereken tüm bilgileri
// bir arada tutar. Bu sayede her fonksiyon aynı veri kümesi üzerinde
// çalışır.
//
// user.js içinde state şu şekilde tanımlanır:
/*
const state = {
  users: [],
  currentUser: null,
  events: [],
  selectedMonth: null,
  selectedYear: null,
  filteredEvents: [],
  activeEventId: null,
  filters: {
    search: '',
    category: 'all',
    status: 'all',
    date: '',
  },
  theme: 'light',
};
*/
//
// Yani burada hem kullanıcı verisi hem de ekranda hangi ayın gösterildiği,
// hangi filtrelerin kullanıldığı ve hangi etkinliğin düzenlendiği saklanır.

// 2) LocalStorage: tarayıcının kalıcı hafızası
// --------------------------------------------
// Tarayıcı sekmesi kapansa bile verilerin kaybolmaması için
// localStorage kullanılır. user.js içinde üç farklı anahtar var:
// - 'calendar_users': tüm kayıtlı kullanıcılar
// - 'calendar_current_user': şu anda aktif kullanıcı id'si
// - 'events_user_<kullanici_id>': o kullanıcıya ait etkinlikler
//
// Örnek kaydetme:
/*
localStorage.setItem('calendar_users', JSON.stringify(state.users));
*/
//
// Örnek okuma:
/*
const usersJson = localStorage.getItem('calendar_users') || '[]';
state.users = JSON.parse(usersJson);
*/

// 3) Kullanıcı yönetimi
// ----------------------
// Aşağıdaki üç fonksiyon, kimlik doğrulama için temel işlemleri yapar.
//
// registerUser(name, email, password)
//   - e-postayı normalize eder
//   - gerekli alanların dolu olduğunu kontrol eder
//   - eğer aynı e-posta varsa hata döner
//   - yeni kullanıcıyı state.users içine ekler
//   - kullanıcı listesini localStorage'a kaydeder
//
// loginUser(email, password)
//   - e-posta ve şifreyi kontrol eder
//   - eşleşen kullanıcı varsa onu state.currentUser yapar
//   - aktif kullanıcıyı localStorage'a kaydeder
//
// logoutUser()
//   - state.currentUser'ı null yapar
//   - localStorage'tan aktif kullanıcı kaydını siler
//
/*
function registerUser(name, email, password) {
  const normalizedEmail = email.trim().toLowerCase();
  if (!name.trim() || !normalizedEmail || !password) {
    return { success: false, message: 'Lütfen tüm alanları doldurun.' };
  }
  if (state.users.some(user => user.email === normalizedEmail)) {
    return { success: false, message: 'Bu e-posta zaten kayıtlı.' };
  }
  const newUser = {
    id: generateUserId(),
    name: name.trim(),
    email: normalizedEmail,
    password,
    createdAt: new Date().toISOString(),
  };
  state.users.push(newUser);
  saveUsers();
  return { success: true, message: 'Kayıt başarılı. Şimdi giriş yapabilirsiniz.' };
}
*/

/*
function loginUser(email, password) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = state.users.find(item => item.email === normalizedEmail && item.password === password);
  if (!user) {
    return { success: false, message: 'Geçersiz e-posta veya şifre.' };
  }
  state.currentUser = user;
  saveCurrentUser();
  return { success: true, message: 'Giriş başarılı.' };
}
*/

/*
function logoutUser() {
  state.currentUser = null;
  saveCurrentUser();
}
*/

// 4) Etkinlik yönetimi (CRUD)
// ---------------------------
// Bu uygulama, her kullanıcı için kendi etkinlik listesini saklar.
// createEvent() -> yeni etkinlik ekler
// updateEvent() -> var olan etkinliği günceller
// deleteEvent() -> etkinliği siler
// getFilteredEvents() -> ekranda filtrelenmiş listeyi oluşturur
//
// Etkinlik nesnesi aşağıdaki gibi görünür:
/*
{
  id: 'event_123',
  title: 'Proje sunumu',
  category: 'Eğitim',
  date: '2026-07-14',
  time: '15:00',
  description: 'Sunum odası 3',
  completed: false,
  createdAt: '2026-07-10T12:00:00.000Z',
}
*/

/*
function createEvent(eventData) {
  const newEvent = {
    id: generateEventId(),
    title: eventData.title.trim(),
    category: eventData.category,
    date: eventData.date,
    time: eventData.time,
    description: eventData.description.trim(),
    completed: !!eventData.completed,
    createdAt: new Date().toISOString(),
  };
  state.events.push(newEvent);
  saveEvents();
  return newEvent;
}
*/

/*
function updateEvent(eventId, eventData) {
  const eventIndex = state.events.findIndex(event => event.id === eventId);
  if (eventIndex < 0) return null;
  state.events[eventIndex] = {
    ...state.events[eventIndex],
    title: eventData.title.trim(),
    category: eventData.category,
    date: eventData.date,
    time: eventData.time,
    description: eventData.description.trim(),
    completed: !!eventData.completed,
  };
  saveEvents();
  return state.events[eventIndex];
}
*/

/*
function deleteEvent(eventId) {
  state.events = state.events.filter(event => event.id !== eventId);
  saveEvents();
}
*/

// 5) Filtreleme nasıl çalışır?
// -----------------------------
// Kullanıcı ekranda arama veya kategori seçerse, uygulama önce
// state.filters değerini günceller. Sonra getFilteredEvents() çağrılır.
//
// Bu fonksiyon tüm etkinlikleri kontrol eder ve her filtreyi ayrı ayrı sınar.
/*
function getFilteredEvents() {
  return state.events.filter(event => {
    const matchesSearch = state.filters.search.trim().length === 0 ||
      event.title.toLowerCase().includes(state.filters.search.toLowerCase()) ||
      event.category.toLowerCase().includes(state.filters.search.toLowerCase()) ||
      event.description.toLowerCase().includes(state.filters.search.toLowerCase());

    const matchesCategory = state.filters.category === 'all' || event.category === state.filters.category;
    const matchesStatus = state.filters.status === 'all' ||
      (state.filters.status === 'completed' ? event.completed : !event.completed);
    const matchesDate = state.filters.date === '' || event.date === state.filters.date;

    return matchesSearch && matchesCategory && matchesStatus && matchesDate;
  });
}
*/

// 6) Takvim hesaplaması
// ----------------------
// Takvimde ayın hangi günlerle başladığını ve boş hücreleri
// doğru şekilde göstermek için getCalendarGrid() kullanılır.
//
// Örnek:
//  1 Temmuz Perşembe ise, Pazartesi-Salı-Çarşamba için boş hücre
//  ekleriz. Sonra 1'den 31'e kadar tarihleri dizide tutarız.
/*
function getCalendarGrid(year, month) {
  const firstDay = new Date(year, month, 1);
  const firstWeekday = firstDay.getDay() === 0 ? 7 : firstDay.getDay();
  const offset = firstWeekday - 1;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days = [];
  for (let i = 0; i < offset; i += 1) {
    days.push(null);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    days.push(new Date(year, month, day));
  }
  while (days.length % 7 !== 0) {
    days.push(null);
  }
  return days;
}
*/

/*
function renderCalendar() {
  const calendarGrid = document.getElementById('calendar-grid');
  const monthLabel = document.getElementById('month-label');
  const today = getToday();
  monthLabel.textContent = `${getMonthName(state.selectedMonth)} ${state.selectedYear}`;
  calendarGrid.innerHTML = '';

  const dayNames = ['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'];
  dayNames.forEach(name => {
    const header = document.createElement('div');
    header.className = 'calendar-day empty';
    header.innerHTML = `<strong style="opacity:.65">${name}</strong>`;
    calendarGrid.appendChild(header);
  });

  const days = getCalendarGrid(state.selectedYear, state.selectedMonth);
  days.forEach(date => {
    const cell = document.createElement('div');
    if (!date) {
      cell.className = 'calendar-day empty';
      calendarGrid.appendChild(cell);
      return;
    }
    const cellEvents = getEventsForDate(date);
    const isToday = isSameDate(date, today);
    cell.className = `calendar-day${isToday ? ' today' : ''}`;
    const dayHeading = document.createElement('h3');
    dayHeading.innerHTML = `<span>${date.getDate()}</span><span class="date-dot">${date.getDate()}</span>`;
    cell.appendChild(dayHeading);
    const badgeWrap = document.createElement('div');
    badgeWrap.className = 'event-badges';
    cellEvents.slice(0, 3).forEach(event => {
      const badge = document.createElement('span');
      badge.className = 'event-chip';
      badge.textContent = event.title;
      badgeWrap.appendChild(badge);
    });
    if (cellEvents.length > 3) {
      const moreBadge = document.createElement('span');
      moreBadge.className = 'event-chip';
      moreBadge.textContent = `+${cellEvents.length - 3} daha`;
      badgeWrap.appendChild(moreBadge);
    }
    cell.appendChild(badgeWrap);
    calendarGrid.appendChild(cell);
  });
}
*/

// 7) Dashboard ve çizim
// ----------------------
// renderCategoryChart(), getStats() ve updateStats() birlikte çalışır.
// getStats() önce sayıları hesaplar:
// - toplam etkinlik
// - tamamlanan
// - bekleyen
// - bu hafta yapılacaklar
// - kategori bazlı sayılar
//
// Sonra renderCategoryChart() bu kategori sayılarını alır ve canvas'a
// pasta grafiği çizer.
//
// Canvas çizimi için dpr (device pixel ratio) kullanma nedeni:
// yüksek DPI ekranlarda çizgi/şekil bulanık görünmesin diye gerçek
// piksel boyutunu hesaplamaktır.

/*
function getStats() {
  const total = state.events.length;
  const completed = state.events.filter(event => event.completed).length;
  const pending = total - completed;
  const today = getToday();
  const weekRange = getWeekRange(today);
  const thisWeekCount = state.events.filter(event => {
    const eventDate = new Date(event.date + 'T00:00');
    return eventDate >= weekRange.start && eventDate <= weekRange.end && !event.completed;
  }).length;
  const categoryCounts = categories.reduce((acc, cat) => ({ ...acc, [cat]: 0 }), {});
  state.events.forEach(event => {
    if (categoryCounts[event.category] !== undefined) {
      categoryCounts[event.category] += 1;
    }
  });
  return { total, completed, pending, thisWeekCount, categoryCounts };
}
*/

/*
function renderCategoryChart() {
  const canvas = document.getElementById('category-chart');
  const legend = document.getElementById('chart-legend');
  const ctx = canvas.getContext('2d');
  const { categoryCounts } = getStats();
  const counts = categories.map(cat => categoryCounts[cat] || 0);
  const total = counts.reduce((sum, value) => sum + value, 0);
  const colors = ['#4338ca','#2563eb','#22c55e','#f97316','#a855f7'];
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth * dpr;
  const height = canvas.clientHeight * dpr;
  canvas.width = width;
  canvas.height = height;
  ctx.clearRect(0, 0, width, height);
  ctx.translate(width / 2, height / 2);
  const radius = Math.min(width, height) * 0.32;
  let startAngle = -Math.PI / 2;
  legend.innerHTML = '';
  if (total === 0) {
    ctx.fillStyle = 'var(--muted)';
    ctx.font = `${16 * dpr}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('Etkinlik yok', 0, 0);
    return;
  }
  counts.forEach((count, index) => {
    if (count === 0) return;
    const sliceAngle = (count / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.arc(0,0,radius,startAngle,startAngle+sliceAngle);
    ctx.closePath();
    ctx.fillStyle = colors[index];
    ctx.fill();
    startAngle += sliceAngle;
    const legendItem = document.createElement('div');
    legendItem.className = 'legend-item';
    const dot = document.createElement('span');
    dot.className = 'legend-dot';
    dot.style.background = colors[index];
    legendItem.append(dot, document.createTextNode(`${categories[index]} (${count})`));
    legend.appendChild(legendItem);
  });
}
*/

// 8) Uygulama açılırken neler olur?
// --------------------------------
// user.js'nin en sonunda loadState() çağrısı vardır.
// Bu sayede kayıtlı kullanıcılar, aktif kullanıcı ve tema yüklenir.
//
// Ardından sayfanın hangi sayfa olduğu kontrol edilir:
// - eğer .app-page varsa ana uygulama çalışır
// - eğer login-form varsa giriş/kayıt formu çalışır

/*
loadState();
if (document.body.classList.contains('app-page')) {
  attachAppBehavior();
} else if (document.getElementById('login-form')) {
  initAuthBehavior();
}
*/

// 9) Öğrenmek için en iyi sırayla incele
// --------------------------------------
// 1. loadState() ile LocalStorage'tan verilerin nasıl alındığını gör.
// 2. initAuthBehavior() ile login/register formu bağlantısını incele.
// 3. registerUser() ve loginUser() fonksiyonlarına bak.
// 4. attachAppBehavior() içinde uygulamanın ana akışını takip et.
// 5. createEvent() ve updateEvent() ile etkinlik verisini güncelle.
// 6. getFilteredEvents() ile filtreleme mantığını anla.
// 7. renderCalendar() ile takvim hücrelerinin nasıl çizildiğini gör.
// 8. renderCategoryChart() ile canvas grafik oluşturmayı incele.

// 10) Hangi bölümü daha derin öğrenmek istersin?
// ----------------------------------------------
// - Auth (giriş/kayıt)
// - UX: form gönderme ve resetleme
// - State yönetimi ve LocalStorage
// - Takvim hesaplaması
// - Canvas grafiği
// - Filtreleme ve sıralama

// Eğer istersen, şimdi seçtiğin bir fonksiyonu örnekleyebilirim.
// Mesela: "createEvent() adım adım açıkla" veya "renderCalendar() nasıl çalışıyor?"
