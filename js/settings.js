// settings.js

document.addEventListener('DOMContentLoaded', () => {
    const saveBtn = document.getElementById('save-settings');
    const cancelBtn = document.getElementById('cancel-settings');
    const updateAuthBtn = document.getElementById('update-auth-btn');
    const changeAvatarBtn = document.getElementById('change-avatar-btn');
    const avatarInput = document.getElementById('avatar-input');

    let currentAvatarData = null;

    // Load current settings
    function loadSettings() {
        const settings = Storage.getSettings();

        // Profile
        document.getElementById('first-name').value = settings.profile.firstName;
        document.getElementById('last-name').value = settings.profile.lastName;
        document.getElementById('email').value = settings.profile.email;
        currentAvatarData = settings.profile.avatar;

        // Preferences
        document.getElementById('currency').value = settings.preferences.currency;
        document.getElementById('fine-rate').value = settings.preferences.fineRate;
        document.getElementById('borrow-limit').value = settings.preferences.borrowLimit;
        document.getElementById('borrow-days').value = settings.preferences.borrowDuration;

        // Update currency symbol display
        const currencySymbolSpan = document.querySelector('.form-group div span');
        if (currencySymbolSpan) {
            const symbols = { usd: '$', eur: '€', gbp: '£', bdt: '৳' };
            currencySymbolSpan.textContent = symbols[settings.preferences.currency] || '$';
        }

        // Security & Credentials
        const creds = Auth.getCredentials();
        const questionSelect = document.getElementById('security-question');
        if (questionSelect && creds.recovery) {
            questionSelect.value = creds.recovery.question;
        }

        // Update avatar preview
        updateAvatarPreview(settings.profile.firstName, settings.profile.lastName, currentAvatarData);

        // Load username for display and edit
        const usernameField = document.getElementById('username-field');
        if (usernameField) usernameField.value = creds.username;
        const newUsernameInput = document.getElementById('new-username');
        if (newUsernameInput) newUsernameInput.value = creds.username;
    }

    function updateAvatarPreview(first, last, customAvatar = null) {
        const name = `${first} ${last}`;
        const avatarImg = document.getElementById('profile-avatar-img');
        if (avatarImg) {
            avatarImg.src = customAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=4F46E5&color=fff&size=100`;
        }
    }

    function saveSettings() {
        const firstName = document.getElementById('first-name').value.trim();
        const lastName = document.getElementById('last-name').value.trim();
        const email = document.getElementById('email').value.trim();

        const currency = document.getElementById('currency').value;
        const fineRate = parseFloat(document.getElementById('fine-rate').value);
        const borrowLimit = parseInt(document.getElementById('borrow-limit').value);
        const borrowDuration = parseInt(document.getElementById('borrow-days').value);

        if (!firstName || !lastName || !email) {
            showToast("Please fill all profile fields", "error");
            return;
        }

        const newSettings = {
            profile: { firstName, lastName, email, avatar: currentAvatarData },
            preferences: { currency, fineRate, borrowLimit, borrowDuration }
        };

        Storage.saveSettings(newSettings);
        showToast("Settings saved successfully!");

        // Update header profile instantly
        updateHeaderProfile(firstName, lastName, currentAvatarData);
        updateAvatarPreview(firstName, lastName, currentAvatarData);
    }

    function updateHeaderProfile(first, last, customAvatar = null) {
        const name = `${first} ${last}`;
        const headerAvatar = document.querySelector('.header .user-profile img');
        if (headerAvatar) {
            headerAvatar.src = customAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=4F46E5&color=fff`;
        }
    }

    function handleAvatarChange(e) {
        const file = e.target.files[0];
        if (!file) return;

        // Check file size (limit to 1MB for localStorage safety)
        if (file.size > 1024 * 1024) {
            showToast("Image is too large. Please select an image under 1MB.", "error");
            return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
            currentAvatarData = event.target.result;
            const first = document.getElementById('first-name').value;
            const last = document.getElementById('last-name').value;
            updateAvatarPreview(first, last, currentAvatarData);
            showToast("Avatar preview updated. Save changes to keep it.");
        };
        reader.readAsDataURL(file);
    }

    function updateSecurity() {
        const current = document.getElementById('current-password').value;
        const newUsername = document.getElementById('new-username').value.trim();
        const newPass = document.getElementById('new-password').value;
        const newQuestion = document.getElementById('security-question').value;
        const newAnswer = document.getElementById('security-answer').value.trim();

        if (!current) {
            showToast("Enter current password to make security changes", "error");
            return;
        }

        const creds = Auth.getCredentials();

        if (btoa(current) !== creds.password) {
            showToast("Current password is incorrect", "error");
            return;
        }

        // Prepare new credentials
        const updatedCreds = {
            username: newUsername || creds.username,
            password: newPass || current, // Keep old password if new one is empty
            recovery: {
                question: newQuestion || (creds.recovery ? creds.recovery.question : 'pet'),
                answer: newAnswer || (creds.recovery ? atob(creds.recovery.answer) : 'buddy')
            }
        };

        Auth.saveCredentials(updatedCreds);

        showToast("Security settings updated successfully!");

        // Sync display
        const usernameDisplay = document.getElementById('username-field');
        if (usernameDisplay) usernameDisplay.value = updatedCreds.username;

        // Clear sensitive fields
        document.getElementById('current-password').value = '';
        document.getElementById('new-password').value = '';
        document.getElementById('security-answer').value = '';
    }

    // Initialize
    loadSettings();

    // Listeners
    if (saveBtn) saveBtn.addEventListener('click', saveSettings);
    if (cancelBtn) cancelBtn.addEventListener('click', loadSettings);
    if (updateAuthBtn) updateAuthBtn.addEventListener('click', updateSecurity);

    if (changeAvatarBtn) {
        changeAvatarBtn.addEventListener('click', () => avatarInput.click());
    }
    if (avatarInput) {
        avatarInput.addEventListener('change', handleAvatarChange);
    }

    // Dynamic avatar preview on name change
    document.getElementById('first-name').addEventListener('input', (e) => {
        const last = document.getElementById('last-name').value;
        updateAvatarPreview(e.target.value, last, currentAvatarData);
    });
    document.getElementById('last-name').addEventListener('input', (e) => {
        const first = document.getElementById('first-name').value;
        updateAvatarPreview(first, e.target.value, currentAvatarData);
    });

    // Update currency symbol display
    const currencySelect = document.getElementById('currency');
    const currencySymbolSpan = document.querySelector('.form-group div span');
    if (currencySelect && currencySymbolSpan) {
        currencySelect.addEventListener('change', (e) => {
            const symbols = { usd: '$', eur: '€', gbp: '£', bdt: '৳' };
            currencySymbolSpan.textContent = symbols[e.target.value] || '$';
        });
    }
});
