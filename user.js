const STORAGE_USERS_KEY = 'calendar_users';
const STORAGE_CURRENT_USER_KEY = 'calendar_current_user';
const EVENT_KEY_PREFIX = 'events_user_';

const categories = ['Eğitim', 'Spor', 'Toplantı', 'Eğlence', 'Kişisel'];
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

function loadState() {
    const usersJson = localStorage.getItem(STORAGE_USERS_KEY) || '[]';
    try {
        state.users = JSON.parse(usersJson);
    } catch (error) {
        state.users = [];
    }
    const currentUserId = localStorage.getItem(STORAGE_CURRENT_USER_KEY);
    state.currentUser = currentUserId ? state.users.find(user => user.id === currentUserId) || null : null;
    const savedTheme = localStorage.getItem('calendar_theme');
    if (savedTheme) {
        state.theme = savedTheme;
    }
}

function saveUsers() {
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(state.users));
}

function saveCurrentUser() {
    if (state.currentUser) {
        localStorage.setItem(STORAGE_CURRENT_USER_KEY, state.currentUser.id);
    } else {
        localStorage.removeItem(STORAGE_CURRENT_USER_KEY);
    }
}

function getEventStorageKey() {
    return `${EVENT_KEY_PREFIX}${state.currentUser.id}`;
}

function loadEvents() {
    if (!state.currentUser) {
        state.events = [];
        return;
    }
    const savedEvents = localStorage.getItem(getEventStorageKey()) || '[]';
    try {
        state.events = JSON.parse(savedEvents);
    } catch (error) {
        state.events = [];
    }
}

function saveEvents() {
    localStorage.setItem(getEventStorageKey(), JSON.stringify(state.events));
}

function generateUserId() {
    return `user_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
}

function generateEventId() {
    return `event_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
}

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
        password: password,
        createdAt: new Date().toISOString(),
    };
    state.users.push(newUser);
    saveUsers();
    return { success: true, message: 'Kayıt başarılı. Şimdi giriş yapabilirsiniz.' };
}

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

function logoutUser() {
    state.currentUser = null;
    saveCurrentUser();
}

function setTheme(theme) {
    state.theme = theme;
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('calendar_theme', theme);
}

function toggleTheme() {
    setTheme(state.theme === 'light' ? 'dark' : 'light');
}

function getWeekRange(date) {
    const copy = new Date(date.getTime());
    const day = copy.getDay();
    const isoDay = day === 0 ? 7 : day;
    copy.setDate(copy.getDate() - (isoDay - 1));
    const start = new Date(copy.getFullYear(), copy.getMonth(), copy.getDate());
    const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);
    return { start, end };
}

function isSameDate(a, b) {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function getMonthName(monthIndex) {
    return ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'][monthIndex];
}

function getToday() {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), today.getDate());
}

function getEventClass(event) {
    return event.completed ? 'completed' : 'pending';
}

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

function deleteEvent(eventId) {
    state.events = state.events.filter(event => event.id !== eventId);
    saveEvents();
}

function getFilteredEvents() {
    return state.events.filter(event => {
        const matchesSearch = state.filters.search.trim().length === 0 || event.title.toLowerCase().includes(state.filters.search.toLowerCase()) || event.category.toLowerCase().includes(state.filters.search.toLowerCase()) || event.description.toLowerCase().includes(state.filters.search.toLowerCase());
        const matchesCategory = state.filters.category === 'all' || event.category === state.filters.category;
        const matchesStatus = state.filters.status === 'all' || (state.filters.status === 'completed' ? event.completed : !event.completed);
        const matchesDate = state.filters.date === '' || event.date === state.filters.date;
        return matchesSearch && matchesCategory && matchesStatus && matchesDate;
    });
}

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
    const mostActiveCategory = categories.reduce((best, category) => {
        if (categoryCounts[category] > (best.count || 0)) {
            return { category, count: categoryCounts[category] };
        }
        return best;
    }, { category: 'Yok', count: 0 });
    return { total, completed, pending, thisWeekCount, categoryCounts, mostActiveCategory };
}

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

function getEventsForDate(date) {
    return state.events.filter(event => event.date === date.toISOString().split('T')[0]);
}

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
        const dateStr = date.getDate();
        const cellEvents = getEventsForDate(date);
        const isToday = isSameDate(date, today);
        cell.className = `calendar-day${isToday ? ' today' : ''}`;
        const dayHeading = document.createElement('h3');
        dayHeading.innerHTML = `<span>${dateStr}</span><span class="date-dot">${date.getDate()}</span>`;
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

function renderEventList() {
    const eventList = document.getElementById('event-list');
    const filtered = getFilteredEvents().sort((a,b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
    eventList.innerHTML = '';
    if (filtered.length === 0) {
        const emptyState = document.createElement('div');
        emptyState.textContent = 'Henüz gösterilecek etkinlik yok.';
        emptyState.style.color = 'var(--muted)';
        eventList.appendChild(emptyState);
        return;
    }
    filtered.forEach(event => {
        const card = document.createElement('article');
        card.className = 'event-item';
        const title = document.createElement('h3');
        title.textContent = event.title;
        const meta = document.createElement('div');
        meta.className = 'event-meta';
        meta.innerHTML = `<span>${event.category}</span><span>${event.date} ${event.time}</span><span>${event.completed ? 'Tamamlandı' : 'Beklemede'}</span>`;
        const description = document.createElement('p');
        description.textContent = event.description || 'Açıklama yok.';
        const actions = document.createElement('div');
        actions.className = 'event-actions';
        const editButton = document.createElement('button');
        editButton.type = 'button';
        editButton.className = 'small-button';
        editButton.textContent = 'Düzenle';
        editButton.addEventListener('click', () => startEditEvent(event.id));
        const toggleButton = document.createElement('button');
        toggleButton.type = 'button';
        toggleButton.className = 'small-button success';
        toggleButton.textContent = event.completed ? 'Geri Al' : 'Tamamla';
        toggleButton.addEventListener('click', () => {
            event.completed = !event.completed;
            saveEvents();
            updateUI();
        });
        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.className = 'small-button danger';
        deleteButton.textContent = 'Sil';
        deleteButton.addEventListener('click', () => {
            deleteEvent(event.id);
            if (state.activeEventId === event.id) {
                state.activeEventId = null;
                resetEventForm();
            }
            updateUI();
        });
        actions.append(editButton, toggleButton, deleteButton);
        card.append(title, meta, description, actions);
        eventList.appendChild(card);
    });
}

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

function populateCategoryOptions() {
    const eventCategory = document.getElementById('event-category');
    const filterCategory = document.getElementById('filter-category');
    eventCategory.innerHTML = '';
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        eventCategory.appendChild(option);
    });
    const missing = categories.filter(category => !Array.from(filterCategory.options).some(opt => opt.value === category));
    missing.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        filterCategory.appendChild(option);
    });
}

function resetEventForm() {
    state.activeEventId = null;
    document.getElementById('event-form').reset();
    document.getElementById('event-category').value = categories[0];
    document.getElementById('save-event').textContent = 'Kaydet';
}

function startEditEvent(eventId) {
    const event = state.events.find(item => item.id === eventId);
    if (!event) return;
    state.activeEventId = eventId;
    document.getElementById('event-title').value = event.title;
    document.getElementById('event-category').value = event.category;
    document.getElementById('event-date').value = event.date;
    document.getElementById('event-time').value = event.time;
    document.getElementById('event-description').value = event.description;
    document.getElementById('event-completed').checked = event.completed;
    document.getElementById('save-event').textContent = 'Güncelle';
}

function setFiltersFromInputs() {
    state.filters.search = document.getElementById('filter-search').value;
    state.filters.category = document.getElementById('filter-category').value;
    state.filters.status = document.getElementById('filter-status').value;
    state.filters.date = document.getElementById('filter-date').value;
}

function clearFilters() {
    state.filters = { search: '', category: 'all', status: 'all', date: '' };
    document.getElementById('filter-search').value = '';
    document.getElementById('filter-category').value = 'all';
    document.getElementById('filter-status').value = 'all';
    document.getElementById('filter-date').value = '';
    updateUI();
}

function updateStats() {
    const { total, completed, pending, thisWeekCount } = getStats();
    document.getElementById('total-count').textContent = total;
    document.getElementById('done-count').textContent = completed;
    document.getElementById('pending-count').textContent = pending;
    document.getElementById('week-count').textContent = thisWeekCount;
}

function updateUI() {
    renderCalendar();
    renderEventList();
    renderCategoryChart();
    updateStats();
}

function initCalendarControls() {
    document.getElementById('prev-month').addEventListener('click', () => {
        state.selectedMonth -= 1;
        if (state.selectedMonth < 0) {
            state.selectedMonth = 11;
            state.selectedYear -= 1;
        }
        renderCalendar();
    });
    document.getElementById('next-month').addEventListener('click', () => {
        state.selectedMonth += 1;
        if (state.selectedMonth > 11) {
            state.selectedMonth = 0;
            state.selectedYear += 1;
        }
        renderCalendar();
    });
}

function initFormBehavior() {
    document.getElementById('event-form').addEventListener('submit', event => {
        event.preventDefault();
        const eventData = {
            title: document.getElementById('event-title').value,
            category: document.getElementById('event-category').value,
            date: document.getElementById('event-date').value,
            time: document.getElementById('event-time').value,
            description: document.getElementById('event-description').value,
            completed: document.getElementById('event-completed').checked,
        };
        if (!eventData.title || !eventData.date || !eventData.time) return;
        if (state.activeEventId) {
            updateEvent(state.activeEventId, eventData);
        } else {
            createEvent(eventData);
        }
        resetEventForm();
        updateUI();
    });
    document.getElementById('reset-event').addEventListener('click', resetEventForm);
    ['filter-search','filter-category','filter-status','filter-date'].forEach(id => {
        document.getElementById(id).addEventListener('input', () => {
            setFiltersFromInputs();
            renderEventList();
        });
    });
    document.getElementById('clear-filters').addEventListener('click', clearFilters);
}

function initAuthBehavior() {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const authMessage = document.getElementById('auth-message');
    const loginPanel = document.getElementById('login-panel');
    const registerPanel = document.getElementById('register-panel');
    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');
    const switchToLogin = document.getElementById('switch-to-login');

    function showPanel(panelToShow) {
        loginPanel.classList.toggle('active', panelToShow === 'login');
        registerPanel.classList.toggle('active', panelToShow === 'register');
        tabLogin.classList.toggle('active', panelToShow === 'login');
        tabRegister.classList.toggle('active', panelToShow === 'register');
        if (panelToShow === 'login') {
            showMessage(authMessage, 'Lütfen hesabınıza giriş yapın.', 'info');
        } else {
            showMessage(authMessage, 'Yeni bir hesap oluşturmak için bilgileri girin.', 'info');
        }
    }

    tabLogin.addEventListener('click', () => showPanel('login'));
    tabRegister.addEventListener('click', () => showPanel('register'));
    switchToLogin.addEventListener('click', event => {
        event.preventDefault();
        showPanel('login');
    });

    loginForm.addEventListener('submit', event => {
        event.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const result = loginUser(email, password);
        if (result.success) {
            showMessage(authMessage, result.message, 'info');
            window.location.href = 'index.html';
        } else {
            showMessage(authMessage, result.message, 'error');
        }
    });

    registerForm.addEventListener('submit', event => {
        event.preventDefault();
        const name = document.getElementById('register-name').value;
        const email = document.getElementById('register-email').value;
        const password = document.getElementById('register-password').value;
        const result = registerUser(name, email, password);
        if (result.success) {
            showMessage(authMessage, result.message, 'info');
            showPanel('login');
            loginForm.reset();
        } else {
            showMessage(authMessage, result.message, 'error');
        }
    });
}

function attachAppBehavior() {
    const currentUserName = document.getElementById('current-user');
    const userAvatar = document.getElementById('user-avatar');
    const logoutButton = document.getElementById('logout-button');
    const themeToggle = document.getElementById('theme-toggle');

    if (!state.currentUser) {
        window.location.href = 'login.html';
        return;
    }

    const nameParts = state.currentUser.name.split(' ').map(part => part[0] || '');
    const avatarText = nameParts.slice(0, 2).join('');
    userAvatar.textContent = avatarText || 'ME';
    currentUserName.textContent = `${state.currentUser.name}`;
    setTheme(state.theme);
    loadEvents();
    const today = getToday();
    state.selectedMonth = today.getMonth();
    state.selectedYear = today.getFullYear();
    populateCategoryOptions();
    initCalendarControls();
    initFormBehavior();
    updateUI();

    logoutButton.addEventListener('click', () => {
        logoutUser();
        window.location.href = 'login.html';
    });
    themeToggle.addEventListener('click', toggleTheme);
}

function showMessage(target, text, type = 'info') {
    if (!target) return;
    target.textContent = text;
    target.className = `auth-message ${type}`;
}

loadState();

if (document.body.classList.contains('app-page')) {
    attachAppBehavior();
} else if (document.getElementById('login-form')) {
    initAuthBehavior();
}
