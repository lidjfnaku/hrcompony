// Логика страницы авторизации

document.addEventListener('DOMContentLoaded', function() {
    // Инициализация
    initAuthPage();
    
    // Загрузка сохраненных данных
    loadSavedFormData();
});

function initAuthPage() {
    // Переключение между вкладками входа и регистрации
    const loginTabBtn = document.getElementById('login-tab-btn');
    const registerTabBtn = document.getElementById('register-tab-btn');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    
    if (loginTabBtn && registerTabBtn) {
        loginTabBtn.addEventListener('click', function() {
            switchToTab('login');
        });
        
        registerTabBtn.addEventListener('click', function() {
            switchToTab('register');
        });
    }
    
    // Обработка формы входа
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleLogin();
        });
        
        // Автозаполнение демо-данных
        const demoLoginBtn = document.createElement('button');
        demoLoginBtn.type = 'button';
        demoLoginBtn.className = 'btn btn-outline btn-sm';
        demoLoginBtn.textContent = 'Демо вход';
        demoLoginBtn.style.marginTop = '10px';
        demoLoginBtn.onclick = fillDemoLogin;
        
        loginForm.querySelector('.btn-block').parentNode.appendChild(demoLoginBtn);
    }
    
    // Обработка формы регистрации
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleRegistration();
        });
        
        // Валидация пароля в реальном времени
        const passwordInput = document.getElementById('register-password');
        if (passwordInput) {
            passwordInput.addEventListener('input', validatePassword);
        }
        
        const confirmInput = document.getElementById('confirm-password');
        if (confirmInput) {
            confirmInput.addEventListener('input', validatePasswordMatch);
        }
    }
}

// Переключение вкладок
function switchToTab(tabName) {
    const loginTabBtn = document.getElementById('login-tab-btn');
    const registerTabBtn = document.getElementById('register-tab-btn');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    
    if (tabName === 'login') {
        loginTabBtn.classList.add('active');
        registerTabBtn.classList.remove('active');
        loginForm.classList.add('active');
        registerForm.classList.remove('active');
        saveCurrentTab('login');
    } else {
        registerTabBtn.classList.add('active');
        loginTabBtn.classList.remove('active');
        registerForm.classList.add('active');
        loginForm.classList.remove('active');
        saveCurrentTab('register');
    }
}

// Обработка входа
function handleLogin() {
    const email = document.getElementById('login-email')?.value.trim();
    const password = document.getElementById('login-password')?.value;
    
    // Валидация
    if (!email || !password) {
        showNotification('Заполните все поля', 'error');
        return;
    }
    
    // Сохранение данных формы
    saveFormData('login', { email });
    
    // Демо-авторизация
    const demoCredentials = [
        { email: 'admin@hr.com', password: '123', name: 'Администратор' },
        { email: 'manager@hr.com', password: '123', name: 'Менеджер' },
        { email: 'hr@hr.com', password: '123', name: 'HR-специалист' }
    ];
    
    const user = demoCredentials.find(u => 
        (u.email === email || email === 'admin') && u.password === password
    );
    
    if (user) {
        // Успешный вход
        localStorage.setItem('hr_isLoggedIn', 'true');
        localStorage.setItem('hr_userEmail', email);
        localStorage.setItem('hr_userName', user.name);
        localStorage.setItem('hr_userRole', user.name === 'Администратор' ? 'admin' : 'user');
        
        showNotification(`Добро пожаловать, ${user.name}!`, 'success');
        
        // Задержка для показа уведомления
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1000);
    } else {
        showNotification('Неверный email или пароль', 'error');
    }
}

// Обработка регистрации
function handleRegistration() {
    const firstName = document.getElementById('first-name')?.value.trim();
    const lastName = document.getElementById('last-name')?.value.trim();
    const email = document.getElementById('register-email')?.value.trim();
    const password = document.getElementById('register-password')?.value;
    const confirmPassword = document.getElementById('confirm-password')?.value;
    
    // Валидация
    if (!firstName || !lastName || !email || !password || !confirmPassword) {
        showNotification('Заполните все поля', 'error');
        return;
    }
    
    if (password.length < 8) {
        showNotification('Пароль должен содержать не менее 8 символов', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showNotification('Пароли не совпадают', 'error');
        return;
    }
    
    // Проверка email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showNotification('Введите корректный email', 'error');
        return;
    }
    
    // Сохранение данных пользователя (в реальном приложении - отправка на сервер)
    const users = JSON.parse(localStorage.getItem('hr_users') || '[]');
    
    // Проверка, существует ли пользователь
    if (users.some(u => u.email === email)) {
        showNotification('Пользователь с таким email уже существует', 'error');
        return;
    }
    
    // Добавление нового пользователя
    const newUser = {
        id: Date.now(),
        firstName,
        lastName,
        email,
        password: btoa(password), // В реальном приложении нужно хеширование!
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem('hr_users', JSON.stringify(users));
    
    // Сохранение данных формы
    saveFormData('register', { firstName, lastName, email });
    
    showNotification('Регистрация успешна! Теперь вы можете войти.', 'success');
    
    // Переключение на вкладку входа
    setTimeout(() => {
        switchToTab('login');
        // Автозаполнение email
        const loginEmail = document.getElementById('login-email');
        if (loginEmail) loginEmail.value = email;
    }, 1500);
}

// Заполнение демо-данных
function fillDemoLogin() {
    document.getElementById('login-email').value = 'admin@hr.com';
    document.getElementById('login-password').value = '123';
    showNotification('Демо-данные заполнены', 'success');
}

// Валидация пароля
function validatePassword() {
    const password = document.getElementById('register-password')?.value;
    const hints = {
        length: document.getElementById('length-hint'),
        uppercase: document.getElementById('uppercase-hint'),
        number: document.getElementById('number-hint'),
        special: document.getElementById('special-hint')
    };
    
    if (!password) return;
    
    // Проверки
    const hasLength = password.length >= 8;
    const hasUppercase = /[A-Z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    
    // Обновление подсказок
    updateHint(hints.length, hasLength, 'Минимум 8 символов');
    updateHint(hints.uppercase, hasUppercase, 'Заглавные буквы');
    updateHint(hints.number, hasNumber, 'Цифры');
    updateHint(hints.special, hasSpecial, 'Специальные символы');
}

function updateHint(element, isValid, text) {
    if (element) {
        element.textContent = text;
        element.style.color = isValid ? '#10b981' : '#64748b';
        element.style.fontWeight = isValid ? 'bold' : 'normal';
    }
}

// Проверка совпадения паролей
function validatePasswordMatch() {
    const password = document.getElementById('register-password')?.value;
    const confirm = document.getElementById('confirm-password')?.value;
    const errorElement = document.getElementById('confirm-password-error');
    
    if (!password || !confirm) return;
    
    if (password !== confirm) {
        if (errorElement) {
            errorElement.textContent = 'Пароли не совпадают';
            errorElement.style.display = 'block';
        }
    } else {
        if (errorElement) errorElement.style.display = 'none';
    }
}

// Сохранение данных формы
function saveFormData(formType, data) {
    localStorage.setItem(`hr_${formType}FormData`, JSON.stringify(data));
}

// Загрузка сохраненных данных
function loadSavedFormData() {
    // Загрузка вкладки
    const savedTab = localStorage.getItem('hr_currentTab') || 'login';
    if (savedTab) {
        setTimeout(() => switchToTab(savedTab), 100);
    }
    
    // Загрузка данных формы входа
    const loginData = JSON.parse(localStorage.getItem('hr_loginFormData') || '{}');
    if (loginData.email) {
        const emailInput = document.getElementById('login-email');
        if (emailInput) emailInput.value = loginData.email;
    }
    
    // Загрузка данных формы регистрации
    const registerData = JSON.parse(localStorage.getItem('hr_registerFormData') || '{}');
    if (registerData.firstName) {
        const firstNameInput = document.getElementById('first-name');
        if (firstNameInput) firstNameInput.value = registerData.firstName;
    }
    if (registerData.lastName) {
        const lastNameInput = document.getElementById('last-name');
        if (lastNameInput) lastNameInput.value = registerData.lastName;
    }
    if (registerData.email) {
        const emailInput = document.getElementById('register-email');
        if (emailInput) emailInput.value = registerData.email;
    }
}

// Сохранение текущей вкладки
function saveCurrentTab(tab) {
    localStorage.setItem('hr_currentTab', tab);
}