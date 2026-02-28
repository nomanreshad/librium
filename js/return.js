// return.js

let currentFilter = '';

document.addEventListener('DOMContentLoaded', () => {
    renderReturns();

    if (typeof onGlobalSearch === 'function') {
        onGlobalSearch((query) => {
            currentFilter = query;
            renderReturns();
        });
    }
});

function renderReturns() {
    const tbody = document.querySelector('.table tbody');
    if (!tbody) return;

    const issues = Storage.getIssues();
    const books = Storage.getBooks();
    const members = Storage.getMembers();

    // Only show unreturned records
    let activeIssues = issues.filter(i => !i.returned);

    if (currentFilter) {
        activeIssues = activeIssues.filter(issue => {
            const book = books.find(b => String(b.id) === String(issue.bookId));
            const member = members.find(m => String(m.id) === String(issue.memberId));
            const bookTitle = (book ? book.title : 'Unknown Book').toLowerCase();
            const memberName = (member ? member.name : 'Unknown Member').toLowerCase();
            return bookTitle.includes(currentFilter) || memberName.includes(currentFilter);
        });
    }

    if (activeIssues.length === 0) {
        tbody.innerHTML = '';
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 5;
        renderEmptyState(td, "No books are currently issued");
        tr.appendChild(td);
        tbody.appendChild(tr);
        return;
    }

    const today = new Date();
    tbody.innerHTML = '';

    activeIssues.forEach(issue => {
        const book = books.find(b => String(b.id) === String(issue.bookId));
        const member = members.find(m => String(m.id) === String(issue.memberId));

        const bookTitle = book ? book.title : 'Unknown Book';
        const bookAuthor = book ? book.author : '';
        const memberName = member ? member.name : 'Unknown Member';
        const memberId = member ? member.id : '';
        const initials = bookTitle.substring(0, 2).toUpperCase();

        const returnDate = new Date(issue.returnDate);
        const isOverdue = returnDate < today;
        const daysDiff = Math.floor((today - returnDate) / (1000 * 60 * 60 * 24));
        const returnDateDisplay = isOverdue
            ? `<span style="color: var(--clr-danger); font-weight: 500;">${formatDate(issue.returnDate)} (${daysDiff}d overdue)</span>`
            : `<span>${formatDate(issue.returnDate)}</span>`;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <div class="book-cell">
                    <div class="book-cover" style="background-color: var(--clr-primary); color: white; display: flex; align-items: center; justify-content: center; font-weight: bold;">
                        ${initials}
                    </div>
                    <div>
                        <strong>${bookTitle}</strong>
                        <div style="font-size: 0.75rem; color: var(--clr-text-muted); margin-top: 0.125rem;">${bookAuthor}</div>
                    </div>
                </div>
            </td>
            <td>
                <div><strong>${memberName}</strong></div>
                <div style="font-size: 0.75rem; color: var(--clr-text-muted); margin-top: 0.125rem;">${memberId}</div>
            </td>
            <td>${formatDate(issue.issueDate)}</td>
            <td>${returnDateDisplay}</td>
            <td style="text-align: right">
                <button class="btn btn-primary return-btn" data-issue-id="${issue.id}" data-book-id="${issue.bookId}">
                    <i data-lucide="log-in" width="16" height="16"></i> Return
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    if (typeof lucide !== 'undefined') lucide.createIcons({ root: tbody });

    document.querySelectorAll('.return-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const issueId = e.currentTarget.dataset.issueId;
            const bookId = e.currentTarget.dataset.bookId;
            returnBook(issueId, bookId);
        });
    });
}

function returnBook(issueId, bookId) {
    const issues = Storage.getIssues();
    const issue = issues.find(i => String(i.id) === String(issueId));

    if (!issue) {
        showToast("Issue record not found", "error");
        return;
    }

    if (issue.returned) {
        showToast("This book has already been returned", "error");
        return;
    }

    // Mark returned
    issue.returned = true;
    Storage.updateIssue(issue);

    // Mark book as Available
    const books = Storage.getBooks();
    const book = books.find(b => String(b.id) === String(bookId));
    if (book) {
        book.status = 'Available';
        Storage.updateBook(book);
    }

    showToast(`"${book ? book.title : 'Book'}" returned successfully!`);
    if (typeof updateNotificationBadge === 'function') updateNotificationBadge();
    renderReturns();
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}
