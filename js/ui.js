// ui.js

// --- DOM Elements ---
const sidebar = document.getElementById('sidebar');
const sidebarToggleBtn = document.getElementById('sidebar-toggle');
const sidebarCloseBtn = document.getElementById('sidebar-close');
const sidebarOverlay = document.getElementById('sidebar-overlay');
const navItems = document.querySelectorAll('.nav-item');

// --- Mobile Sidebar Toggle Logic ---
function toggleSidebar() {
    sidebar.classList.toggle('open');
    sidebarOverlay.classList.toggle('active');
}

function closeSidebar() {
    sidebar.classList.remove('open');
    sidebarOverlay.classList.remove('active');
}

if (sidebarToggleBtn) sidebarToggleBtn.addEventListener('click', toggleSidebar);
if (sidebarCloseBtn) sidebarCloseBtn.addEventListener('click', closeSidebar);
if (sidebarOverlay) sidebarOverlay.addEventListener('click', closeSidebar);

// Basic routine to update active state based on current page URL
function setActiveNav() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    let matched = false;
    navItems.forEach(nav => {
        nav.classList.remove('active');
        const href = nav.getAttribute('href');
        if (href === currentPage) {
            nav.classList.add('active');
            matched = true;
        }
    });

    if (!matched && currentPage === '') {
        const defaultNav = document.querySelector('.nav-item[href="index.html"]');
        if (defaultNav) defaultNav.classList.add('active');
    }
}

setActiveNav();

// Initialize Lucide icons globally
if (typeof lucide !== 'undefined') {
    lucide.createIcons();
}

// --- Toast Notification System ---
document.body.insertAdjacentHTML('beforeend', '<div class="toast-container" id="toast-container"></div>');
const toastContainer = document.getElementById('toast-container');

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const iconName = type === 'success' ? 'check-circle' : 'alert-circle';

    toast.innerHTML = `
        <i data-lucide="${iconName}" class="toast-icon"></i>
        <div class="toast-content">${message}</div>
    `;

    toastContainer.appendChild(toast);
    if (typeof lucide !== 'undefined') lucide.createIcons({ root: toast });

    // Trigger animation
    setTimeout(() => toast.classList.add('show'), 10);

    // Remove after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 250); // wait for animation to finish
    }, 3000);
}

// --- Empty State Utility ---
function renderEmptyState(container, message = "No data available") {
    container.innerHTML = `
        <div class="empty-state">
            <i data-lucide="inbox" class="empty-state-icon"></i>
            <h3>${message}</h3>
        </div>
    `;
    if (typeof lucide !== 'undefined') lucide.createIcons({ root: container });
}

// --- Confirm Modal ---
// Inject once into the body
document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay" id="confirm-modal-overlay">
        <div class="modal card" style="width: 100%; max-width: 420px;">
            <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem;">
                <div style="width: 44px; height: 44px; border-radius: 50%; background-color: #FEE2E2; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                    <i data-lucide="trash-2" style="width: 20px; height: 20px; color: var(--clr-danger);"></i>
                </div>
                <div>
                    <h3 style="margin-bottom: 0.25rem;" id="confirm-modal-title">Confirm Deletion</h3>
                    <p id="confirm-modal-message" style="font-size: 0.875rem; color: var(--clr-text-muted); margin: 0;">Are you sure? This action cannot be undone.</p>
                </div>
            </div>
            <div style="display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1.5rem;">
                <button class="btn btn-secondary" id="confirm-modal-cancel">Cancel</button>
                <button class="btn btn-danger" id="confirm-modal-ok"
                    style="background-color: var(--clr-danger); color: white; border: none;">
                    <i data-lucide="trash-2" width="16" height="16"></i> Delete
                </button>
            </div>
        </div>
    </div>
`);

if (typeof lucide !== 'undefined') lucide.createIcons({ root: document.getElementById('confirm-modal-overlay') });

const _confirmOverlay = document.getElementById('confirm-modal-overlay');
const _confirmCancelBtn = document.getElementById('confirm-modal-cancel');
const _confirmOkBtn = document.getElementById('confirm-modal-ok');
const _confirmMessage = document.getElementById('confirm-modal-message');
const _confirmTitle = document.getElementById('confirm-modal-title');

let _confirmCallback = null;

_confirmCancelBtn.addEventListener('click', () => _confirmOverlay.classList.remove('active'));
_confirmOverlay.addEventListener('click', (e) => {
    if (e.target === _confirmOverlay) _confirmOverlay.classList.remove('active');
});
_confirmOkBtn.addEventListener('click', () => {
    _confirmOverlay.classList.remove('active');
    if (typeof _confirmCallback === 'function') _confirmCallback();
});

function showConfirm(message, onConfirm, title = 'Confirm Deletion') {
    _confirmTitle.textContent = title;
    _confirmMessage.textContent = message;
    _confirmCallback = onConfirm;
    _confirmOverlay.classList.add('active');
}

// --- Global Header Initialization ---
function initGlobalHeader() {
    if (typeof Storage !== 'undefined') {
        const settings = Storage.getSettings();
        const fName = settings.profile.firstName || '';
        const lName = settings.profile.lastName || '';
        const fullName = `${fName} ${lName}`.trim();
        const headerAvatar = document.querySelector('.header .user-profile img');
        if (headerAvatar) {
            headerAvatar.src = settings.profile.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=4F46E5&color=fff`;
        }
    }
}

// --- Global Search System ---
let _searchCallback = null;

function initGlobalSearch() {
    const searchInput = document.querySelector('.search-bar input');
    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        if (typeof _searchCallback === 'function') {
            _searchCallback(query);
        }
    });
}

/**
 * Register a callback for the global search bar.
 * @param {Function} callback - Function that receives the search query string.
 */
function onGlobalSearch(callback) {
    _searchCallback = callback;
}

// --- Mobile Search Toggle ---
function initMobileSearch() {
    const headerRight = document.querySelector('.header-right');
    const searchBar = document.querySelector('.search-bar');
    if (!headerRight || !searchBar) return;

    // Create toggle button
    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'icon-btn mobile-search-toggle';
    toggleBtn.setAttribute('aria-label', 'Toggle search');
    toggleBtn.innerHTML = '<i data-lucide="search"></i>';

    // Insert before notification button
    const notificationBtn = document.querySelector('.notification-btn');
    headerRight.insertBefore(toggleBtn, notificationBtn);

    if (typeof lucide !== 'undefined') lucide.createIcons({ root: toggleBtn });

    toggleBtn.addEventListener('click', () => {
        searchBar.classList.toggle('active');
        const isActive = searchBar.classList.contains('active');
        toggleBtn.innerHTML = isActive ? '<i data-lucide="x"></i>' : '<i data-lucide="search"></i>';
        if (typeof lucide !== 'undefined') lucide.createIcons({ root: toggleBtn });

        if (isActive) {
            const input = searchBar.querySelector('input');
            if (input) setTimeout(() => input.focus(), 100);
        }
    });

    // Close on escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && searchBar.classList.contains('active')) {
            searchBar.classList.remove('active');
            toggleBtn.innerHTML = '<i data-lucide="search"></i>';
            if (typeof lucide !== 'undefined') lucide.createIcons({ root: toggleBtn });
        }
    });
}

// --- Notification System ---
function initNotifications() {
    const notificationBtn = document.querySelector('.notification-btn');
    if (!notificationBtn) return;

    updateNotificationBadge();

    notificationBtn.addEventListener('click', () => {
        const overdueCount = getOverdueCount();
        if (overdueCount > 0) {
            showToast(`You have ${overdueCount} overdue book${overdueCount !== 1 ? 's' : ''} to review.`, 'error');
        } else {
            showToast("No overdue books at the moment.", "success");
        }
    });
}

function updateNotificationBadge() {
    const badge = document.querySelector('.notification-btn .badge-dot');
    if (!badge) return;

    const count = getOverdueCount();
    badge.style.display = count > 0 ? 'block' : 'none';
}

function getOverdueCount() {
    if (typeof Storage === 'undefined') return 0;
    const issues = Storage.getIssues();
    const today = new Date();
    return issues.filter(i => !i.returned && new Date(i.returnDate) < today).length;
}

document.addEventListener('DOMContentLoaded', () => {
    initGlobalHeader();
    initGlobalSearch();
    initNotifications();
    initMobileSearch();
});
