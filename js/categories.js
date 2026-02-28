// categories.js

document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('categories-grid');
    const addBtn = document.querySelector('.page-header .btn-primary');
    const modalOverlay = document.getElementById('cat-modal-overlay');
    const catForm = document.getElementById('cat-form');
    const closeBtn = document.getElementById('close-cat-modal');
    const cancelBtn = document.getElementById('cancel-cat-modal');
    const modalTitle = document.getElementById('cat-modal-title');

    let currentFilter = '';

    renderCategories();

    // Event Listeners
    if (typeof onGlobalSearch === 'function') {
        onGlobalSearch((query) => {
            currentFilter = query;
            renderCategories();
        });
    }

    addBtn.addEventListener('click', () => openModal());
    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModal();
    });
    catForm.addEventListener('submit', (e) => {
        e.preventDefault();
        saveCategory();
    });

    function getCategories() {
        // Derive categories from actual books in storage + any custom ones
        const books = Storage.getBooks();
        const customCats = JSON.parse(localStorage.getItem('librium_categories')) || [];

        // Build a map from book category counts
        const catMap = {};
        books.forEach(book => {
            const cat = book.category || 'Uncategorized';
            catMap[cat] = (catMap[cat] || 0) + 1;
        });

        // Merge with custom categories (those not derived from books)
        customCats.forEach(c => {
            if (!catMap.hasOwnProperty(c.name)) {
                catMap[c.name] = 0;
            }
        });

        return Object.entries(catMap).map(([name, count]) => ({ name, count }));
    }

    function renderCategories() {
        if (!grid) return;

        let categories = getCategories();

        if (currentFilter) {
            categories = categories.filter(cat =>
                cat.name.toLowerCase().includes(currentFilter)
            );
        }

        if (categories.length === 0) {
            grid.innerHTML = `<div style="grid-column: 1 / -1;"><div class="empty-state"><i data-lucide="tags" class="empty-state-icon"></i><h3>No categories yet</h3></div></div>`;
            if (typeof lucide !== 'undefined') lucide.createIcons({ root: grid });
            return;
        }

        grid.innerHTML = '';
        const colorPalette = [
            'var(--clr-primary)', 'var(--clr-secondary)', 'var(--clr-accent)',
            'var(--clr-warning)', 'var(--clr-danger)', '#06B6D4', '#8B5CF6', '#EC4899'
        ];

        categories.forEach((cat, i) => {
            const color = colorPalette[i % colorPalette.length];
            const card = document.createElement('div');
            card.className = 'card';
            card.style = 'display: flex; justify-content: space-between; align-items: center;';
            card.innerHTML = `
                <div style="display: flex; align-items: center; gap: 0.875rem;">
                    <div style="width: 42px; height: 42px; border-radius: var(--radius-md); background-color: ${color}22; display: flex; align-items: center; justify-content: center; color: ${color};">
                        <i data-lucide="tag" width="20" height="20"></i>
                    </div>
                    <div>
                        <h3 style="margin-bottom: 0.25rem;">${cat.name}</h3>
                        <div style="font-size: 0.875rem; color: var(--clr-text-muted);">${cat.count} Book${cat.count !== 1 ? 's' : ''}</div>
                    </div>
                </div>
                <div class="table-actions">
                    <button class="action-btn edit-cat-btn" data-name="${cat.name}" aria-label="Edit">
                        <i data-lucide="edit-2" width="18" height="18"></i>
                    </button>
                    <button class="action-btn delete delete-cat-btn" data-name="${cat.name}" aria-label="Delete">
                        <i data-lucide="trash-2" width="18" height="18"></i>
                    </button>
                </div>
            `;
            grid.appendChild(card);
        });

        if (typeof lucide !== 'undefined') lucide.createIcons({ root: grid });

        document.querySelectorAll('.edit-cat-btn').forEach(btn => {
            btn.addEventListener('click', (e) => openModal(e.currentTarget.dataset.name));
        });
        document.querySelectorAll('.delete-cat-btn').forEach(btn => {
            btn.addEventListener('click', (e) => confirmDeleteCat(e.currentTarget.dataset.name));
        });
    }

    function openModal(existingName = null) {
        catForm.reset();
        if (existingName) {
            modalTitle.textContent = 'Edit Category';
            document.getElementById('cat-old-name').value = existingName;
            document.getElementById('cat-name').value = existingName;
        } else {
            modalTitle.textContent = 'Add Category';
            document.getElementById('cat-old-name').value = '';
        }
        modalOverlay.classList.add('active');
    }

    function closeModal() {
        modalOverlay.classList.remove('active');
    }

    function saveCategory() {
        const oldName = document.getElementById('cat-old-name').value.trim();
        const newName = document.getElementById('cat-name').value.trim();

        if (!newName) {
            showToast("Category name cannot be empty", "error");
            return;
        }

        if (oldName && oldName !== newName) {
            // Rename: update all books with this category
            const books = Storage.getBooks();
            books.forEach(book => {
                if (book.category === oldName) book.category = newName;
            });
            Storage.saveBooks(books);
            showToast(`Category renamed to "${newName}"`);
        } else if (!oldName) {
            // New custom category — store in a custom list
            let customCats = JSON.parse(localStorage.getItem('librium_categories')) || [];
            if (customCats.find(c => c.name === newName)) {
                showToast("Category already exists", "error");
                return;
            }
            customCats.push({ name: newName });
            localStorage.setItem('librium_categories', JSON.stringify(customCats));
            showToast(`Category "${newName}" added`);
        } else {
            showToast("No changes made", "error");
            closeModal();
            return;
        }

        closeModal();
        renderCategories();
    }

    function confirmDeleteCat(name) {
        const books = Storage.getBooks();
        const count = books.filter(b => b.category === name).length;
        if (count > 0) {
            showToast(`Cannot delete "${name}": ${count} book(s) are assigned to it`, "error");
            return;
        }
        showConfirm(
            `Delete category "${name}"? This action cannot be undone.`,
            () => {
                let customCats = JSON.parse(localStorage.getItem('librium_categories')) || [];
                customCats = customCats.filter(c => c.name !== name);
                localStorage.setItem('librium_categories', JSON.stringify(customCats));
                showToast(`Category "${name}" deleted`);
                renderCategories();
            }
        );
    }
});
