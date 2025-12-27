// Общие функции для всего сайта

// Мобильное меню
document.addEventListener('DOMContentLoaded', function() {
    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.getElementById('navMenu');
    
    if (menuToggle) {
        menuToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            menuToggle.classList.toggle('active');
        });
    }
    
    // Закрытие меню при клике на ссылку
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            if (navMenu) navMenu.classList.remove('active');
            if (menuToggle) menuToggle.classList.remove('active');
        });
    });
    
    // Плавная прокрутка для якорных ссылок
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // Проверка авторизации (упрощенная версия)
    checkAuth();
});

// Проверка, авторизован ли пользователь
function checkAuth() {
    // В реальном приложении здесь проверка токена/сессии
    // Для демо просто проверяем, на какой странице мы
    const currentPage = window.location.pathname.split('/').pop();
    
    // Если пользователь на защищенных страницах без авторизации
    const protectedPages = ['dashboard.html', 'employees.html'];
    const isLoggedIn = localStorage.getItem('hr_isLoggedIn') === 'true';
    
    if (protectedPages.includes(currentPage) && !isLoggedIn) {
        // Перенаправляем на страницу входа
        window.location.href = 'auth.html';
    }
}

// Функция выхода
function logout() {
    localStorage.removeItem('hr_isLoggedIn');
    localStorage.removeItem('hr_userName');
    window.location.href = 'auth.html';
}

// Установка имени пользователя
function setUserName(name) {
    localStorage.setItem('hr_userName', name);
    updateUserNameDisplay();
}

// Обновление отображения имени
function updateUserNameDisplay() {
    const userName = localStorage.getItem('hr_userName');
    const welcomeElements = document.querySelectorAll('.welcome-text, .user-name');
    
    welcomeElements.forEach(el => {
        if (el && userName) {
            el.textContent = `Добро пожаловать, ${userName}`;
        }
    });
}

// Показать уведомление
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-text">${message}</span>
            <button class="notification-close">&times;</button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Автоматическое скрытие через 5 секунд
    setTimeout(() => {
        notification.classList.add('hide');
        setTimeout(() => notification.remove(), 300);
    }, 5000);
    
    // Закрытие по клику
    notification.querySelector('.notification-close').addEventListener('click', () => {
        notification.classList.add('hide');
        setTimeout(() => notification.remove(), 300);
    });
}

// Стили для уведомлений (добавятся динамически)
const notificationStyles = `
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 9999;
        animation: slideIn 0.3s ease;
    }
    
    .notification.hide {
        animation: slideOut 0.3s ease forwards;
    }
    
    .notification-content {
        background: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.1);
        display: flex;
        align-items: center;
        justify-content: space-between;
        min-width: 300px;
        border-left: 4px solid #10b981;
    }
    
    .notification-error .notification-content {
        border-left-color: #ef4444;
    }
    
    .notification-warning .notification-content {
        border-left-color: #f59e0b;
    }
    
    .notification-close {
        background: none;
        border: none;
        font-size: 24px;
        cursor: pointer;
        color: #64748b;
        margin-left: 15px;
    }
    
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;

// Добавляем стили уведомлений
const styleSheet = document.createElement('style');
styleSheet.textContent = notificationStyles;
document.head.appendChild(styleSheet);