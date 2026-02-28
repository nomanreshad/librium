// members.js

document.addEventListener('DOMContentLoaded', () => {
    const tbody = document.querySelector('.table tbody');
    const searchInput = document.querySelector('.search-bar input');
    const addMemberBtn = document.querySelector('.page-header .btn-primary');

    const modalOverlay = document.getElementById('member-modal-overlay');
    const modalForm = document.getElementById('member-form');
    const closeBtn = document.getElementById('close-member-modal');
    const cancelBtn = document.getElementById('cancel-member-modal');
    const modalTitle = document.getElementById('member-modal-title');

    let currentFilter = '';

    renderMembers();

    // Event Listeners
    if (typeof onGlobalSearch === 'function') {
        onGlobalSearch((query) => {
            currentFilter = query;
            renderMembers();
        });
    }

    addMemberBtn.addEventListener('click', () => openModal());
    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModal();
    });
    modalForm.addEventListener('submit', (e) => {
        e.preventDefault();
        saveMember();
    });

    function renderMembers() {
        if (!tbody) return;

        let members = Storage.getMembers();
        const issues = Storage.getIssues();

        if (currentFilter) {
            members = members.filter(m =>
                m.name.toLowerCase().includes(currentFilter) ||
                m.email.toLowerCase().includes(currentFilter)
            );
        }

        if (members.length === 0) {
            tbody.innerHTML = '';
            const tr = document.createElement('tr');
            const td = document.createElement('td');
            td.colSpan = 5;
            renderEmptyState(td, currentFilter ? "No matching members found" : "No members registered yet");
            tr.appendChild(td);
            tbody.appendChild(tr);
            return;
        }

        tbody.innerHTML = '';
        members.forEach(member => {
            // Count active issued books for this member
            const borrowed = issues.filter(i => String(i.memberId) === String(member.id) && !i.returned).length;
            const status = member.status || 'active';
            const statusClass = status === 'active' ? 'badge-success' : 'badge-danger';
            const statusLabel = status.charAt(0).toUpperCase() + status.slice(1);

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>
                    <div style="display: flex; align-items: center; gap: 0.75rem;">
                        <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=4F46E5&color=fff"
                            alt="${member.name}" class="avatar">
                        <div>
                            <strong>${member.name}</strong>
                            <div style="font-size: 0.75rem; color: var(--clr-text-muted); margin-top: 0.125rem;">ID: ${member.id}</div>
                        </div>
                    </div>
                </td>
                <td>
                    <div>${member.email}</div>
                    <div style="font-size: 0.75rem; color: var(--clr-text-muted); margin-top: 0.125rem;">${member.phone}</div>
                </td>
                <td><strong>${borrowed}</strong> / 5 allowed</td>
                <td><span class="badge ${statusClass}">${statusLabel}</span></td>
                <td>
                    <div class="table-actions" style="justify-content: flex-end">
                        <button class="action-btn view-btn" data-id="${member.id}" aria-label="View Details" title="View borrowed books">
                            <i data-lucide="eye" width="18" height="18"></i>
                        </button>
                        <button class="action-btn edit-btn" data-id="${member.id}" aria-label="Edit">
                            <i data-lucide="edit-2" width="18" height="18"></i>
                        </button>
                        <button class="action-btn delete delete-btn" data-id="${member.id}" aria-label="Delete">
                            <i data-lucide="trash-2" width="18" height="18"></i>
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });

        if (typeof lucide !== 'undefined') lucide.createIcons({ root: tbody });

        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', (e) => showMemberDetails(e.currentTarget.dataset.id));
        });
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => openModal(e.currentTarget.dataset.id));
        });
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => confirmDelete(e.currentTarget.dataset.id));
        });
    }

    function showMemberDetails(memberId) {
        const member = Storage.getMembers().find(m => String(m.id) === String(memberId));
        if (!member) return;

        const issues = Storage.getIssues().filter(i => String(i.memberId) === String(memberId));
        const books = Storage.getBooks();

        const detailsOverlay = document.getElementById('member-details-overlay');
        const detailsName = document.getElementById('details-member-name');
        const detailsEmail = document.getElementById('details-member-email');
        const detailsBody = document.getElementById('details-tbody');

        detailsName.textContent = member.name;
        detailsEmail.textContent = `${member.email} · ${member.phone}`;
        const avatar = document.getElementById('details-member-avatar');
        if (avatar) avatar.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=4F46E5&color=fff`;

        if (issues.length === 0) {
            detailsBody.innerHTML = `
                <tr><td colspan="4">
                    <div class="empty-state" style="padding: 1.5rem;">
                        <i data-lucide="book-open" class="empty-state-icon"></i>
                        <h3>No books borrowed yet</h3>
                    </div>
                </td></tr>
            `;
            if (typeof lucide !== 'undefined') lucide.createIcons({ root: detailsBody });
        } else {
            detailsBody.innerHTML = '';
            issues.slice().reverse().forEach(issue => {
                const book = books.find(b => String(b.id) === String(issue.bookId));
                const title = book ? book.title : 'Unknown Book';
                const author = book ? book.author : '';
                const statusBadge = issue.returned
                    ? '<span class="badge badge-success">Returned</span>'
                    : '<span class="badge badge-danger">Active</span>';
                const returnInfo = issue.returned
                    ? `<span style="color: var(--clr-text-muted)">${formatDate(issue.returnDate)}</span>`
                    : checkOverdue(issue.returnDate);

                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>
                        <strong>${title}</strong>
                        <div style="font-size: 0.75rem; color: var(--clr-text-muted); margin-top: 0.125rem;">${author}</div>
                    </td>
                    <td>${formatDate(issue.issueDate)}</td>
                    <td>${returnInfo}</td>
                    <td>${statusBadge}</td>
                `;
                detailsBody.appendChild(tr);
            });
        }

        detailsOverlay.classList.add('active');
    }

    function checkOverdue(returnDate) {
        const today = new Date();
        const due = new Date(returnDate);
        if (due < today) {
            const days = Math.floor((today - due) / (1000 * 60 * 60 * 24));
            return `<span style="color: var(--clr-danger); font-weight: 500;">${formatDate(returnDate)} (${days}d overdue)</span>`;
        }
        return formatDate(returnDate);
    }

    function formatDate(dateString) {
        if (!dateString) return '—';
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return dateString;
        return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    }

    // Close details modal
    document.getElementById('close-details-modal').addEventListener('click', () => {
        document.getElementById('member-details-overlay').classList.remove('active');
    });
    document.getElementById('member-details-overlay').addEventListener('click', (e) => {
        if (e.target === document.getElementById('member-details-overlay'))
            document.getElementById('member-details-overlay').classList.remove('active');
    });

    function openModal(memberId = null) {
        modalForm.reset();

        if (memberId) {
            const member = Storage.getMembers().find(m => String(m.id) === String(memberId));
            if (member) {
                modalTitle.textContent = "Edit Member";
                document.getElementById('member-id').value = member.id;
                document.getElementById('member-name').value = member.name;
                document.getElementById('member-email').value = member.email;
                document.getElementById('member-phone').value = member.phone;
                document.getElementById('member-status').value = member.status || 'active';
            }
        } else {
            modalTitle.textContent = "Add New Member";
            document.getElementById('member-id').value = '';
            document.getElementById('member-status').value = 'active';
        }

        modalOverlay.classList.add('active');
    }

    function closeModal() {
        modalOverlay.classList.remove('active');
    }

    function saveMember() {
        const idInput = document.getElementById('member-id').value;
        const name = document.getElementById('member-name').value.trim();
        const email = document.getElementById('member-email').value.trim();
        const phone = document.getElementById('member-phone').value.trim();
        const status = document.getElementById('member-status').value;

        if (!name || !email || !phone) {
            showToast("Please fill all required fields", "error");
            return;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showToast("Please enter a valid email address", "error");
            return;
        }

        if (idInput) {
            Storage.updateMember({ id: parseInt(idInput), name, email, phone, status });
            showToast("Member updated successfully");
        } else {
            // Check for duplicate email
            const exists = Storage.getMembers().find(m => m.email.toLowerCase() === email.toLowerCase());
            if (exists) {
                showToast("A member with this email already exists", "error");
                return;
            }

            const newMember = {
                id: Date.now(),
                name,
                email,
                phone,
                status
            };
            Storage.addMember(newMember);
            showToast("Member added successfully");
        }

        closeModal();
        renderMembers();
    }

    function confirmDelete(id) {
        const issues = Storage.getIssues();
        const hasActiveIssue = issues.find(i => String(i.memberId) === String(id) && !i.returned);
        if (hasActiveIssue) {
            showToast("Cannot delete a member with an active book issue", "error");
            return;
        }

        const member = Storage.getMembers().find(m => String(m.id) === String(id));
        const name = member ? member.name : 'this member';

        showConfirm(
            `Delete "${name}"? This action cannot be undone.`,
            () => {
                Storage.deleteMember(parseInt(id));
                showToast("Member deleted successfully");
                renderMembers();
            }
        );
    }
});
