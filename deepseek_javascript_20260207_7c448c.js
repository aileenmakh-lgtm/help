// Базовые настройки
const API_BASE_URL = window.location.origin.includes('localhost') 
    ? 'http://localhost:3000/api' 
    : '/api';

// App state
const state = {
    currentUser: null,
    token: localStorage.getItem('token'),
    isAuthenticated: false,
    isAdmin: false,
    lessons: {
        beginner: [],
        advanced: []
    },
    tests: {
        test1: [],
        test2: []
    }
};

// API функции
const api = {
    // Аутентификация
    async login(username, password) {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        return response.json();
    },

    async register(userData) {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });
        return response.json();
    },

    async getProfile() {
        const response = await fetch(`${API_BASE_URL}/auth/profile`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${state.token}`
            }
        });
        return response.json();
    },

    async updateProgress(progress) {
        const response = await fetch(`${API_BASE_URL}/auth/progress`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${state.token}`
            },
            body: JSON.stringify({ progress })
        });
        return response.json();
    },

    // Уроки
    async getLessons(level) {
        const response = await fetch(`${API_BASE_URL}/lessons/${level}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${state.token}`
            }
        });
        return response.json();
    },

    async updateLessons(level, lessons) {
        const response = await fetch(`${API_BASE_URL}/lessons/${level}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${state.token}`
            },
            body: JSON.stringify({ lessons })
        });
        return response.json();
    },

    // Тесты
    async getTests(level) {
        const response = await fetch(`${API_BASE_URL}/tests/${level}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${state.token}`
            }
        });
        return response.json();
    },

    async updateTests(level, tests) {
        const response = await fetch(`${API_BASE_URL}/tests/${level}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${state.token}`
            },
            body: JSON.stringify({ tests })
        });
        return response.json();
    },

    // Пользователи (админ)
    async getAllUsers() {
        const response = await fetch(`${API_BASE_URL}/auth/users`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${state.token}`
            }
        });
        return response.json();
    }
};

// Инициализация приложения
async function initApp() {
    console.log("Инициализация приложения...");
    
    if (state.token) {
        try {
            const profileResponse = await api.getProfile();
            if (profileResponse.success) {
                loginUser(profileResponse.user, state.token);
                await loadInitialData();
            } else {
                logout();
            }
        } catch (error) {
            console.error("Ошибка загрузки профиля:", error);
            logout();
        }
    }
    
    setupEventListeners();
    updateUI();
}

// Функции аутентификации
async function login(username, password) {
    try {
        const response = await api.login(username, password);
        if (response.success) {
            loginUser(response.user, response.token);
            await loadInitialData();
        } else {
            alert(response.message);
        }
    } catch (error) {
        alert('Ошибка соединения с сервером');
    }
}

async function register() {
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value.trim();
    const name = prompt('Введите ваше имя:') || username;

    if (!username || !password) {
        alert('Пожалуйста, заполните все поля');
        return;
    }

    // Проверяем, является ли ввод email
    const isEmail = username.includes('@');
    
    try {
        const response = await api.register({
            username: isEmail ? username.split('@')[0] : username,
            email: isEmail ? username : `${username}@example.com`,
            password,
            name
        });

        if (response.success) {
            loginUser(response.user, response.token);
            await loadInitialData();
            alert('Регистрация успешна!');
        } else {
            alert(response.message);
        }
    } catch (error) {
        alert('Ошибка при регистрации');
    }
}

function loginUser(user, token) {
    state.currentUser = user;
    state.token = token;
    state.isAuthenticated = true;
    state.isAdmin = user.isAdmin;
    
    localStorage.setItem('token', token);
    updateUI();
}

function logout() {
    state.currentUser = null;
    state.token = null;
    state.isAuthenticated = false;
    state.isAdmin = false;
    state.lessons = { beginner: [], advanced: [] };
    state.tests = { test1: [], test2: [] };
    
    localStorage.removeItem('token');
    updateUI();
}

// Загрузка данных
async function loadInitialData() {
    if (!state.isAuthenticated) return;

    try {
        // Загружаем уроки
        const [beginnerLessons, advancedLessons] = await Promise.all([
            api.getLessons('beginner'),
            api.getLessons('advanced')
        ]);

        if (beginnerLessons.success) {
            state.lessons.beginner = beginnerLessons.lessons;
            renderLessonsList('beginner', state.lessons.beginner);
        }

        if (advancedLessons.success) {
            state.lessons.advanced = advancedLessons.lessons;
            renderLessonsList('advanced', state.lessons.advanced);
        }

        // Загружаем тесты
        const [beginnerTests, advancedTests] = await Promise.all([
            api.getTests('beginner'),
            api.getTests('advanced')
        ]);

        if (beginnerTests.success) state.tests.test1 = beginnerTests.test;
        if (advancedTests.success) state.tests.test2 = advancedTests.test;

    } catch (error) {
        console.error("Ошибка загрузки данных:", error);
    }
}

// Рендеринг интерфейса
function renderLessonsList(level, lessons) {
    const listElement = document.getElementById(`${level}-lessons-list`);
    if (!listElement) return;

    listElement.innerHTML = '';
    lessons.forEach(lesson => {
        const li = document.createElement('li');
        li.textContent = lesson.title;
        listElement.appendChild(li);
    });
}

function updateUI() {
    if (state.isAuthenticated) {
        document.getElementById('auth-form').classList.add('hidden');
        document.getElementById('user-info').classList.remove('hidden');
        document.getElementById('username-display').textContent = state.currentUser.name;
        document.getElementById('certificates-section').classList.remove('hidden');

        if (state.isAdmin) {
            document.getElementById('admin-badge').classList.remove('hidden');
            document.getElementById('admin-panel-btn').classList.remove('hidden');
        } else {
            document.getElementById('admin-badge').classList.add('hidden');
            document.getElementById('admin-panel-btn').classList.add('hidden');
            document.getElementById('admin-panel').classList.add('hidden');
        }

        // Обновляем прогресс
        updateProgressUI();
    } else {
        document.getElementById('auth-form').classList.remove('hidden');
        document.getElementById('user-info').classList.add('hidden');
        document.getElementById('certificates-section').classList.add('hidden');
        document.getElementById('admin-panel').classList.add('hidden');
    }
}

function updateProgressUI() {
    const user = state.currentUser;
    if (!user) return;

    // Начальный уровень
    if (user.beginnerLessonCompleted) {
        document.getElementById('beginner-lesson-status').innerHTML = 
            '<i class="fas fa-check-circle completed"></i><span>Уроки начального уровня пройдены</span>';
        document.getElementById('beginner-test-btn').classList.remove('hidden');
        document.getElementById('beginner-test-status').classList.remove('hidden');
    }

    if (user.beginnerTestPassed) {
        document.getElementById('beginner-test-status').innerHTML = 
            '<i class="fas fa-check-circle completed"></i><span>Тест начального уровня пройден</span>';
        document.getElementById('beginner-test-btn').classList.add('hidden');
        document.getElementById('progress-beginner').classList.add('active');
        
        // Разблокируем продвинутый уровень
        document.getElementById('advanced-section').classList.remove('locked');
        document.getElementById('advanced-lock').classList.add('hidden');
        document.getElementById('advanced-lesson-btn').classList.remove('hidden');
        document.getElementById('advanced-lesson-status').classList.remove('hidden');
        document.getElementById('advanced-test-status').classList.remove('hidden');
        document.getElementById('progress-advanced').classList.remove('locked');
        document.getElementById('progress-advanced').classList.add('active');
    }

    // Продвинутый уровень
    if (user.advancedLessonCompleted) {
        document.getElementById('advanced-lesson-status').innerHTML = 
            '<i class="fas fa-check-circle completed"></i><span>Уроки продвинутого уровня пройдены</span>';
        document.getElementById('advanced-test-btn').classList.remove('hidden');
    }

    if (user.advancedTestPassed) {
        document.getElementById('advanced-test-status').innerHTML = 
            '<i class="fas fa-check-circle completed"></i><span>Тест продвинутого уровня пройден</span>';
        document.getElementById('advanced-test-btn').classList.add('hidden');
        document.getElementById('progress-certificate').classList.remove('locked');
        document.getElementById('progress-certificate').classList.add('active');
    }
}

// Настройка обработчиков событий
function setupEventListeners() {
    // Аутентификация
    document.getElementById('login-btn').addEventListener('click', () => {
        const username = document.getElementById('login-username').value.trim();
        const password = document.getElementById('login-password').value.trim();
        login(username, password);
    });

    document.getElementById('register-btn').addEventListener('click', register);
    document.getElementById('logout-btn').addEventListener('click', logout);
    
    document.getElementById('admin-panel-btn').addEventListener('click', () => {
        const panel = document.getElementById('admin-panel');
        panel.classList.toggle('hidden');
        if (!panel.classList.contains('hidden')) {
            loadAdminUsers();
        }
    });

    // Остальные обработчики событий из оригинального файла
    setupOtherEventListeners();
}

async function loadAdminUsers() {
    if (!state.isAdmin) return;

    try {
        const response = await api.getAllUsers();
        if (response.success) {
            renderAdminUsers(response.users);
        }
    } catch (error) {
        console.error("Ошибка загрузки пользователей:", error);
    }
}

function renderAdminUsers(users) {
    const listElement = document.getElementById('admin-users-list');
    if (!listElement) return;

    listElement.innerHTML = '';
    users.forEach(user => {
        const userDiv = document.createElement('div');
        userDiv.className = 'admin-user-item';
        userDiv.innerHTML = `
            <div class="admin-user-info">
                <span><strong>${user.name}</strong> (${user.username})</span>
                ${user.isAdmin ? '<span class="admin-badge-small">Админ</span>' : ''}
            </div>
            <div>
                <span class="badge">Начальный: ${user.beginnerTestPassed ? '✓' : '✗'}</span>
                <span class="badge">Продвинутый: ${user.advancedTestPassed ? '✓' : '✗'}</span>
            </div>
        `;
        listElement.appendChild(userDiv);
    });
}

// Остальные функции (управление уроками, тестами, модальными окнами) 
// будут аналогичны оригинальному файлу, но с использованием API

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', initApp);