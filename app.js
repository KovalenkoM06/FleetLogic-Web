// НАЛАШТУВАННЯ АПІ (Заміни на свій реальний лінк з Render!)
const API_URL = 'https://fleetlogic-api-kovalenko.onrender.com/api'; 

// ==========================================
// 1. (ЛОКАЛІЗАЦІЯ)
// ==========================================
const translations = {
    ua: {
        appTitle: "FleetLogic Портал",
        loginTitle: "Вхід у систему",
        passwordLabel: "Пароль",
        btnLogin: "Увійти",
        btnLogout: "Вийти",
        dashboardTitle: "Панель моніторингу",
        mapTitle: "Глобальна карта автопарку",
        adminPanelTitle: "Управління даними (CRUD)",
        btnAddUser: "Додати водія",
        btnAddTruck: "Додати фуру",
        btnExport: "Експорт БД",
        btnImport: "Імпорт БД",
        tableUsersTitle: "Список користувачів",
        tableActions: "Дії",
        addDriverTitle: "Додати нового водія",
        editDriverTitle: "Редагувати водія",
        lblFullName: "ПІБ водія",
        lblEmail: "Email (Логін)",
        lblPassword: "Пароль",
        lblExp: "Досвід (років)",
        lblAssignTruck: "Призначити фуру",
        btnCreate: "Створити",
        btnSave: "Зберегти зміни",
        lblCurrentTruck: "Призначена Фура",
 
        noAccount: "Немає акаунта",
        inReserve: "В резерві",
        truckPrefix: "Фура #",
        btnEdit: "Редагувати",
        driverProfileHeader: "🚗 Мій профіль та транспорт",
        loadingData: "Завантаження даних...",
        profileNotConfigured: "Профіль водія ще не налаштовано адміністратором.",
        noAssignedTruck: "Немає закріпленої фури (В резерві)",
        helloDriver: "Привіт, ",
        workExperience: "Досвід роботи: ",
        years: " років",
        yourCurrentTransport: "Твій поточний транспорт:",
        licensePlateLabel: "Держ. номер:",
        fuelLabel: "Пальне:",
        statusLabel: "Статус:"
    },
    en: {
        appTitle: "FleetLogic Portal",
        loginTitle: "System Login",
        passwordLabel: "Password",
        btnLogin: "Login",
        btnLogout: "Logout",
        dashboardTitle: "Monitoring Dashboard",
        mapTitle: "Global Fleet Map",
        adminPanelTitle: "Data Management (CRUD)",
        btnAddUser: "Add Driver",
        btnAddTruck: "Add Truck",
        btnExport: "Export DB",
        btnImport: "Import DB",
        tableUsersTitle: "Users List",
        tableActions: "Actions",
        addDriverTitle: "Add New Driver",
        editDriverTitle: "Edit Driver",
        lblFullName: "Full Name",
        lblEmail: "Email (Login)",
        lblPassword: "Password",
        lblExp: "Experience (years)",
        lblAssignTruck: "Assign Truck",
        btnCreate: "Create",
        btnSave: "Save Changes",
        lblCurrentTruck: "Current Truck",
       
        noAccount: "No Account",
        inReserve: "In Reserve",
        truckPrefix: "Truck #",
        btnEdit: "Edit",
        driverProfileHeader: "🚗 My Profile and Transport",
        loadingData: "Loading data...",
        profileNotConfigured: "Driver profile has not been configured by the administrator yet.",
        noAssignedTruck: "No assigned truck (In Reserve)",
        helloDriver: "Hello, ",
        workExperience: "Work experience: ",
        years: " years",
        yourCurrentTransport: "Your current transport:",
        licensePlateLabel: "License Plate:",
        fuelLabel: "Fuel:",
        statusLabel: "Status:"
    }
};

let currentLang = 'ua';
let currentUser = null;
let map = null;

function updateLanguage() {
    document.querySelectorAll('[data-i18n]').forEach(element => {
        const key = element.getAttribute('data-i18n');
        if (translations[currentLang][key]) {
            element.innerText = translations[currentLang][key];
        }
    });
}

document.getElementById('langToggle').addEventListener('click', (e) => {
    currentLang = currentLang === 'ua' ? 'en' : 'ua';
    e.target.innerText = currentLang === 'ua' ? 'EN' : 'UA';
    
    updateLanguage();

    
    if (currentUser) {
        if (currentUser.role.toLowerCase() === 'admin') {
            loadDriversTable();
        } else {
            loadDriverProfile();
        }
    }
});

// ==========================================
// 2. АВТОРИЗАЦІЯ
// ==========================================
document.getElementById('btnLogin').addEventListener('click', async (e) => {
    e.preventDefault(); // Блокуємо стандартну поведінку, якщо кнопка випадково у формі

    const email = document.getElementById('emailInput').value.trim();
    const password = document.getElementById('passwordInput').value.trim();

    if (!email || !password) {
        alert("Введіть email та пароль!");
        return;
    }

    try {
        // Стукаємо на сервер
        const response = await fetch(`${API_URL}/Users`);
        
        if (response.ok) {
            const users = await response.json();
            // Шукаємо співпадіння
            const foundUser = users.find(u => u.email === email && u.password === password);

            if (foundUser) {
                currentUser = foundUser;
                // ТІЛЬКИ ТУТ пускаємо в кабінет! Якщо сюди не дійшло - кабінету не буде.
                showDashboard(); 
            } else {
                alert('❌ Неправильний email або пароль!');
            }
        } else {
            alert('❌ Помилка сервера. Статус: ' + response.status);
        }
    } catch (error) {
        console.error("Критична помилка логіну:", error);
        alert(`❌ Не вдалося з'єднатися з сервером.\n1. Перевір чи не спить Render.\n2. Перевір API_URL.\n3. Відкрий консоль F12 для деталей.`);
    }
});
document.getElementById('btnLogout').addEventListener('click', () => {
    currentUser = null;
    document.getElementById('mainDashboard').classList.add('d-none');
    document.getElementById('btnLogout').classList.add('d-none');
    document.getElementById('userInfo').classList.add('d-none');
    document.getElementById('loginScreen').classList.remove('d-none');
});

// ==========================================
// 3. УПРАВЛІННЯ ІНТЕРФЕЙСОМ 
// ==========================================
function showDashboard() {
    // Міняємо екрани
    document.getElementById('loginScreen').classList.add('d-none');
    document.getElementById('mainDashboard').classList.remove('d-none');
    document.getElementById('btnLogout').classList.remove('d-none');
    
    // Показуємо інфу користувача в шапці
    const userInfo = document.getElementById('userInfo');
    userInfo.innerText = `${currentUser.email} (${currentUser.role})`;
    userInfo.classList.remove('d-none');

// Якщо це адмін - показуємо CRUD панель і завантажуємо таблицю
// Розподіл інтерфейсу за ролями
    if (currentUser.role.toLowerCase() === 'admin') {
        // Логіка для АДМІНА
        document.getElementById('adminPanel').classList.remove('d-none');
        document.getElementById('driverPanel').classList.add('d-none'); // Ховаємо панель водія
        loadDriversTable(); 
    } else {
        // Логіка для ВОДІЯ
        document.getElementById('adminPanel').classList.add('d-none'); // Ховаємо адмінку
        document.getElementById('driverPanel').classList.remove('d-none'); // Показуємо панель водія
        loadDriverProfile(); // Стягуємо його особисті дані
    }

    // Ініціалізуємо карту Leaflet (робимо затримку, щоб HTML встиг відмалюватись)
    setTimeout(initMap, 200);
}

// ==========================================
// 4. КАРТА LEAFLET 
// ==========================================
let markersLayer = new L.LayerGroup(); // Створюємо окремий шар для маркерів, щоб їх зручно видаляти

function initMap() {
    if (map !== null) {
        map.invalidateSize();
        return;
    }

    // Центруємо карту десь в Україні (Київ)
    map = L.map('map').setView([50.4501, 30.5234], 6);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    
    markersLayer.addTo(map);

    
    loadRealTelemetries();

    
    setInterval(loadRealTelemetries, 3000);
}

// Функція для стягування реальних координат
async function loadRealTelemetries() {
    try {
        // Робимо GET запит до таблиці телеметрії
        const response = await fetch(`${API_URL}/Telemetries`);
        
        if (!response.ok) return;

        const telemetries = await response.json();

      
        markersLayer.clearLayers();

        
        telemetries.forEach(t => {
            
            if (t.gpsLatitude && t.gpsLongitude) {
                
               
                const marker = L.marker([t.gpsLatitude, t.gpsLongitude]);

               
                const popupText = `
                    <div style="font-family: sans-serif;">
                        <h6 style="color: #0d6efd; margin-bottom: 5px;">🚚 Фура ID: ${t.truckId || 'Невідомо'}</h6>
                        <b>Швидкість:</b> ${t.speed} км/год <br>
                        <b>Час в дорозі:</b> ${t.drivingTimeHours} год <br>
                        <hr style="margin: 5px 0;">
                        <small class="text-muted">Оновлено щойно</small>
                    </div>
                `;

                
                marker.bindPopup(popupText);
                markersLayer.addLayer(marker);
            }
        });

    } catch (error) {
        console.error("Помилка завантаження телеметрії на карту:", error);
    }
}
// ==========================================
// ТАБЛИЦЯ ВОДІЇВ (АДМІН ПАНЕЛЬ)
// ==========================================
async function loadDriversTable() {
    try {
        const [driversRes, usersRes] = await Promise.all([
            fetch(`${API_URL}/Drivers`),
            fetch(`${API_URL}/Users`)
        ]);
        
        const drivers = await driversRes.json();
        const users = await usersRes.json();
        
        const tbody = document.getElementById('usersTableBody');
        if (!tbody) return; // Захист від помилок
        tbody.innerHTML = ''; 

        const lang = currentLang || 'ua'; 
        const t = translations[lang];

        drivers.forEach(driver => {
            const linkedUser = users.find(u => u.id === driver.userId);
            const emailText = linkedUser ? linkedUser.email : `<span class="text-danger">${t.noAccount}</span>`;
            const truckBadgeText = driver.currentTruckId ? `${t.truckPrefix}${driver.currentTruckId}` : t.inReserve;

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${driver.id}</td>
                <td class="fw-bold">${driver.fullName}</td>
                <td>${emailText}</td>
                <td><span class="badge bg-info text-dark">${truckBadgeText}</span></td>
                <td>
                    <button class="btn btn-sm btn-outline-primary me-1" onclick="openEditModal(${driver.id})">${t.btnEdit}</button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteDriver(${driver.id})">🗑️</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error("Помилка завантаження таблиці:", error);
    }
}
async function loadDriverProfile() {
    try {
        const contentDiv = document.getElementById('driverProfileContent');
        const lang = currentLang || 'ua';
        const t = translations[lang]; // Дістаємо правильний словник

        // 1. Шукаємо профіль водія
        const driversRes = await fetch(`${API_URL}/Drivers`);
        const drivers = await driversRes.json();
        const myProfile = drivers.find(d => d.userId === currentUser.id);

        if (!myProfile) {
            contentDiv.innerHTML = `<div class="alert alert-warning">${t.profileNotConfigured}</div>`;
            return;
        }

        // 2. Якщо у водія є фура - дістаємо її дані
        let truckHtml = `<span class="badge bg-secondary fs-6">${t.noAssignedTruck}</span>`;
        
        if (myProfile.currentTruckId) {
            const truckRes = await fetch(`${API_URL}/Trucks/${myProfile.currentTruckId}`);
            if (truckRes.ok) {
                const truck = await truckRes.json();
                truckHtml = `
                    <div class="alert alert-success mt-2 mb-0 border-success">
                        <h5 class="mb-1">${t.truckPrefix}${truck.id}</h5>
                        <strong>${t.licensePlateLabel}</strong> ${truck.licensePlate} <br>
                        <strong>${t.fuelLabel}</strong> ${truck.currentFuel}% <br>
                        <strong>${t.statusLabel}</strong> <span class="badge bg-success">${truck.status}</span>
                    </div>
                `;
            }
        }

        // 3. Малюємо картку (ТУТ ТЕПЕР ЗМІННІ ЗІ СЛОВНИКА)
        contentDiv.innerHTML = `
            <h4 class="text-primary mb-1">${t.helloDriver}${myProfile.fullName}!</h4>
            <p class="text-muted mb-3">${t.workExperience}<strong>${myProfile.experienceYears}${t.years}</strong></p>
            <h6 class="fw-bold">${t.yourCurrentTransport}</h6>
            ${truckHtml}
        `;

    } catch (error) {
        console.error("Помилка завантаження профілю:", error);
        document.getElementById('driverProfileContent').innerHTML = `<div class="text-danger">Помилка завантаження даних.</div>`;
    }
}
// ==========================================
// РЕДАГУВАННЯ ВОДІЯ (PUT ЗАПИТ)
// ==========================================
window.openEditModal = async function(driverId) {
    try {
        // 1. Отримуємо дані конкретного водія
        const driverRes = await fetch(`${API_URL}/Drivers/${driverId}`);
        const driver = await driverRes.json();

        // 2. Отримуємо список фур для випадаючого списку
        const trucksRes = await fetch(`${API_URL}/Trucks`);
        const trucks = await trucksRes.json();
        
        const truckSelect = document.getElementById('editDriverTruck');
        truckSelect.innerHTML = '<option value="">Без фури (зняти зі зміни)</option>';
        trucks.forEach(t => {
            const isSelected = t.id === driver.currentTruckId ? 'selected' : '';
            truckSelect.innerHTML += `<option value="${t.id}" ${isSelected}>Фура #${t.id} (${t.licensePlate})</option>`;
        });

        // 3. Заповнюємо поля форми
        document.getElementById('editDriverId').value = driver.id;
        document.getElementById('editDriverUserId').value = driver.userId;
        document.getElementById('editDriverFullName').value = driver.fullName;
        document.getElementById('editDriverExp').value = driver.experienceYears;

        // 4. Відкриваємо модалку
        const modal = new bootstrap.Modal(document.getElementById('editDriverModal'));
        modal.show();
    } catch (error) {
        alert("Помилка завантаження даних для редагування");
    }
};

document.getElementById('editDriverForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = document.getElementById('editDriverId').value;
    const truckVal = document.getElementById('editDriverTruck').value;

    const updatedData = {
        id: parseInt(id),
        userId: parseInt(document.getElementById('editDriverUserId').value),
        fullName: document.getElementById('editDriverFullName').value,
        experienceYears: parseInt(document.getElementById('editDriverExp').value),
        currentTruckId: truckVal ? parseInt(truckVal) : null,
        user: null,
        currentTruck: null
    };

    try {
        const response = await fetch(`${API_URL}/Drivers/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedData)
        });

        if (response.ok || response.status === 204) {
            alert("✅ Дані водія оновлено!");
            bootstrap.Modal.getInstance(document.getElementById('editDriverModal')).hide();
            loadDriversTable();
        } else {
            throw new Error("Сервер повернув помилку " + response.status);
        }
    } catch (error) {
        alert("❌ Помилка збереження: " + error.message);
    }
});

// Функція експорту (Зберігає масив у .json файл)
async function exportData() {
    // Просто відкриваємо твій готовий шлях для завантаження файлу
    window.location.href = `${API_URL}/Admin/export/drivers`;
}

// Запускаємо переклад при старті
updateLanguage();






document.querySelector('[data-i18n="btnAddUser"]').addEventListener('click', async () => {
    try {
        // Стягуємо всі фури з бази
        const response = await fetch(`${API_URL}/Trucks`);
        if (response.ok) {
            const trucks = await response.json();
            const truckSelect = document.getElementById('driverTruck');
            
            // Очищаємо список і додаємо дефолтний варіант
            truckSelect.innerHTML = '<option value="">Без фури (в резерві)</option>';
            
            // Додаємо фури в список
            trucks.forEach(t => {
                // Можна додати перевірку: якщо статус RESTING, то фура вільна
                truckSelect.innerHTML += `<option value="${t.id}">Фура #${t.id} (${t.licensePlate})</option>`;
            });
        }
    } catch (e) {
        console.error("Не вдалося завантажити список фур:", e);
    }

    // Відкриваємо модалку через Bootstrap API
    const modal = new bootstrap.Modal(document.getElementById('addDriverModal'));
    modal.show();
});


document.getElementById('addDriverForm').addEventListener('submit', async (e) => {
    e.preventDefault(); // Блокуємо перезавантаження сторінки

    // Збираємо дані з полів
    const fullName = document.getElementById('driverFullName').value;
    const email = document.getElementById('driverEmail').value;
    const password = document.getElementById('driverPassword').value;
    const exp = document.getElementById('driverExp').value;
    const truckId = document.getElementById('driverTruck').value;

    try {
        // КРОК 1: Створюємо акаунт
        const userRes = await fetch(`${API_URL}/Users`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: 0, email, password, role: "Driver" })
        });

        if (!userRes.ok) throw new Error("Не вдалося створити логін/пароль");
        const newUser = await userRes.json();

        // КРОК 2: Створюємо профайл водія з прив'язкою до фури
        const driverRes = await fetch(`${API_URL}/Drivers`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                id: 0,
                fullName: fullName,
                experienceYears: parseInt(exp),
                userId: newUser.id,
                currentTruckId: truckId ? parseInt(truckId) : null // Якщо вибрав фуру - передаємо ID
            })
        });

        if (driverRes.ok) {
            alert("✅ Водія успішно створено та призначено на фуру!");
            
            // Ховаємо модалку
            const modalInstance = bootstrap.Modal.getInstance(document.getElementById('addDriverModal'));
            modalInstance.hide();
            
            // Очищаємо форму для наступного разу
            document.getElementById('addDriverForm').reset();
            
            // Оновлюємо таблицю, щоб побачити новачка
            loadDriversTable();
        } else {
            throw new Error("Помилка створення профілю в базі");
        }
    } catch (error) {
        alert("❌ Помилка: " + error.message);
    }
});
// --- ДОДАТИ ФУРУ (POST запит) ---
document.querySelector('[data-i18n="btnAddTruck"]').addEventListener('click', async () => {
    // Просимо ввести номер фури
    const licensePlate = prompt("Введіть номерний знак нової фури (наприклад, AX1234BC):");
    if (!licensePlate) return; // Якщо натиснув Скасувати або нічого не ввів

    try {
        const response = await fetch(`${API_URL}/Trucks`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Accept': 'application/json' 
            },
            body: JSON.stringify({ 
                id: 0, 
                licensePlate: licensePlate, 
                status: "RESTING", // Ставимо дефолтний статус, щоб вона не їхала відразу
                currentFuel: 100
            })
        });

        if (response.ok) {
            alert(`✅ Фуру ${licensePlate} успішно додано в автопарк!`);
            // Тут ми таблицю фур не малювали, але якщо треба - можна додати
        } else {
            const errorText = await response.text();
            console.error("Сервер каже:", errorText);
            alert(`❌ Помилка ${response.status} при додаванні фури. Дивись консоль (F12).`);
        }
    } catch (error) {
        console.error("Помилка запиту:", error);
        alert("❌ Не вдалося зв'язатися з сервером.");
    }
});

// --- ВИДАЛИТИ КОРИСТУВАЧА (DELETE запит) ---
// Робимо функцію глобальною (window.), щоб її бачила кнопка з HTML
// ==========================================
// ВИДАЛЕННЯ ВОДІЯ ТА ЙОГО АКАУНТА (DELETE)
// ==========================================
window.deleteDriver = async function(driverId) {
    // Запитуємо підтвердження (захист від випадкового кліку)
    if (!confirm(`⚠️ Ти впевнений, що хочеш повністю видалити водія #${driverId} та його акаунт?`)) {
        return; // Якщо натиснув "Скасувати"
    }

    try {
        // 1. Спочатку дістаємо дані водія, щоб дізнатися його userId (ID акаунта)
        const driverRes = await fetch(`${API_URL}/Drivers/${driverId}`);
        if (!driverRes.ok) throw new Error("Не вдалося знайти водія перед видаленням");
        const driver = await driverRes.json();
        const userIdToDelete = driver.userId;

        // 2. Видаляємо самого водія (профіль)
        const delDriverRes = await fetch(`${API_URL}/Drivers/${driverId}`, { 
            method: 'DELETE' 
        });

        if (delDriverRes.ok || delDriverRes.status === 204) {
            
            // 3. Якщо водій мав акаунт - зносимо і його
            if (userIdToDelete) {
                await fetch(`${API_URL}/Users/${userIdToDelete}`, { 
                    method: 'DELETE' 
                });
            }

            // Оновлюємо таблицю, щоб водій зник з екрану
            loadDriversTable();
        } else {
            alert("❌ Помилка видалення водія з БД. Статус: " + delDriverRes.status);
        }
    } catch (error) {
        console.error("Помилка видалення:", error);
        alert("❌ Помилка: " + error.message);
    }
};

// --- ІМПОРТ БД (Читання JSON файлу) ---
// 1. При кліку на красиву кнопку - програмно клікаємо по прихованому інпуту
document.getElementById('btnImport').addEventListener('click', () => {
    document.getElementById('importFileInput').click();
});

document.getElementById('importFileInput').addEventListener('change', async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    
    reader.onload = async (e) => {
        try {
            const importedDrivers = JSON.parse(e.target.result);
            if (!Array.isArray(importedDrivers)) throw new Error("Невірний формат файлу. Очікується масив.");

            alert(`⏳ Починаємо розумний імпорт ${importedDrivers.length} записів...`);

            // Стягуємо поточну базу для порівняння
            const dbDriversRes = await fetch(`${API_URL}/Drivers`);
            const existingDrivers = await dbDriversRes.json();

            for (const rawD of importedDrivers) {
                // НОРМАЛІЗАЦІЯ ДАНИХ: читаємо і великі (з бекапу), і малі (стандартні) літери
                const d = {
                    id: rawD.Id || rawD.id || 0,
                    fullName: rawD.FullName || rawD.fullName || "Без імені",
                    experienceYears: rawD.ExperienceYears || rawD.experienceYears || 0,
                    userId: rawD.UserId || rawD.userId || null,
                    currentTruckId: rawD.CurrentTruckId || rawD.currentTruckId || null
                };

                const incomingId = parseInt(d.id);
                // Шукаємо водія в базі
                const existingDriver = existingDrivers.find(dr => dr.id === incomingId);

                let response;

                if (existingDriver) {
                    // ВОДІЙ Є: Оновлюємо (PUT) - саме тут застосується змінене ім'я!
                    response = await fetch(`${API_URL}/Drivers/${existingDriver.id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            id: existingDriver.id,
                            fullName: d.fullName,
                            experienceYears: parseInt(d.experienceYears),
                            userId: d.userId, 
                            currentTruckId: d.currentTruckId,
                            user: null,
                            currentTruck: null
                        })
                    });
                } else {
                    // ВОДІЯ НЕМАЄ: Створюємо (POST)
                    response = await fetch(`${API_URL}/Drivers`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            id: 0, 
                            fullName: d.fullName,
                            experienceYears: parseInt(d.experienceYears),
                            userId: d.userId,
                            currentTruckId: d.currentTruckId,
                            user: null,
                            currentTruck: null
                        })
                    });
                }

                // Якщо бекенд знову чимось вдавиться - скрипт зупиниться і покаже причину
                if (!response.ok) {
                    const errText = await response.text();
                    throw new Error(`Помилка для водія "${d.fullName}": ${errText} (Статус ${response.status})`);
                }
            }

            alert("✅ Базу успішно оновлено! Зміни збережено.");
            loadDriversTable(); 

        } catch (error) {
            console.error("Критична помилка імпорту:", error);
            alert("❌ ІМПОРТ ЗУПИНЕНО!\n\n" + error.message);
        }
        
        event.target.value = ''; // Очищаємо інпут
    };

    reader.readAsText(file);
});
              // ==========================================
