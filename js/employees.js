// Логика страницы сотрудников

let employees = [];
let filteredEmployees = [];
let currentPage = 1;
const itemsPerPage = 3;

document.addEventListener('DOMContentLoaded', function() {
    // Инициализация
    initEmployeesPage();
    
    // Проверка авторизации
    if (!localStorage.getItem('hr_isLoggedIn')) {
        window.location.href = 'auth.html';
        return;
    }
    
    // Загрузка сотрудников
    loadEmployees();
    
    // Инициализация фильтров
    initFilters();
    
    // Инициализация модального окна
    initEmployeeModal();
    
    // Инициализация пагинации
    updatePagination();
});

function initEmployeesPage() {
    // Кнопка выхода
    const logoutBtn = document.querySelector('.logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            logout();
        });
    }
    
    // Кнопка добавления сотрудника
    const addBtn = document.querySelector('.btn-primary');
    if (addBtn && addBtn.textContent.includes('Добавить')) {
        addBtn.addEventListener('click', showAddEmployeeModal);
    }
}

// Загрузка сотрудников
function loadEmployees() {
    // Получение из localStorage
    const savedEmployees = JSON.parse(localStorage.getItem('hr_employees') || '[]');
    
    // Если нет сохраненных сотрудников, создаем демо-данные
    if (savedEmployees.length === 0) {
        employees = getDemoEmployees();
        localStorage.setItem('hr_employees', JSON.stringify(employees));
    } else {
        employees = savedEmployees;
    }
    
    // Применение фильтров
    applyFilters();
    
    // Отображение таблицы
    renderTable();
}

// Демо-данные сотрудников
function getDemoEmployees() {
    return [
        {
            id: 1,
            name: "Иванов Иван Иванович",
            position: "Менеджер",
            department: "SALES",
            phone: "+7 (999) 111-11-11",
            email: "ivanov@company.com",
            status: "active",
            hireDate: "2023-01-15"
        },
        {
            id: 2,
            name: "Петрова Мария Сергеевна",
            position: "Разработчик",
            department: "IT",
            phone: "+7 (999) 222-22-22",
            email: "petrova@company.com",
            status: "vacation",
            hireDate: "2023-03-20"
        },
        {
            id: 3,
            name: "Сидоров Алексей Петрович",
            position: "Дизайнер",
            department: "MARKETING",
            phone: "+7 (999) 333-33-33",
            email: "sidorov@company.com",
            status: "active",
            hireDate: "2023-05-10"
        },
        {
            id: 4,
            name: "Кузнецова Елена Владимировна",
            position: "HR-специалист",
            department: "HR",
            phone: "+7 (999) 444-44-44",
            email: "kuznetsova@company.com",
            status: "sick",
            hireDate: "2023-07-05"
        },
        {
            id: 5,
            name: "Васильев Дмитрий Алексеевич",
            position: "Аналитик",
            department: "IT",
            phone: "+7 (999) 555-55-55",
            email: "vasiliev@company.com",
            status: "active",
            hireDate: "2023-09-12"
        },
        {
            id: 6,
            name: "Николаева Анна Сергеевна",
            position: "Маркетолог",
            department: "MARKETING",
            phone: "+7 (999) 666-66-66",
            email: "nikolaeva@company.com",
            status: "vacation",
            hireDate: "2023-11-08"
        }
    ];
}

// Инициализация фильтров
function initFilters() {
    const searchInput = document.getElementById('searchInput');
    const departmentFilter = document.getElementById('departmentFilter');
    const statusFilter = document.getElementById('statusFilter');
    
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            currentPage = 1;
            applyFilters();
            renderTable();
            updatePagination();
        });
    }
    
    if (departmentFilter) {
        departmentFilter.addEventListener('change', function() {
            currentPage = 1;
            applyFilters();
            renderTable();
            updatePagination();
        });
    }
    
    if (statusFilter) {
        statusFilter.addEventListener('change', function() {
            currentPage = 1;
            applyFilters();
            renderTable();
            updatePagination();
        });
    }
}

// Применение фильтров
function applyFilters() {
    const searchTerm = document.getElementById('searchInput')?.value.toLowerCase() || '';
    const department = document.getElementById('departmentFilter')?.value || '';
    const status = document.getElementById('statusFilter')?.value || '';
    
    filteredEmployees = employees.filter(employee => {
        // Поиск по имени и должности
        const matchesSearch = searchTerm === '' || 
            employee.name.toLowerCase().includes(searchTerm) ||
            employee.position.toLowerCase().includes(searchTerm);
        
        // Фильтр по отделу
        const matchesDepartment = department === '' || 
            employee.department === department;
        
        // Фильтр по статусу
        const matchesStatus = status === '' || 
            employee.status === status;
        
        return matchesSearch && matchesDepartment && matchesStatus;
    });
}

// Отображение таблицы
function renderTable() {
    const tbody = document.getElementById('employeesTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    // Расчет индексов для пагинации
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageEmployees = filteredEmployees.slice(startIndex, endIndex);
    
    if (pageEmployees.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 40px;">
                    <div style="color: #64748b; font-size: 1.1rem;">
                        Сотрудники не найдены
                    </div>
                </td>
            </tr>
        `;
        return;
    }
    
    // Создание строк таблицы
    pageEmployees.forEach(employee => {
        const row = document.createElement('tr');
        
        // Определение стиля статуса
        let statusClass = '';
        let statusText = '';
        
        switch(employee.status) {
            case 'active':
                statusClass = 'status-active';
                statusText = 'Работает';
                break;
            case 'vacation':
                statusClass = 'status-vacation';
                statusText = 'В отпуске';
                break;
            case 'sick':
                statusClass = 'status-sick';
                statusText = 'На больничном';
                break;
        }
        
        row.innerHTML = `
            <td>${employee.name}</td>
            <td>${employee.position}</td>
            <td><span class="department-badge">${employee.department}</span></td>
            <td>${employee.phone}</td>
            <td><a href="mailto:${employee.email}" class="email-link">${employee.email}</a></td>
            <td><span class="status-badge ${statusClass}">${statusText}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn btn-edit" onclick="editEmployee(${employee.id})">
                        <span class="btn-icon">✏️</span>
                        <span class="btn-text">Редактировать</span>
                    </button>
                    <button class="action-btn btn-delete" onclick="deleteEmployee(${employee.id})">
                        <span class="btn-icon">🗑️</span>
                        <span class="btn-text">Удалить</span>
                    </button>
                </div>
            </td>
        `;
        
        tbody.appendChild(row);
    });
}

// Обновление пагинации
function updatePagination() {
    const pageInfo = document.getElementById('pageInfo');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    
    if (!pageInfo || !prevBtn || !nextBtn) return;
    
    const totalPages = Math
}