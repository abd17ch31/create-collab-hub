/**
 * Creator Collab Hub - Utility Functions
 */

const STORAGE_KEYS = {
    USER: 'creator_collab_user',
    SESSION: 'creator_collab_session',
    PROFILE: 'creator_collab_profile',
    CAMPAIGNS: 'creator_collab_campaigns',
    APPLICATIONS: 'creator_collab_applications',
};

/**
 * Simulate API delay for realistic UX
 * @param {number} ms - Delay in milliseconds
 * @returns {Promise<void>}
 */
function simulateApiDelay(ms = 800) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Show toast notification
 * @param {string} message - Toast message
 * @param {string} type - 'success' | 'error' | 'warning'
 */
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <span class="toast-icon">${type === 'success' ? '✓' : type === 'error' ? '✕' : '⚠'}</span>
        <span>${message}</span>
    `;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

/**
 * Validate email format
 * @param {string} email
 * @returns {boolean}
 */
function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

/**
 * Validate password strength
 * @param {string} password
 * @returns {{ valid: boolean, message?: string }}
 */
function validatePassword(password) {
    if (password.length < 8) {
        return { valid: false, message: 'Password must be at least 8 characters' };
    }
    return { valid: true };
}

/**
 * Generate unique ID
 * @returns {string}
 */
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Format date for display
 * @param {string} dateStr
 * @returns {string}
 */
function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}
