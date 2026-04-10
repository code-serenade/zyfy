/**
 * i博导在线教育平台 - 主JavaScript文件
 * 包含所有核心交互功能
 */

// ==================== 工具函数 ====================

/**
 * 防抖函数 - 延迟执行
 * @param {Function} func - 要执行的函数
 * @param {Number} wait - 延迟时间（毫秒）
 * @returns {Function}
 */
function debounce(func, wait = 300) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * 节流函数 - 限制执行频率
 * @param {Function} func - 要执行的函数
 * @param {Number} limit - 时间限制（毫秒）
 * @returns {Function}
 */
function throttle(func, limit = 300) {
    let inThrottle;
    return function executedFunction(...args) {
        if (!inThrottle) {
            func(...args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

/**
 * 日期格式化
 * @param {Date|String} date - 日期对象或字符串
 * @param {String} format - 格式模板
 * @returns {String}
 */
function formatDate(date, format = 'YYYY-MM-DD HH:mm:ss') {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const seconds = String(d.getSeconds()).padStart(2, '0');

    return format
        .replace('YYYY', year)
        .replace('MM', month)
        .replace('DD', day)
        .replace('HH', hours)
        .replace('mm', minutes)
        .replace('ss', seconds);
}

/**
 * 生成随机ID
 * @returns {String}
 */
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// ==================== 本地存储管理 ====================

const Storage = {
    /**
     * 设置存储项
     * @param {String} key - 键名
     * @param {*} value - 值
     */
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error('Storage set error:', e);
            return false;
        }
    },

    /**
     * 获取存储项
     * @param {String} key - 键名
     * @param {*} defaultValue - 默认值
     * @returns {*}
     */
    get(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (e) {
            console.error('Storage get error:', e);
            return defaultValue;
        }
    },

    /**
     * 删除存储项
     * @param {String} key - 键名
     */
    remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (e) {
            console.error('Storage remove error:', e);
            return false;
        }
    },

    /**
     * 清空所有存储
     */
    clear() {
        try {
            localStorage.clear();
            return true;
        } catch (e) {
            console.error('Storage clear error:', e);
            return false;
        }
    }
};

// ==================== 用户状态管理 ====================

const User = {
    /**
     * 获取当前用户信息
     * @returns {Object|null}
     */
    getCurrentUser() {
        return Storage.get('currentUser');
    },

    /**
     * 设置当前用户
     * @param {Object} user - 用户信息
     */
    setCurrentUser(user) {
        Storage.set('currentUser', user);
    },

    /**
     * 检查是否已登录
     * @returns {Boolean}
     */
    isLoggedIn() {
        return !!this.getCurrentUser();
    },

    /**
     * 登出
     */
    logout() {
        Storage.remove('currentUser');
        window.location.href = '/index.html';
    },

    /**
     * 获取用户收藏列表
     * @returns {Array}
     */
    getFavorites() {
        return Storage.get('favorites', []);
    },

    /**
     * 添加收藏
     * @param {String} courseId - 课程ID
     */
    addFavorite(courseId) {
        const favorites = this.getFavorites();
        if (!favorites.includes(courseId)) {
            favorites.push(courseId);
            Storage.set('favorites', favorites);
        }
    },

    /**
     * 移除收藏
     * @param {String} courseId - 课程ID
     */
    removeFavorite(courseId) {
        const favorites = this.getFavorites();
        const index = favorites.indexOf(courseId);
        if (index > -1) {
            favorites.splice(index, 1);
            Storage.set('favorites', favorites);
        }
    },

    /**
     * 检查是否已收藏
     * @param {String} courseId - 课程ID
     * @returns {Boolean}
     */
    isFavorite(courseId) {
        return this.getFavorites().includes(courseId);
    }
};

// ==================== Banner轮播功能 ====================

class BannerSlider {
    constructor(selector, options = {}) {
        this.container = document.querySelector(selector);
        if (!this.container) return;

        this.slides = this.container.querySelector('.banner-slides');
        this.slideItems = this.container.querySelectorAll('.banner-slide');
        this.indicators = this.container.querySelectorAll('.banner-indicator');
        this.prevBtn = this.container.querySelector('.banner-arrow-prev');
        this.nextBtn = this.container.querySelector('.banner-arrow-next');

        this.currentIndex = 0;
        this.slideCount = this.slideItems.length;
        this.autoPlay = options.autoPlay !== false;
        this.interval = options.interval || 5000;
        this.timer = null;

        this.init();
    }

    init() {
        if (this.slideCount <= 1) return;

        // 绑定事件
        this.prevBtn?.addEventListener('click', () => this.prev());
        this.nextBtn?.addEventListener('click', () => this.next());

        this.indicators.forEach((indicator, index) => {
            indicator.addEventListener('click', () => this.goTo(index));
        });

        // 鼠标悬停时暂停自动播放
        this.container.addEventListener('mouseenter', () => this.stop());
        this.container.addEventListener('mouseleave', () => this.start());

        // 开始自动播放
        if (this.autoPlay) {
            this.start();
        }
    }

    goTo(index) {
        this.currentIndex = index;
        this.update();
    }

    prev() {
        this.currentIndex = (this.currentIndex - 1 + this.slideCount) % this.slideCount;
        this.update();
    }

    next() {
        this.currentIndex = (this.currentIndex + 1) % this.slideCount;
        this.update();
    }

    update() {
        // 更新轮播位置
        this.slides.style.transform = `translateX(-${this.currentIndex * 100}%)`;

        // 更新指示器
        this.indicators.forEach((indicator, index) => {
            indicator.classList.toggle('active', index === this.currentIndex);
        });
    }

    start() {
        if (!this.autoPlay) return;
        this.stop();
        this.timer = setInterval(() => this.next(), this.interval);
    }

    stop() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }
}

// ==================== 标签页切换 ====================

class Tabs {
    constructor(selector) {
        this.container = document.querySelector(selector);
        if (!this.container) return;

        this.tabItems = this.container.querySelectorAll('.tab-item');
        this.tabContents = document.querySelectorAll('.tab-content');

        this.init();
    }

    init() {
        this.tabItems.forEach((item, index) => {
            item.addEventListener('click', () => this.switchTab(index));
        });
    }

    switchTab(index) {
        // 更新标签状态
        this.tabItems.forEach((item, i) => {
            item.classList.toggle('active', i === index);
        });

        // 更新内容显示
        this.tabContents.forEach((content, i) => {
            content.classList.toggle('active', i === index);
        });
    }
}

// ==================== 学习大纲展开/收起 ====================

class Outline {
    constructor(selector) {
        this.container = document.querySelector(selector);
        if (!this.container) return;

        this.items = this.container.querySelectorAll('.outline-item');

        this.init();
    }

    init() {
        this.items.forEach(item => {
            const header = item.querySelector('.outline-header');
            header.addEventListener('click', () => this.toggle(item));
        });

        // 默认展开第一项
        if (this.items.length > 0) {
            this.items[0].classList.add('expanded');
        }
    }

    toggle(item) {
        item.classList.toggle('expanded');
    }
}

// ==================== 返回顶部功能 ====================

class BackToTop {
    constructor(selector = '.back-to-top') {
        this.btn = document.querySelector(selector);
        if (!this.btn) {
            this.createButton();
        }

        this.init();
    }

    createButton() {
        this.btn = document.createElement('button');
        this.btn.className = 'back-to-top';
        this.btn.innerHTML = '↑';
        document.body.appendChild(this.btn);
    }

    init() {
        // 监听滚动事件
        window.addEventListener('scroll', throttle(() => {
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            this.btn.classList.toggle('show', scrollTop > 300);
        }, 300));

        // 点击返回顶部
        this.btn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
}

// ==================== 模态框 ====================

class Modal {
    constructor(selector) {
        this.modal = document.querySelector(selector);
        if (!this.modal) return;

        this.closeBtn = this.modal.querySelector('.modal-close');

        this.init();
    }

    init() {
        // 点击关闭按钮
        this.closeBtn?.addEventListener('click', () => this.hide());

        // 点击遮罩层关闭
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.hide();
            }
        });

        // ESC键关闭
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.modal.classList.contains('show')) {
                this.hide();
            }
        });
    }

    show() {
        this.modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }

    hide() {
        this.modal.classList.remove('show');
        document.body.style.overflow = '';
    }
}

// ==================== 搜索功能 ====================

const Search = {
    /**
     * 执行搜索
     * @param {String} keyword - 搜索关键词
     */
    search(keyword) {
        if (!keyword.trim()) {
            return;
        }

        // 保存搜索历史
        this.addHistory(keyword);

        // 跳转到搜索结果页
        window.location.href = `/pages/search/results.html?q=${encodeURIComponent(keyword)}`;
    },

    /**
     * 获取搜索历史
     * @returns {Array}
     */
    getHistory() {
        return Storage.get('searchHistory', []);
    },

    /**
     * 添加搜索历史
     * @param {String} keyword - 关键词
     */
    addHistory(keyword) {
        const history = this.getHistory();

        // 移除重复项
        const index = history.indexOf(keyword);
        if (index > -1) {
            history.splice(index, 1);
        }

        // 添加到开头
        history.unshift(keyword);

        // 最多保存10条
        if (history.length > 10) {
            history.pop();
        }

        Storage.set('searchHistory', history);
    },

    /**
     * 清空搜索历史
     */
    clearHistory() {
        Storage.remove('searchHistory');
    }
};

// ==================== 通知功能 ====================

const Notification = {
    /**
     * 显示消息提示
     * @param {String} message - 消息内容
     * @param {String} type - 类型 (success, error, warning, info)
     * @param {Number} duration - 持续时间（毫秒）
     */
    show(message, type = 'info', duration = 3000) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;

        // 添加样式
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '16px 24px',
            background: this.getBackgroundColor(type),
            color: '#FFFFFF',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            zIndex: '10000',
            animation: 'slideInRight 0.3s ease',
            fontWeight: '500'
        });

        document.body.appendChild(notification);

        // 自动移除
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, duration);
    },

    getBackgroundColor(type) {
        const colors = {
            success: '#52C41A',
            error: '#F5222D',
            warning: '#FAAD14',
            info: '#1890FF'
        };
        return colors[type] || colors.info;
    },

    success(message, duration) {
        this.show(message, 'success', duration);
    },

    error(message, duration) {
        this.show(message, 'error', duration);
    },

    warning(message, duration) {
        this.show(message, 'warning', duration);
    },

    info(message, duration) {
        this.show(message, 'info', duration);
    }
};

// ==================== 页面初始化 ====================

document.addEventListener('DOMContentLoaded', function() {
    console.log('i博导平台初始化...');

    // 初始化返回顶部按钮
    new BackToTop();

    // 初始化Banner轮播
    if (document.querySelector('.banner')) {
        new BannerSlider('.banner', {
            autoPlay: true,
            interval: 5000
        });
    }

    // 初始化标签页
    if (document.querySelector('.tabs')) {
        new Tabs('.tabs');
    }

    // 初始化学习大纲
    if (document.querySelector('.outline-list')) {
        new Outline('.outline-list');
    }

    // 初始化搜索功能
    const searchInput = document.querySelector('.header-search input');
    const searchIcon = document.querySelector('.header-search-icon');

    if (searchInput && searchIcon) {
        const handleSearch = () => {
            const keyword = searchInput.value;
            Search.search(keyword);
        };

        searchIcon.addEventListener('click', handleSearch);
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                handleSearch();
            }
        });
    }

    // 初始化收藏按钮
    const favoriteButtons = document.querySelectorAll('[data-action="favorite"]');
    favoriteButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const courseId = this.dataset.courseId;

            if (User.isFavorite(courseId)) {
                User.removeFavorite(courseId);
                this.classList.remove('active');
                Notification.success('已取消收藏');
            } else {
                User.addFavorite(courseId);
                this.classList.add('active');
                Notification.success('收藏成功');
            }
        });

        // 设置初始状态
        const courseId = btn.dataset.courseId;
        if (User.isFavorite(courseId)) {
            btn.classList.add('active');
        }
    });

    // 初始化AI助手
    const aiAssistantBtn = document.querySelector('.ai-assistant-btn');
    if (aiAssistantBtn) {
        aiAssistantBtn.addEventListener('click', function() {
            Notification.info('AI助手功能开发中，敬请期待！');
        });
    }

    // 处理课程卡片点击
    const courseCards = document.querySelectorAll('.course-card');
    courseCards.forEach(card => {
        card.addEventListener('click', function(e) {
            // 如果点击的是按钮，不触发卡片点击
            if (e.target.closest('button') || e.target.closest('.btn')) {
                return;
            }

            const courseId = this.dataset.courseId;
            if (courseId) {
                window.location.href = `/pages/course/detail.html?id=${courseId}`;
            }
        });
    });

    // 处理活动过滤
    const activityFilters = document.querySelectorAll('.activity-filter');
    activityFilters.forEach(filter => {
        filter.addEventListener('click', function() {
            activityFilters.forEach(f => f.classList.remove('active'));
            this.classList.add('active');

            const filterType = this.dataset.filter;
            console.log('Filter by:', filterType);
            // TODO: 实现过滤逻辑
        });
    });

    console.log('i博导平台初始化完成！');
});

// ==================== 动画样式注入 ====================

const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }

    @keyframes fadeIn {
        from {
            opacity: 0;
        }
        to {
            opacity: 1;
        }
    }

    @keyframes fadeOut {
        from {
            opacity: 1;
        }
        to {
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// 导出全局对象
window.iBodao = {
    Storage,
    User,
    Search,
    Notification,
    BannerSlider,
    Tabs,
    Outline,
    Modal,
    BackToTop,
    debounce,
    throttle,
    formatDate,
    generateId
};
