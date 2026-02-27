// storage.js

const Storage = {
    getBooks: () => JSON.parse(localStorage.getItem('librium_books')) || [],
    saveBooks: (books) => localStorage.setItem('librium_books', JSON.stringify(books)),

    getMembers: () => JSON.parse(localStorage.getItem('librium_members')) || [],
    saveMembers: (members) => localStorage.setItem('librium_members', JSON.stringify(members)),

    getCategories: () => JSON.parse(localStorage.getItem('librium_categories')) || [],
    saveCategories: (categories) => localStorage.setItem('librium_categories', JSON.stringify(categories)),

    getIssues: () => JSON.parse(localStorage.getItem('librium_issues')) || [],
    saveIssues: (issues) => localStorage.setItem('librium_issues', JSON.stringify(issues))
};
