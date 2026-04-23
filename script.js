/**
 * GitHub Portfolio - Vanilla JavaScript
 * Динамическая загрузка репозиториев через GitHub API
 */

// ==================== Constants ====================
const GITHUB_API_URL = 'https://api.github.com/users/D1MT1M1/repos?sort=updated&per_page=30';
const GITHUB_USER_URL = 'https://github.com/D1MT1M1';

// DOM Elements
const reposContainer = document.getElementById('reposContainer');
const loadingElement = document.getElementById('loading');
const errorElement = document.getElementById('error');

// ==================== Main Function: Fetch Repositories ====================
/**
 * Получает список репозиториев пользователя с GitHub API
 * Обрабатывает ошибки сети и API
 * @async
 * @returns {Promise<Array>} Массив объектов репозиториев
 */
async function fetchRepos() {
    try {
        // Показываем индикатор загрузки
        loadingElement.style.display = 'flex';
        errorElement.classList.remove('show');
        reposContainer.innerHTML = '';

        console.log('📡 Начинаем загрузку репозиториев с GitHub API...');

        // Выполняем запрос к GitHub API
        const response = await fetch(GITHUB_API_URL, {
            headers: {
                'Accept': 'application/vnd.github.v3+json',
            }
        });

        // Проверяем статус ответа
        if (!response.ok) {
            throw new Error(`Ошибка API: ${response.status} ${response.statusText}`);
        }

        // Парсим JSON ответ
        const repos = await response.json();

        console.log(`✅ Успешно загружено ${repos.length} репозиториев`);

        // Скрываем индикатор загрузки
        loadingElement.style.display = 'none';

        // Фильтруем только публичные репозитории (опционально)
        const publicRepos = repos.filter(repo => !repo.private);

        // Отображаем карточки репозиториев
        renderRepositories(publicRepos);

        return publicRepos;

    } catch (error) {
        // Обработка ошибок
        console.error('❌ Ошибка при загрузке репозиториев:', error.message);
        loadingElement.style.display = 'none';
        showError(error.message);
        return [];
    }
}

// ==================== Render Repositories ====================
/**
 * Создает и отображает карточки репозиториев
 * Использует CSS Grid для адаптивной сетки
 * @param {Array} repos - Массив объектов репозиториев
 */
function renderRepositories(repos) {
    if (repos.length === 0) {
        reposContainer.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #b0b0d0;">Репозитории не найдены</p>';
        return;
    }

    // Очищаем контейнер
    reposContainer.innerHTML = '';

    // Создаем карточку для каждого репозитория
    repos.forEach((repo, index) => {
        const card = createRepoCard(repo);
        reposContainer.appendChild(card);
    });

    console.log(`🎨 Отрисовано ${repos.length} карточек репозиториев`);
    
    // Инициализируем Intersection Observer для анимаций при скролле
    setupScrollAnimations();
}

/**
 * Настраивает анимации при прокрутке страницы (Scroll Entrance Animations)
 * Использует Intersection Observer API для отслеживания видимости элементов
 */
function setupScrollAnimations() {
    const repoCards = document.querySelectorAll('.repo-card');
    
    // Опции для Intersection Observer
    const observerOptions = {
        threshold: 0.1,      // Триггер когда 10% элемента видно
        rootMargin: '50px 0px' // Начать наблюдение за 50px до появления в окне
    };

    // Создаем Intersection Observer
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                // Элемент видно в окне - применяем анимацию
                const card = entry.target;
                
                // Выбираем тип анимации (циклим между тремя вариантами)
                const animationType = ['animate-in', 'animate-in-zoom', 'animate-in-fade'];
                const animClass = animationType[index % 3];
                
                // Добавляем класс с задержкой для красивого эффекта
                setTimeout(() => {
                    card.classList.add(animClass);
                }, index * 100); // 100ms задержка между карточками
                
                // Прекращаем наблюдение за этим элементом (анимация уже сработала)
                observer.unobserve(card);
            }
        });
    }, observerOptions);

    // Начинаем наблюдение за каждой карточкой
    repoCards.forEach(card => {
        observer.observe(card);
    });
    
    console.log('✅ Scroll анимации инициализированы');
}

// ==================== Create Repo Card ====================
/**
 * Создает HTML элемент карточки репозитория
 * @param {Object} repo - Объект репозитория от GitHub API
 * @returns {HTMLElement} DOM элемент карточки
 */
function createRepoCard(repo) {
    // Создаем контейнер карточки
    const card = document.createElement('div');
    card.className = 'repo-card';

    // Подготавливаем данные репозитория
    const title = repo.name || 'Unnamed Repository';
    const description = repo.description || 'No description available';
    const language = repo.language || 'Not specified';
    const stars = repo.stargazers_count || 0;
    const url = repo.html_url || '#';
    
    // ===== МЕСТО ДЛЯ ССЫЛКИ НА САЙТ: замени на свою ссылку =====
    // Получаем URL веб-сайта из поля homepage репозитория
    const websiteUrl = `https://d1mt1m1.github.io/${title}` || null;

    // Динамически выбираем цвет для значка языка в зависимости от типа
    const languageColor = getLanguageColor(language);

    // Создаем HTML контент карточки
    let linksHTML = `
        <a href="${url}" target="_blank" rel="noopener noreferrer" class="repo-link-btn github">
            📦 GitHub
        </a>
    `;

    // Добавляем ссылку на веб-сайт если она есть
    if (websiteUrl && websiteUrl.trim() !== '') {
        linksHTML = `
            <a href="${websiteUrl}" target="_blank" rel="noopener noreferrer" class="repo-link-btn website">
                🌐 Live Site
            </a>
            ${linksHTML}
        `;
    }

    // HTML контент карточки
    card.innerHTML = `
        <!-- МЕСТО ДЛЯ ПРЕВЬЮ ПРОЕКТА: замени src на путь к скриншоту проекта -->
        <div class="repo-image-container">
            <img src="images/${escapeHtml(title.toLowerCase().replace(/\s+/g, '-'))}.png" alt="${escapeHtml(title)}" class="repo-image" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
            <div class="image-placeholder" style="display:none;">No preview available</div>
        </div>

        <!-- Основной контент -->
        <div class="repo-card-content">
            <h3 class="repo-title">
                <a href="${url}" target="_blank" rel="noopener noreferrer">
                    ${escapeHtml(title)}
                </a>
            </h3>
            
            <p class="repo-description ${description === 'No description available' ? 'empty' : ''}">
                ${escapeHtml(description)}
            </p>
            
            <div class="repo-info">
                <div class="repo-language">
                    <span class="language-badge" style="background-color: ${languageColor};"></span>
                    <span>${escapeHtml(language)}</span>
                </div>
                
                <div class="repo-stars">
                    <span class="star-icon">⭐</span>
                    <span>${stars}</span>
                </div>
            </div>

            <!-- Ссылки на репозиторий и сайт -->
            <div class="repo-links">
                ${linksHTML}
            </div>
        </div>
    `;

    return card;
}

// ==================== Helper Functions ====================

/**
 * Возвращает цвет для значка языка программирования
 * @param {string} language - Название языка программирования
 * @returns {string} HEX цвет
 */
function getLanguageColor(language) {
    const colors = {
        'JavaScript': '#f1e05a',
        'Python': '#3572A5',
        'TypeScript': '#2b7489',
        'HTML': '#e34c26',
        'CSS': '#563d7c',
        'React': '#61dafb',
        'Vue': '#2c3e50',
        'Java': '#b07219',
        'Go': '#00add8',
        'Rust': '#ce422b',
        'PHP': '#777bb4',
        'C++': '#f34b7d',
        'C#': '#239120',
        'Ruby': '#cc342d',
    };

    return colors[language] || '#00d9ff';
}

/**
 * Экранирует HTML специальные символы для предотвращения XSS
 * @param {string} text - Текст для экранирования
 * @returns {string} Экранированный текст
 */
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

/**
 * Отображает сообщение об ошибке пользователю
 * @param {string} message - Текст ошибки
 */
function showError(message) {
    errorElement.classList.add('show');
    errorElement.innerHTML = `
        <strong>⚠️ Ошибка загрузки:</strong><br>
        ${escapeHtml(message)}<br>
        <small>Проверьте интернет-соединение или попробуйте позже.</small>
    `;
}

// ==================== Initialize ====================
/**
 * Инициализирует приложение при загрузке страницы
 */
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Инициализация приложения...');
    fetchRepos();
});
