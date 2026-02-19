/**
 * Creator Collab Hub - Authentication Module
 */

const AUTH_STORAGE = 'creator_collab_user';

/**
 * Check if user is authenticated
 * @returns {boolean}
 */
function isAuthenticated() {
    const user = localStorage.getItem(AUTH_STORAGE);
    return !!user;
}

/**
 * Get current logged-in user
 * @returns {Object|null}
 */
function getCurrentUser() {
    const userStr = localStorage.getItem(AUTH_STORAGE);
    if (!userStr) return null;
    try {
        return JSON.parse(userStr);
    } catch {
        return null;
    }
}

/**
 * Store user session
 * @param {Object} user
 */
function setUserSession(user) {
    localStorage.setItem(AUTH_STORAGE, JSON.stringify(user));
}

/**
 * Clear user session (logout)
 */
function logout() {
    localStorage.removeItem(AUTH_STORAGE);
}

/**
 * Initialize animated input fields
 */
function initAuthInputs() {
    document.querySelectorAll('.input-group input, .input-group textarea').forEach(input => {
        input.addEventListener('focus', () => input.parentElement.classList.add('focused'));
        input.addEventListener('blur', () => {
            input.parentElement.classList.remove('focused');
            if (input.value) input.classList.add('has-value');
            else input.classList.remove('has-value');
        });
        if (input.value) input.classList.add('has-value');
    });
}

/**
 * Initialize password visibility toggle
 */
function initPasswordToggle() {
    document.querySelectorAll('.toggle-password').forEach(btn => {
        btn.addEventListener('click', () => {
            const input = btn.closest('.input-group').querySelector('input');
            const type = input.getAttribute('type');
            input.setAttribute('type', type === 'password' ? 'text' : 'password');
            btn.classList.toggle('active', type === 'password');
        });
    });
}

/**
 * Initialize role selector
 */
function initRoleSelector() {
    document.querySelectorAll('.role-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.role-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById('register-role').value = btn.dataset.role;
        });
    });
}

/**
 * Handle login form submission
 * @param {Event} e
 */
async function handleLogin(e) {
    e.preventDefault();
    
    const form = e.target;
    const email = form.querySelector('#login-email').value.trim();
    const password = form.querySelector('#login-password').value;

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.querySelector('.btn-text').textContent;
    submitBtn.disabled = true;
    submitBtn.querySelector('.btn-text').textContent = 'Logging in...';

    if (!isValidEmail(email)) {
        showToast('Please enter a valid email address', 'error');
        submitBtn.disabled = false;
        submitBtn.querySelector('.btn-text').textContent = originalText;
        return;
    }

    if (!password) {
        showToast('Please enter your password', 'error');
        submitBtn.disabled = false;
        submitBtn.querySelector('.btn-text').textContent = originalText;
        return;
    }

    await simulateApiDelay(1200);

    const users = JSON.parse(localStorage.getItem('creator_collab_users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
        showToast('Invalid email or password', 'error');
        submitBtn.disabled = false;
        submitBtn.querySelector('.btn-text').textContent = originalText;
        return;
    }

    const sessionUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
    };
    setUserSession(sessionUser);
    showToast('Welcome back! Redirecting...', 'success');

    setTimeout(() => {
        window.location.href = user.role === 'creator' 
            ? 'creator-dashboard.html' 
            : 'brand-dashboard.html';
    }, 800);
}

/**
 * Handle register form submission
 * @param {Event} e
 */
async function handleRegister(e) {
    e.preventDefault();
    
    const form = e.target;
    const name = form.querySelector('#register-name').value.trim();
    const email = form.querySelector('#register-email').value.trim();
    const password = form.querySelector('#register-password').value;
    const confirmPassword = form.querySelector('#register-confirm').value;
    const role = form.querySelector('#register-role').value;

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.querySelector('.btn-text').textContent;
    submitBtn.disabled = true;
    submitBtn.querySelector('.btn-text').textContent = 'Creating account...';

    if (name.length < 2) {
        showToast('Name must be at least 2 characters', 'error');
        submitBtn.disabled = false;
        submitBtn.querySelector('.btn-text').textContent = originalText;
        return;
    }

    if (!isValidEmail(email)) {
        showToast('Please enter a valid email address', 'error');
        submitBtn.disabled = false;
        submitBtn.querySelector('.btn-text').textContent = originalText;
        return;
    }

    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
        showToast(passwordValidation.message, 'error');
        submitBtn.disabled = false;
        submitBtn.querySelector('.btn-text').textContent = originalText;
        return;
    }

    if (password !== confirmPassword) {
        showToast('Passwords do not match', 'error');
        submitBtn.disabled = false;
        submitBtn.querySelector('.btn-text').textContent = originalText;
        return;
    }

    await simulateApiDelay(1200);

    const users = JSON.parse(localStorage.getItem('creator_collab_users') || '[]');
    if (users.some(u => u.email === email)) {
        showToast('An account with this email already exists', 'error');
        submitBtn.disabled = false;
        submitBtn.querySelector('.btn-text').textContent = originalText;
        return;
    }

    const newUser = {
        id: generateId(),
        name,
        email,
        password,
        role,
    };
    users.push(newUser);
    localStorage.setItem('creator_collab_users', JSON.stringify(users));

    const sessionUser = {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
    };
    setUserSession(sessionUser);
    showToast('Account created successfully! Redirecting...', 'success');

    setTimeout(() => {
        window.location.href = role === 'creator' 
            ? 'creator-dashboard.html' 
            : 'brand-dashboard.html';
    }, 800);
}
