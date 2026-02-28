// auth.js

const Auth = {
    // Default credentials (stored encoded)
    getCredentials: () => {
        const saved = JSON.parse(localStorage.getItem('librium_creds'));
        if (!saved) {
            return {
                username: 'admin',
                password: btoa('password123'),
                recovery: { question: 'pet', answer: btoa('buddy') }
            };
        }
        if (!saved.recovery) {
            saved.recovery = { question: 'pet', answer: btoa('buddy') };
        }
        return saved;
    },

    saveCredentials: (creds) => {
        const encodedCreds = {
            ...creds,
            password: btoa(creds.password),
            recovery: {
                question: creds.recovery.question,
                answer: btoa(creds.recovery.answer)
            }
        };
        localStorage.setItem('librium_creds', JSON.stringify(encodedCreds));
    },

    login: (username, password, remember = false) => {
        const creds = Auth.getCredentials();
        const encodedInput = btoa(password);

        if (username === creds.username && encodedInput === creds.password) {
            const session = {
                user: username,
                loginTime: new Date().getTime(),
                expires: remember ? null : new Date().getTime() + (2 * 60 * 60 * 1000)
            };

            const storage = remember ? localStorage : sessionStorage;
            storage.setItem('librium_session', JSON.stringify(session));
            return true;
        }
        return false;
    },

    register: (username, password, recovery) => {
        Auth.saveCredentials({
            username: username,
            password: password,
            recovery: recovery
        });
        return true;
    },

    logout: () => {
        localStorage.removeItem('librium_session');
        sessionStorage.removeItem('librium_session');
        window.location.href = 'login.html';
    },

    isAuthenticated: () => {
        let session = JSON.parse(localStorage.getItem('librium_session')) ||
            JSON.parse(sessionStorage.getItem('librium_session'));

        if (!session) return false;

        if (session.expires && new Date().getTime() > session.expires) {
            Auth.logout();
            return false;
        }

        return true;
    },

    checkAccess: () => {
        const path = window.location.pathname;
        const isLoginPage = path.endsWith('login.html');
        const isRegisterPage = path.endsWith('register.html');
        const isForgotPage = path.endsWith('forgot-password.html');

        if (!Auth.isAuthenticated() && !isLoginPage && !isRegisterPage && !isForgotPage) {
            window.location.href = 'login.html';
        } else if (Auth.isAuthenticated() && (isLoginPage || isRegisterPage || isForgotPage)) {
            window.location.href = 'index.html';
        }
    }
};

if (typeof document !== 'undefined') {
    Auth.checkAccess();
}

document.addEventListener('DOMContentLoaded', () => {
    // Utility for toasts if ui.js isn't linked (like on auth pages)
    const authToast = (msg, type = 'success') => {
        if (window.showToast) {
            window.showToast(msg, type);
        } else {
            // Simple fallback if ui.js isn't there
            const container = document.getElementById('recovery-error') || document.getElementById('login-error') || document.getElementById('register-error');
            if (container) {
                const textSpan = container.querySelector('span');
                if (textSpan) textSpan.textContent = msg;
                container.classList.add('show');
                // Change style based on type if needed
                if (type === 'error') {
                    container.style.backgroundColor = '#FEF2F2';
                    container.style.color = '#B91C1C';
                }
            }
        }
    };

    // Login Form
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        const params = new URLSearchParams(window.location.search);
        if (params.get('registered')) {
            authToast("Account created! Please sign in.");
        }
        if (params.get('reset')) {
            authToast("Password reset successful! Sign in now.");
        }

        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value.trim();
            const password = document.getElementById('password').value;
            const remember = document.getElementById('remember-me').checked;

            if (Auth.login(username, password, remember)) {
                window.location.href = 'index.html';
            } else {
                authToast("Invalid username or password.", "error");
                document.querySelector('.auth-card')?.classList.add('shake-anim');
                setTimeout(() => document.querySelector('.auth-card')?.classList.remove('shake-anim'), 400);
            }
        });
    }

    // Registration Form
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('reg-username').value.trim();
            const password = document.getElementById('reg-password').value;
            const confirm = document.getElementById('confirm-password').value;
            const question = document.getElementById('security-question').value;
            const answer = document.getElementById('security-answer').value.trim();

            if (password !== confirm) {
                authToast("Passwords do not match.", "error");
                return;
            }

            if (password.length < 6) {
                authToast("Password must be at least 6 characters.", "error");
                return;
            }

            if (Auth.register(username, password, { question, answer })) {
                window.location.href = 'login.html?registered=true';
            }
        });
    }

    // Recovery Flow Handling
    const identifyForm = document.getElementById('identify-form');
    const answerForm = document.getElementById('answer-form');
    const resetForm = document.getElementById('reset-form');

    let recoveryUser = null;

    if (identifyForm) {
        identifyForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const usernameInput = document.getElementById('recover-username').value.trim();
            const creds = Auth.getCredentials();

            // Hide previous errors
            const errorMsg = document.getElementById('recovery-error');
            if (errorMsg) errorMsg.classList.remove('show');

            if (usernameInput !== creds.username) {
                authToast("User not found.", "error");
                return;
            }

            recoveryUser = creds;

            // Map question keys to friendly text
            const questions = {
                pet: "What was your first pet's name?",
                school: "What was the name of your first school?",
                city: "In what city were you born?",
                mother: "What is your mother's maiden name?"
            };

            const questionText = questions[creds.recovery.question] || creds.recovery.question;
            const displaySpan = document.getElementById('display-question');
            if (displaySpan) displaySpan.textContent = questionText;

            // Transition
            document.getElementById('step-1').classList.remove('active');
            document.getElementById('step-2').classList.add('active');
            document.getElementById('step-hint').textContent = "Answer your security question";
        });
    }

    if (answerForm) {
        answerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const answerInput = document.getElementById('recovery-answer').value.trim();

            const errorMsg = document.getElementById('recovery-error');
            if (errorMsg) errorMsg.classList.remove('show');

            if (!recoveryUser || btoa(answerInput) !== recoveryUser.recovery.answer) {
                authToast("Incorrect answer.", "error");
                return;
            }

            document.getElementById('step-2').classList.remove('active');
            document.getElementById('step-3').classList.add('active');
            document.getElementById('step-hint').textContent = "Set your new password";
        });
    }

    if (resetForm) {
        resetForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const newPass = document.getElementById('new-pass').value;
            const confirm = document.getElementById('confirm-new-pass').value;

            if (newPass !== confirm) {
                authToast("Passwords do not match.", "error");
                return;
            }

            if (newPass.length < 6) {
                authToast("Password must be at least 6 characters.", "error");
                return;
            }

            Auth.saveCredentials({
                username: recoveryUser.username,
                password: newPass,
                recovery: {
                    question: recoveryUser.recovery.question,
                    answer: atob(recoveryUser.recovery.answer)
                }
            });

            window.location.href = 'login.html?reset=true';
        });
    }

    // Logout functionality
    document.querySelectorAll('[data-auth="logout"]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            Auth.logout();
        });
    });
});
