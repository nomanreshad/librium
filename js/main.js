// main.js - Dashboard Functionality

let currentFilter = '';

document.addEventListener('DOMContentLoaded', () => {
    // Make sure we're on the dashboard
    if (!document.querySelector('.dashboard-grid')) return;

    // Initial render
    updateDashboardStats();
    renderRecentActivity();

    // Event Listeners
    if (typeof onGlobalSearch === 'function') {
        onGlobalSearch((query) => {
            currentFilter = query;
            renderRecentActivity();
        });
    }
});

function updateDashboardStats() {
    const books = Storage.getBooks();
    const members = Storage.getMembers();

    const totalBooks = books.length;
    const availableBooks = books.filter(b => b.status.toLowerCase() === 'available').length;
    const issuedBooks = books.filter(b => b.status.toLowerCase() === 'issued').length;
    const totalMembers = members.length;

    // Grab stat containers
    const valueContainers = document.querySelectorAll('.dashboard-grid .value');
    if (valueContainers.length >= 4) {
        valueContainers[0].textContent = totalBooks;
        valueContainers[1].textContent = totalMembers;
        valueContainers[2].textContent = issuedBooks;
        valueContainers[3].textContent = availableBooks;
    }
}

function renderRecentActivity() {
    const activityList = document.querySelector('.activity-list');
    if (!activityList) return;

    const issues = Storage.getIssues();
    const books = Storage.getBooks();
    const members = Storage.getMembers();

    // Sort issues by negative ID or just reverse to get newest first
    // Since we don't have created_at dates, let's reverse the array assuming append-only
    let recentActivities = [...issues].reverse();

    if (currentFilter) {
        recentActivities = recentActivities.filter(issue => {
            const book = books.find(b => b.id === issue.bookId);
            const member = members.find(m => m.id === issue.memberId);
            const bookTitle = (book ? book.title : "").toLowerCase();
            const memberName = (member ? member.name : "").toLowerCase();
            return bookTitle.includes(currentFilter) || memberName.includes(currentFilter);
        });
    }

    recentActivities = recentActivities.slice(0, 5);

    if (recentActivities.length === 0) {
        renderEmptyState(activityList, "No recent activity");
        return;
    }

    let html = '';

    recentActivities.forEach(issue => {
        const book = books.find(b => b.id === issue.bookId);
        const member = members.find(m => m.id === issue.memberId);

        // Failsafe string if data was deleted
        const bookTitle = book ? book.title : "Unknown Book";
        const memberName = member ? member.name : "Unknown Member";

        if (issue.returned) {
            html += `
                <div class="activity-item">
                    <div class="activity-dot" style="background-color: var(--clr-success)"></div>
                    <div class="activity-content">
                        <p><strong>${memberName}</strong> returned "${bookTitle}"</p>
                        <span>${formatDate(issue.returnDate)}</span>
                    </div>
                </div>
            `;
        } else {
            html += `
                <div class="activity-item">
                    <div class="activity-dot" style="background-color: var(--clr-warning)"></div>
                    <div class="activity-content">
                        <p><strong>${memberName}</strong> borrowed "${bookTitle}"</p>
                        <span>${formatDate(issue.issueDate)}</span>
                    </div>
                </div>
            `;
        }
    });

    activityList.innerHTML = html;
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}
