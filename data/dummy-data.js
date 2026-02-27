// Mock Data for Librium

const books = [
    { id: 'b1', title: 'The Pragmatic Programmer', author: 'David Thomas, Andrew Hunt', category: 'Programming', isbn: '978-0135957059', status: 'available' },
    { id: 'b2', title: 'Atomic Habits', author: 'James Clear', category: 'Self-Help', isbn: '978-0735211292', status: 'issued' },
    { id: 'b3', title: 'Clean Code', author: 'Robert C. Martin', category: 'Programming', isbn: '978-0132350884', status: 'available' },
    { id: 'b4', title: 'Design Patterns', author: 'Erich Gamma', category: 'Programming', isbn: '978-0201633610', status: 'issued' }
];

const members = [
    { id: 'LIB-2023-0142', name: 'John Doe', email: 'john.doe@example.com', phone: '(555) 123-4567', borrowedCounter: 2, status: 'active' },
    { id: 'LIB-2023-0891', name: 'Sara Smith', email: 'sara.smith@example.com', phone: '(555) 987-6543', borrowedCounter: 0, status: 'active' },
    { id: 'LIB-2022-1105', name: 'Michael Lee', email: 'm.lee@example.com', phone: '(555) 456-7890', borrowedCounter: 5, status: 'suspended' },
    { id: 'LIB-2021-0421', name: 'Emma Wilson', email: 'emma.w@example.com', phone: '(555) 321-7654', borrowedCounter: 1, status: 'active' }
];

const categories = [
    { name: 'Programming', count: 4250 },
    { name: 'Self-Help', count: 1820 },
    { name: 'Fiction', count: 3105 },
    { name: 'Science', count: 1430 },
    { name: 'History', count: 980 },
    { name: 'Biography', count: 865 }
];

const issues = [
    { id: 'i1', bookId: 'b2', memberId: 'LIB-2023-0142', issueDate: '2023-10-15', returnDate: '2023-10-29', isReturned: false },
    { id: 'i2', bookId: 'b4', memberId: 'LIB-2021-0421', issueDate: '2023-09-28', returnDate: '2023-10-12', isReturned: false },
    { id: 'i3', bookId: 'b1', memberId: 'LIB-2022-1105', issueDate: '2023-10-20', returnDate: '2023-11-03', isReturned: false }
];

function initializeDummyData() {
    if (!localStorage.getItem('librium_books')) localStorage.setItem('librium_books', JSON.stringify(books));
    if (!localStorage.getItem('librium_members')) localStorage.setItem('librium_members', JSON.stringify(members));
    if (!localStorage.getItem('librium_categories')) localStorage.setItem('librium_categories', JSON.stringify(categories));
    if (!localStorage.getItem('librium_issues')) localStorage.setItem('librium_issues', JSON.stringify(issues));
}

// Call on inclusion
initializeDummyData();
