// issue.js

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('issue-form');
    const memberSelect = document.getElementById('member-select');
    const bookSelect = document.getElementById('book-select');
    const issueDateInput = document.getElementById('issue-date');
    const returnDateInput = document.getElementById('return-date');

    // Set default dates based on settings
    const settings = Storage.getSettings();
    const duration = settings.preferences.borrowDuration || 14;

    const today = new Date();
    const returnDefault = new Date();
    returnDefault.setDate(today.getDate() + duration);

    issueDateInput.value = formatDateInput(today);
    returnDateInput.value = formatDateInput(returnDefault);

    let currentFilter = '';

    // Populate dropdowns
    populateDropdowns();

    if (typeof onGlobalSearch === 'function') {
        onGlobalSearch((query) => {
            currentFilter = query;
            populateDropdowns();
        });
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        issueBook();
    });

    function populateDropdowns() {
        const members = Storage.getMembers();
        const books = Storage.getBooks();
        const issues = Storage.getIssues();

        // Members dropdown
        memberSelect.innerHTML = '<option value="" disabled selected>Search and select member...</option>';
        members.forEach(member => {
            if (currentFilter && !member.name.toLowerCase().includes(currentFilter) && !String(member.id).includes(currentFilter)) {
                return;
            }
            const opt = document.createElement('option');
            opt.value = member.id;
            opt.textContent = `${member.name} (${member.id})`;
            memberSelect.appendChild(opt);
        });

        // Books dropdown — only Available ones
        bookSelect.innerHTML = '<option value="" disabled selected>Search and select book...</option>';
        books.forEach(book => {
            if (currentFilter && !book.title.toLowerCase().includes(currentFilter) && !book.author.toLowerCase().includes(currentFilter)) {
                return;
            }
            const isAvailable = book.status.toLowerCase() === 'available';
            const opt = document.createElement('option');
            opt.value = book.id;
            if (isAvailable) {
                opt.textContent = `${book.title} — ${book.author}`;
            } else {
                opt.textContent = `${book.title} (Currently Issued)`;
                opt.disabled = true;
            }
            bookSelect.appendChild(opt);
        });
    }

    function issueBook() {
        const memberId = memberSelect.value;
        const bookId = bookSelect.value;
        const issueDate = issueDateInput.value;
        const returnDate = returnDateInput.value;

        if (!memberId || !bookId || !issueDate || !returnDate) {
            showToast("Please fill all fields before issuing", "error");
            return;
        }

        if (new Date(returnDate) <= new Date(issueDate)) {
            showToast("Return date must be after issue date", "error");
            return;
        }

        const books = Storage.getBooks();
        const book = books.find(b => String(b.id) === String(bookId));

        if (!book) {
            showToast("Book not found", "error");
            return;
        }

        if (book.status.toLowerCase() !== 'available') {
            showToast("This book is already issued", "error");
            return;
        }

        // Check borrow limit
        const issues = Storage.getIssues();
        const activeIssues = issues.filter(i => String(i.memberId) === String(memberId) && !i.returned);

        if (activeIssues.length >= settings.preferences.borrowLimit) {
            showToast(`Member has reached the limit of ${settings.preferences.borrowLimit} books`, "error");
            return;
        }

        // Change book status to Issued
        book.status = 'Issued';
        Storage.updateBook(book);

        // Create issue record
        const newIssue = {
            id: Date.now(),
            bookId: book.id,
            memberId: parseInt(memberId),
            issueDate,
            returnDate,
            returned: false
        };
        Storage.addIssue(newIssue);

        showToast(`"${book.title}" issued successfully!`);

        // Reset form and re-populate dropdowns
        form.reset();
        issueDateInput.value = formatDateInput(new Date());
        const ret = new Date();
        ret.setDate(ret.getDate() + duration);
        returnDateInput.value = formatDateInput(ret);
        populateDropdowns();
    }

    function formatDateInput(date) {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }
});
