// storage.js

const Storage = {
    // Books
    getBooks: () => JSON.parse(localStorage.getItem('librium_books')) || [],
    saveBooks: (books) => localStorage.setItem('librium_books', JSON.stringify(books)),
    addBook: (book) => {
        const books = Storage.getBooks();
        books.push(book);
        Storage.saveBooks(books);
    },
    updateBook: (updatedBook) => {
        const books = Storage.getBooks().map(b => String(b.id) === String(updatedBook.id) ? updatedBook : b);
        Storage.saveBooks(books);
    },
    deleteBook: (id) => {
        const books = Storage.getBooks().filter(b => String(b.id) !== String(id));
        Storage.saveBooks(books);
    },

    // Members
    getMembers: () => JSON.parse(localStorage.getItem('librium_members')) || [],
    saveMembers: (members) => localStorage.setItem('librium_members', JSON.stringify(members)),
    addMember: (member) => {
        const members = Storage.getMembers();
        members.push(member);
        Storage.saveMembers(members);
    },
    updateMember: (updatedMember) => {
        const members = Storage.getMembers().map(m => String(m.id) === String(updatedMember.id) ? updatedMember : m);
        Storage.saveMembers(members);
    },
    deleteMember: (id) => {
        const members = Storage.getMembers().filter(m => String(m.id) !== String(id));
        Storage.saveMembers(members);
    },

    // Issued Records
    getIssues: () => JSON.parse(localStorage.getItem('librium_issues')) || [],
    saveIssues: (issues) => localStorage.setItem('librium_issues', JSON.stringify(issues)),
    addIssue: (issue) => {
        const issues = Storage.getIssues();
        issues.push(issue);
        Storage.saveIssues(issues);
    },
    updateIssue: (updatedIssue) => {
        const issues = Storage.getIssues().map(i => String(i.id) === String(updatedIssue.id) ? updatedIssue : i);
        Storage.saveIssues(issues);
    },

    // Settings
    getSettings: () => {
        const defaults = {
            profile: {
                firstName: 'Admin',
                lastName: 'User',
                email: 'admin@librium.school',
                avatar: null
            },
            preferences: {
                currency: 'usd',
                fineRate: 0.50,
                borrowLimit: 5,
                borrowDuration: 14
            }
        };
        const saved = JSON.parse(localStorage.getItem('librium_settings'));
        return saved ? { ...defaults, ...saved } : defaults;
    },
    saveSettings: (settings) => localStorage.setItem('librium_settings', JSON.stringify(settings)),

    // Initialization check (optional, but good for starting fresh)
    init: () => {
        if (!localStorage.getItem('librium_books')) localStorage.setItem('librium_books', JSON.stringify([]));
        if (!localStorage.getItem('librium_members')) localStorage.setItem('librium_members', JSON.stringify([]));
        if (!localStorage.getItem('librium_issues')) localStorage.setItem('librium_issues', JSON.stringify([]));
        if (!localStorage.getItem('librium_settings')) {
            const defaults = {
                profile: { firstName: 'Admin', lastName: 'User', email: 'admin@librium.school', avatar: null },
                preferences: { currency: 'usd', fineRate: 0.50, borrowLimit: 5, borrowDuration: 14 }
            };
            localStorage.setItem('librium_settings', JSON.stringify(defaults));
        }
    }
};

Storage.init();
