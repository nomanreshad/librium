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
