// books.js

document.addEventListener('DOMContentLoaded', () => {
    const tbody = document.querySelector('.table tbody');
    const searchInput = document.querySelector('.search-bar input');
    const addBookBtn = document.querySelector('.page-header .btn-primary');

    // Modal elements
    const modalOverlay = document.getElementById('book-modal-overlay');
    const modalForm = document.getElementById('book-form');
    const closeBtn = document.getElementById('close-book-modal');
    const cancelBtn = document.getElementById('cancel-book-modal');
    const modalTitle = document.getElementById('book-modal-title');

    let currentFilter = '';
    let editingBookId = null; // Track editing ID in JS, not DOM

    // Initial render
    renderBooks();

    // Event Listeners
    if (typeof onGlobalSearch === 'function') {
        onGlobalSearch((query) => {
            currentFilter = query;
            renderBooks();
        });
    }

    addBookBtn.addEventListener('click', () => openModal());
    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModal();
    });
    modalForm.addEventListener('submit', (e) => {
        e.preventDefault();
        saveBook();
    });

    // Render Function
    function renderBooks() {
        if (!tbody) return;

        let books = Storage.getBooks();

        if (currentFilter) {
            books = books.filter(b =>
                b.title.toLowerCase().includes(currentFilter) ||
                b.author.toLowerCase().includes(currentFilter)
            );
        }

        if (books.length === 0) {
            tbody.innerHTML = '';
            const tr = document.createElement('tr');
            const td = document.createElement('td');
            td.colSpan = 5;
            renderEmptyState(td, currentFilter ? "No matching books found" : "No books available in the catalog");
            tr.appendChild(td);
            tbody.appendChild(tr);
            return;
        }

        tbody.innerHTML = '';
        books.forEach(book => {
            const tr = document.createElement('tr');
            const statusClass = book.status.toLowerCase() === 'available' ? 'badge-success' : 'badge-danger';
            const initials = book.title.substring(0, 2).toUpperCase();

            const viewBtn = `
                <button class="action-btn view-btn" data-id="${book.id}" aria-label="View Details" title="View borrow details">
                    <i data-lucide="eye" width="18" height="18"></i>
                </button>`;

            tr.innerHTML = `
                <td>
                    <div class="book-cell">
                        <div class="book-cover" style="background-color: var(--clr-primary); color: white; display: flex; align-items: center; justify-content: center; font-weight: bold;">
                            ${initials}
                        </div>
                        <div>
                            <strong>${book.title}</strong>
                            <div style="font-size: 0.75rem; color: var(--clr-text-muted); margin-top: 0.125rem;">ID: ${book.id}</div>
                        </div>
                    </div>
                </td>
                <td>${book.author}</td>
                <td>${book.category}</td>
                <td><span class="badge ${statusClass}">${book.status}</span></td>
                <td>
                    <div class="table-actions" style="justify-content: flex-end">
                        ${viewBtn}
                        <button class="action-btn edit-btn" data-id="${book.id}" aria-label="Edit"><i data-lucide="edit-2" width="18" height="18"></i></button>
                        <button class="action-btn delete delete-btn" data-id="${book.id}" aria-label="Delete"><i data-lucide="trash-2" width="18" height="18"></i></button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });

        if (typeof lucide !== 'undefined') lucide.createIcons({ root: tbody });

        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', (e) => showBookBorrower(e.currentTarget.dataset.id));
        });
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => openModal(e.currentTarget.dataset.id));
        });
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => confirmDelete(e.currentTarget.dataset.id));
        });
    }

    function showBookBorrower(bookId) {
        const books = Storage.getBooks();
        const book = books.find(b => String(b.id) === String(bookId));
        if (!book) return;

        const issues = Storage.getIssues();
        const activeIssue = issues.find(i => String(i.bookId) === String(bookId) && !i.returned);
        const members = Storage.getMembers();
        const member = activeIssue ? members.find(m => String(m.id) === String(activeIssue.memberId)) : null;

        const overlay = document.getElementById('book-borrower-overlay');
        document.getElementById('borrower-book-title').textContent = book.title;
        document.getElementById('borrower-book-author').textContent = book.author;

        const contentEl = document.getElementById('borrower-details-content');

        if (!activeIssue || !member) {
            contentEl.innerHTML = `
                <div style="text-align: center; padding: 2rem;">
                    <div style="margin-bottom: 1rem; color: var(--clr-success); display: flex; justify-content: center;">
                        <i data-lucide="check-circle" width="48" height="48"></i>
                    </div>
                    <h3 style="margin-bottom: 0.5rem;">Currently Available</h3>
                    <p style="color: var(--clr-text-muted); font-size: 0.875rem;">This book is currently on the shelf and available for issuance.</p>
                </div>
            `;
            if (typeof lucide !== 'undefined') lucide.createIcons({ root: contentEl });
        } else {
            const today = new Date();
            const due = new Date(activeIssue.returnDate);
            const isOverdue = due < today;
            const daysLeft = Math.floor((due - today) / (1000 * 60 * 60 * 24));
            const daysOverdue = Math.floor((today - due) / (1000 * 60 * 60 * 24));

            const dueDateDisplay = isOverdue
                ? `<span style="color: var(--clr-danger); font-weight: 600;">${formatDate(activeIssue.returnDate)} <span style="font-size:0.8em;">(${daysOverdue} day${daysOverdue !== 1 ? 's' : ''} overdue)</span></span>`
                : `<span style="color: var(--clr-success); font-weight: 500;">${formatDate(activeIssue.returnDate)} <span style="font-size:0.8em;">(${daysLeft} day${daysLeft !== 1 ? 's' : ''} left)</span></span>`;

            contentEl.innerHTML = `
                <div style="display: flex; align-items: center; gap: 1rem; padding: 1rem; background: var(--clr-bg); border-radius: var(--radius-md); margin-bottom: 1rem;">
                    <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=4F46E5&color=fff"
                        alt="${member.name}" class="avatar" style="width: 48px; height: 48px;">
                    <div>
                        <strong style="font-size: 1rem;">${member.name}</strong>
                        <div style="font-size: 0.875rem; color: var(--clr-text-muted); margin-top: 0.25rem;">${member.email}</div>
                        <div style="font-size: 0.875rem; color: var(--clr-text-muted);">${member.phone}</div>
                    </div>
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                    <div style="padding: 0.875rem; background: var(--clr-bg); border-radius: var(--radius-md);">
                        <div style="font-size: 0.75rem; color: var(--clr-text-muted); margin-bottom: 0.25rem; text-transform: uppercase; letter-spacing: 0.05em;">Issued On</div>
                        <div style="font-weight: 500;">${formatDate(activeIssue.issueDate)}</div>
                    </div>
                    <div style="padding: 0.875rem; background: var(--clr-bg); border-radius: var(--radius-md);">
                        <div style="font-size: 0.75rem; color: var(--clr-text-muted); margin-bottom: 0.25rem; text-transform: uppercase; letter-spacing: 0.05em;">Due Date</div>
                        <div>${dueDateDisplay}</div>
                    </div>
                </div>
            `;
        }

        overlay.classList.add('active');
    }

    function formatDate(dateString) {
        if (!dateString) return '—';
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return dateString;
        return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    }

    // Close book borrower modal
    document.getElementById('close-borrower-modal').addEventListener('click', () => {
        document.getElementById('book-borrower-overlay').classList.remove('active');
    });
    document.getElementById('book-borrower-overlay').addEventListener('click', (e) => {
        if (e.target === document.getElementById('book-borrower-overlay'))
            document.getElementById('book-borrower-overlay').classList.remove('active');
    });

    // Modal Logic — uses editingBookId JS variable, NOT a hidden DOM input
    function openModal(bookId = null) {
        // Manually clear fields instead of form.reset() to preserve editingBookId flow
        document.getElementById('book-title').value = '';
        document.getElementById('book-author').value = '';
        document.getElementById('book-category').value = '';

        const statusSelect = document.getElementById('book-status');
        const statusHint = document.getElementById('book-status-hint');
        statusSelect.value = 'Available';
        statusSelect.disabled = false;
        if (statusHint) statusHint.style.display = 'none';

        if (bookId) {
            const book = Storage.getBooks().find(b => String(b.id) === String(bookId));
            if (book) {
                editingBookId = book.id;
                modalTitle.textContent = "Edit Book";
                document.getElementById('book-title').value = book.title;
                document.getElementById('book-author').value = book.author;
                document.getElementById('book-category').value = book.category;
                statusSelect.value = book.status;

                // Lock status if book is currently issued
                if (book.status.toLowerCase() === 'issued') {
                    statusSelect.disabled = true;
                    if (statusHint) {
                        statusHint.textContent = 'Return the book first to change its status.';
                        statusHint.style.display = 'block';
                    }
                }
            }
        } else {
            editingBookId = null;
            modalTitle.textContent = "Add New Book";
        }

        modalOverlay.classList.add('active');
    }

    function closeModal() {
        editingBookId = null;
        modalOverlay.classList.remove('active');
    }

    function saveBook() {
        const title = document.getElementById('book-title').value.trim();
        const author = document.getElementById('book-author').value.trim();
        const category = document.getElementById('book-category').value;
        const status = document.getElementById('book-status').value;

        if (!title || !author || !category) {
            showToast("Please fill all required fields", "error");
            return;
        }

        if (editingBookId !== null) {
            // Update existing book — use the stored JS id directly
            const updatedBook = { id: editingBookId, title, author, category, status };
            Storage.updateBook(updatedBook);
            showToast("Book updated successfully");
        } else {
            // Add new book
            const newBook = { id: Date.now(), title, author, category, status };
            Storage.addBook(newBook);
            showToast("Book added successfully");
        }

        closeModal();
        renderBooks();
    }

    function confirmDelete(id) {
        const book = Storage.getBooks().find(b => String(b.id) === String(id));
        if (!book) return;

        if (book.status.toLowerCase() === 'issued') {
            showToast("Cannot delete a book that is currently issued.", "error");
            return;
        }

        showConfirm(
            `Delete "${book.title}"? This action cannot be undone.`,
            () => {
                Storage.deleteBook(id);
                showToast("Book deleted successfully");
                renderBooks();
            }
        );
    }
});
