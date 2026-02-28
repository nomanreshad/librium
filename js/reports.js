// reports.js

let currentFilter = '';

document.addEventListener('DOMContentLoaded', () => {
    renderReports();

    if (typeof onGlobalSearch === 'function') {
        onGlobalSearch((query) => {
            currentFilter = query;
            renderReports();
        });
    }

    const jsonBtn = document.getElementById('export-json');
    const csvBtn = document.getElementById('export-csv');

    if (jsonBtn) jsonBtn.addEventListener('click', exportData);
    if (csvBtn) csvBtn.addEventListener('click', exportCSV);
});

function renderReports() {
    renderCategoryChart();
    renderOverdueTable();
    renderSummaryStats();
}

function renderSummaryStats() {
    const books = Storage.getBooks();
    const members = Storage.getMembers();
    const issues = Storage.getIssues();

    const statIds = {
        totalBooks: document.getElementById('stat-total-books'),
        totalMembers: document.getElementById('stat-total-members'),
        totalIssued: document.getElementById('stat-total-issued'),
        totalReturned: document.getElementById('stat-total-returned'),
    };

    if (statIds.totalBooks) statIds.totalBooks.textContent = books.length;
    if (statIds.totalMembers) statIds.totalMembers.textContent = members.length;
    if (statIds.totalIssued) statIds.totalIssued.textContent = issues.filter(i => !i.returned).length;
    if (statIds.totalReturned) statIds.totalReturned.textContent = issues.filter(i => i.returned).length;
}

function renderCategoryChart() {
    const chartContainer = document.getElementById('category-chart');
    if (!chartContainer) return;

    const books = Storage.getBooks();

    if (books.length === 0) {
        chartContainer.innerHTML = '<div class="empty-state" style="padding: 1.5rem;"><h3>No books to display</h3></div>';
        return;
    }

    // Count books by category
    const catMap = {};
    books.forEach(b => {
        const cat = b.category || 'Uncategorized';
        catMap[cat] = (catMap[cat] || 0) + 1;
    });

    const total = books.length;
    const colors = [
        'var(--clr-primary)', 'var(--clr-secondary)', 'var(--clr-accent)',
        'var(--clr-warning)', 'var(--clr-danger)', '#06B6D4', '#8B5CF6', '#EC4899'
    ];

    const sorted = Object.entries(catMap).sort((a, b) => b[1] - a[1]);

    chartContainer.innerHTML = '';
    sorted.forEach(([name, count], i) => {
        const pct = Math.round((count / total) * 100);
        const color = colors[i % colors.length];
        const row = document.createElement('div');
        row.innerHTML = `
            <div style="display: flex; justify-content: space-between; margin-bottom: 0.25rem; font-size: 0.875rem;">
                <span>${name}</span>
                <strong>${pct}% (${count})</strong>
            </div>
            <div style="height: 8px; background-color: var(--clr-border); border-radius: 4px; overflow: hidden; margin-bottom: 0.75rem;">
                <div style="height: 100%; width: ${pct}%; background-color: ${color}; transition: width 0.5s ease;"></div>
            </div>
        `;
        chartContainer.appendChild(row);
    });
}

function renderOverdueTable() {
    const tbody = document.getElementById('overdue-tbody');
    if (!tbody) return;

    const issues = Storage.getIssues();
    const books = Storage.getBooks();
    const members = Storage.getMembers();
    const today = new Date();

    const overdue = issues.filter(i => {
        if (i.returned) return false;
        return new Date(i.returnDate) < today;
    });

    if (overdue.length === 0) {
        tbody.innerHTML = '';
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 4;
        td.innerHTML = `<div class="empty-state" style="padding: 2rem;"><i data-lucide="check-circle" class="empty-state-icon" style="color: var(--clr-success);"></i><h3>No overdue books!</h3></div>`;
        tr.appendChild(td);
        tbody.appendChild(tr);
        if (typeof lucide !== 'undefined') lucide.createIcons({ root: tbody });
        return;
    }

    tbody.innerHTML = '';
    const settings = Storage.getSettings();
    const FINE_PER_DAY = settings.preferences.fineRate;
    const currency = settings.preferences.currency;

    const symbols = { usd: '$', eur: '€', gbp: '£', bdt: '৳' };
    const symbol = symbols[currency] || '$';

    let filteredOverdue = overdue;
    if (currentFilter) {
        filteredOverdue = overdue.filter(issue => {
            const book = books.find(b => String(b.id) === String(issue.bookId));
            const member = members.find(m => String(m.id) === String(issue.memberId));
            const bookTitle = (book ? book.title : 'Unknown').toLowerCase();
            const memberName = (member ? member.name : 'Unknown').toLowerCase();
            return bookTitle.includes(currentFilter) || memberName.includes(currentFilter);
        });
    }

    filteredOverdue.forEach(issue => {
        const book = books.find(b => String(b.id) === String(issue.bookId));
        const member = members.find(m => String(m.id) === String(issue.memberId));
        const bookTitle = book ? book.title : 'Unknown';
        const memberName = member ? member.name : 'Unknown';
        const memberId = member ? member.id : '';

        const daysOverdue = Math.floor((today - new Date(issue.returnDate)) / (1000 * 60 * 60 * 24));
        const fine = (daysOverdue * FINE_PER_DAY).toFixed(2);

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${memberName}</strong><div style="font-size: 0.75rem; color: var(--clr-text-muted);">${memberId}</div></td>
            <td>${bookTitle}</td>
            <td><span style="color: var(--clr-danger); font-weight: 500;">${daysOverdue} days</span></td>
            <td>${symbol}${fine}</td>
        `;
        tbody.appendChild(tr);
    });
}

function exportData() {
    const data = {
        books: Storage.getBooks(),
        members: Storage.getMembers(),
        issues: Storage.getIssues(),
        exportedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `librium-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Data exported successfully!");
}

function exportCSV() {
    const books = Storage.getBooks();
    const members = Storage.getMembers();
    const issues = Storage.getIssues();

    if (books.length === 0 && members.length === 0 && issues.length === 0) {
        showToast("No data to export", "error");
        return;
    }

    let csvContent = "";

    // 1. Books Section
    csvContent += "=== BOOKS ===\n";
    csvContent += "ID,Title,Author,Category,Status\n";
    books.forEach(b => {
        csvContent += `${b.id},"${b.title.replace(/"/g, '""')}","${b.author.replace(/"/g, '""')}","${b.category.replace(/"/g, '""')}",${b.status}\n`;
    });

    // 2. Members Section
    csvContent += "\n=== MEMBERS ===\n";
    csvContent += "ID,Name,Email,Phone\n";
    members.forEach(m => {
        csvContent += `${m.id},"${m.name.replace(/"/g, '""')}","${m.email.replace(/"/g, '""')}","${m.phone.replace(/"/g, '""')}"\n`;
    });

    // 3. Issues Section
    csvContent += "\n=== ISSUES ===\n";
    csvContent += "ID,BookID,MemberID,IssueDate,ReturnDate,Returned\n";
    issues.forEach(i => {
        csvContent += `${i.id},${i.bookId},${i.memberId},${i.issueDate},${i.returnDate},${i.returned}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `librium-full-export-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Full data exported to CSV!");
}
