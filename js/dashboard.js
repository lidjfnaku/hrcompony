// Логика панели управления

document.addEventListener('DOMContentLoaded', function() {
    // Инициализация
    initDashboard();
    
    // Проверка авторизации
    if (!localStorage.getItem('hr_isLoggedIn')) {
        window.location.href = 'auth.html';
        return;
    }
    
    // Обновление имени пользователя
    updateUserName();
    
    // Загрузка статистики
    loadStatistics();
    
    // Загрузка последних действий
    loadRecentActivity();
});

function initDashboard() {
    // Инициализация кнопок
    const logoutBtn = document.querySelector('.logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            logout();
        });
    }
    
    // Обработка карточек действий
    document.querySelectorAll('.action-card').forEach(card => {
        card.addEventListener('click', function() {
            const action = this.querySelector('h3').textContent;
            handleQuickAction(action);
        });
    });
    
    // Инициализация модального окна
    initEmployeeModal();
}

// Обновление имени пользователя
function updateUserName() {
    const userName = localStorage.getItem('hr_userName') || 'Пользователь';
    const welcomeElements = document.querySelectorAll('.welcome-text');
    
    welcomeElements.forEach(el => {
        el.textContent = `Добро пожаловать, ${userName}`;
    });
}

// Загрузка статистики
function loadStatistics() {
    // Получение данных сотрудников из localStorage
    const employees = JSON.parse(localStorage.getItem('hr_employees') || '[]');
    
    // Расчет статистики
    const totalEmployees = employees.length;
    const onVacation = employees.filter(e => e.status === 'vacation').length;
    const onSickLeave = employees.filter(e => e.status === 'sick').length;
    
    // Новые сотрудники в этом месяце
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const newThisMonth = employees.filter(e => {
        const hireDate = new Date(e.hireDate);
        return hireDate.getMonth() === currentMonth && 
               hireDate.getFullYear() === currentYear;
    }).length;
    
    // Обновление DOM
    updateStatElement('total-employees', totalEmployees);
    updateStatElement('on-vacation', onVacation);
    updateStatElement('on-sick-leave', onSickLeave);
    updateStatElement('new-this-month', newThisMonth);
    
    // Анимация счетчиков
    animateCounters();
}

function updateStatElement(elementId, value) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = value;
    }
}

// Анимация счетчиков
function animateCounters() {
    document.querySelectorAll('.stat-number').forEach(element => {
        const finalValue = parseInt(element.textContent);
        if (isNaN(finalValue)) return;
        
        let currentValue = 0;
        const increment = finalValue / 50; // 50 кадров анимации
        const duration = 1000; // 1 секунда
        
        const timer = setInterval(() => {
            currentValue += increment;
            if (currentValue >= finalValue) {
                element.textContent = finalValue;
                clearInterval(timer);
            } else {
                element.textContent = Math.floor(currentValue);
            }
        }, duration / 50);
    });
}

// Загрузка последних действий
function loadRecentActivity() {
    const activities = JSON.parse(localStorage.getItem('hr_activities') || '[]');
    
    // Если нет действий, создаем демо-данные
    if (activities.length === 0) {
        const demoActivities = [
            {
                id: 1,
                type: 'add',
                text: 'Добавлен новый сотрудник: Иванова Мария',
                timestamp: new Date().toISOString(),
                user: 'Администратор'
            },
            {
                id: 2,
                type: 'update',
                text: 'Петров Иван ушел в отпуск до 25.12.2024',
                timestamp: new Date(Date.now() - 86400000).toISOString(), // Вчера
                user: 'Менеджер'
            },
            {
                id: 3,
                type: 'update',
                text: 'Обновлена должность у Сидорова Алексея',
                timestamp: new Date(Date.now() - 172800000).toISOString(), // 2 дня назад
                user: 'Администратор'
            }
        ];
        
        localStorage.setItem('hr_activities', JSON.stringify(demoActivities));
        displayActivities(demoActivities);
    } else {
        displayActivities(activities.slice(0, 5)); // Показать 5 последних
    }
}

// Отображение действий
function displayActivities(activities) {
    const container = document.querySelector('.activity-list');
    if (!container) return;
    
    container.innerHTML = '';
    
    activities.forEach(activity => {
        const time = formatTime(activity.timestamp);
        const activityElement = document.createElement('div');
        activityElement.className = 'activity-item';
        activityElement.innerHTML = `
            <div class="activity-time">${time}</div>
            <div class="activity-text">${activity.text}</div>
            <div class="activity-user">${activity.user}</div>
        `;
        container.appendChild(activityElement);
    });
}

// Форматирование времени
function formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    // Сегодня
    if (diff < 86400000) {
        return `Сегодня, ${date.toLocaleTimeString('ru-RU', { 
            hour: '2-digit', 
            minute: '2-digit' 
        })}`;
    }
    
    // Вчера
    if (diff < 172800000) {
        return `Вчера, ${date.toLocaleTimeString('ru-RU', { 
            hour: '2-digit', 
            minute: '2-digit' 
        })}`;
    }
    
    // Более 2 дней назад
    return date.toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Обработка быстрых действий
function handleQuickAction(action) {
    switch(action) {
        case 'Добавить сотрудника':
            showAddEmployeeModal();
            break;
        case 'Все сотрудники':
            window.location.href = 'employees.html';
            break;
        case 'Отпуска':
            showNotification('Функция "Отпуска" в разработке', 'info');
            break;
        case 'Отчеты':
            showNotification('Функция "Отчеты" в разработке', 'info');
            break;
        default:
            showNotification(`Действие "${action}" выполнено`, 'success');
    }
}

// Инициализация модального окна
function initEmployeeModal() {
    const modal = document.getElementById('addEmployeeModal');
    const closeBtn = document.querySelector('.close-modal');
    const cancelBtn = document.querySelector('.modal-footer .btn-outline');
    
    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }
    
    if (cancelBtn) {
        cancelBtn.addEventListener('click', closeModal);
    }
    
    // Закрытие по клику вне окна
    window.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeModal();
        }
    });
    
    // Обработка формы
    const form = document.getElementById('addEmployeeForm');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            addEmployee();
        });
    }
}

// Показать модальное окно
function showAddEmployeeModal() {
    const modal = document.getElementById('addEmployeeModal');
    if (modal) {
        modal.style.display = 'flex';
        // Сброс формы
        const form = document.getElementById('addEmployeeForm');
        if (form) form.reset();
    }
}

// Закрыть модальное окно
function closeModal() {
    const modal = document.getElementById('addEmployeeModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Добавление сотрудника
function addEmployee() {
    const name = document.getElementById('employee-name')?.value.trim();
    const position = document.getElementById('employee-position')?.value.trim();
    const department = document.getElementById('employee-department')?.value;
    const phone = document.getElementById('employee-phone')?.value.trim();
    const email = document.getElementById('employee-email')?.value.trim();
    
    // Валидация
    if (!name || !position || !department || !email) {
        showNotification('Заполните все обязательные поля', 'error');
        return;
    }
    
    // Проверка email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showNotification('Введите корректный email', 'error');
        return;
    }
    
    // Получение существующих сотрудников
    const employees = JSON.parse(localStorage.getItem('hr_employees') || '[]');
    
    // Проверка уникальности email
    if (employees.some(e => e.email === email)) {
        showNotification('Сотрудник с таким email уже существует', 'error');
        return;
    }
    
    // Создание нового сотрудника
    const newEmployee = {
        id: Date.now(),
        name,
        position,
        department,
        phone: phone || 'Не указан',
        email,
        status: 'active',
        hireDate: new Date().toISOString().split('T')[0],
        createdAt: new Date().toISOString()
    };
    
    // Добавление в массив
    employees.push(newEmployee);
    localStorage.setItem('hr_employees', JSON.stringify(employees));
    
    // Добавление активности
    addActivity(`Добавлен новый сотрудник: ${name}`, 'add');
    
    // Обновление статистики
    loadStatistics();
    
    // Показать уведомление
    showNotification(`Сотрудник ${name} успешно добавлен!`, 'success');
    
    // Закрыть модальное окно
    closeModal();
    
    // Перенаправление на страницу сотрудников через 1.5 секунды
    setTimeout(() => {
        window.location.href = 'employees.html';
    }, 1500);
}

// Добавление активности
function addActivity(text, type) {
    const activities = JSON.parse(localStorage.getItem('hr_activities') || '[]');
    const userName = localStorage.getItem('hr_userName') || 'Администратор';
    
    const newActivity = {
        id: Date.now(),
        type,
        text,
        timestamp: new Date().toISOString(),
        user: userName
    };
    
    activities.unshift(newActivity); // Добавляем в начало
    localStorage.setItem('hr_activities', JSON.stringify(activities));
}

// Выход из системы
function logout() {
    localStorage.removeItem('hr_isLoggedIn');
    localStorage.removeItem('hr_userName');
    localStorage.removeItem('hr_userEmail');
    localStorage.removeItem('hr_userRole');
    
    showNotification('Вы вышли из системы', 'success');
    
    setTimeout(() => {
        window.location.href = 'auth.html';
    }, 1000);
}