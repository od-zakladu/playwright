/**
 * ============================================
 * QA E-SHOP - Hlavni JavaScript
 * ============================================
 * 
 * Tento soubor obsahuje sdílené funkce pro celou aplikaci.
 * Zahrnuje autentizaci, košík, notifikace a pomocné funkce.
 */

// ============================================
// AUTENTIZACE
// ============================================

/**
 * Aktualizuje sekci přihlášení v navigaci
 */
async function updateAuthSection() {
    const authSection = document.getElementById('auth-section');
    if (!authSection) return;

    try {
        const response = await fetch('/api/me');
        const data = await response.json();

        if (data.success) {
            authSection.innerHTML = `
                <div class="user-menu">
                    <span class="user-greeting">Ahoj, ${data.user.name}!</span>
                    ${data.user.role === 'admin' ? '<a href="/admin.html" class="btn btn-small">Admin</a>' : ''}
                    <button id="logout-btn" class="btn btn-secondary btn-small">Odhlásit</button>
                </div>
            `;
            document.getElementById('logout-btn').addEventListener('click', logout);
        } else {
            authSection.innerHTML = `
                <a href="/login.html" class="btn btn-secondary btn-small">Přihlásit</a>
                <a href="/register.html" class="btn btn-primary btn-small">Registrace</a>
            `;
        }
    } catch (error) {
        authSection.innerHTML = `
            <a href="/login.html" class="btn btn-secondary btn-small">Přihlásit</a>
        `;
    }
}

/**
 * Odhlášení uživatele
 */
async function logout() {
    try {
        await fetch('/api/logout', { method: 'POST' });
        showToast('Byli jste odhlášeni', 'success');
        setTimeout(() => {
            window.location.href = '/';
        }, 1000);
    } catch (error) {
        showToast('Chyba při odhlašování', 'error');
    }
}

/**
 * Kontrola, zda je uživatel přihlášen
 */
async function checkAuth() {
    try {
        const response = await fetch('/api/me');
        const data = await response.json();
        return data.success ? data.user : null;
    } catch {
        return null;
    }
}

/**
 * Přesměrování na login, pokud není přihlášen
 */
async function requireAuth() {
    const user = await checkAuth();
    if (!user) {
        window.location.href = '/login.html?redirect=' + encodeURIComponent(window.location.pathname);
        return null;
    }
    return user;
}

// ============================================
// KOSIK
// ============================================

/**
 * Aktualizuje počet položek v košíku v navigaci
 */
async function updateCartCount() {
    const cartCount = document.getElementById('cart-count');
    if (!cartCount) return;

    try {
        const response = await fetch('/api/cart');
        const data = await response.json();

        if (data.success) {
            cartCount.textContent = data.itemCount;
            cartCount.setAttribute('data-count', data.itemCount);
        } else {
            cartCount.textContent = '0';
            cartCount.setAttribute('data-count', '0');
        }
    } catch {
        cartCount.textContent = '0';
        cartCount.setAttribute('data-count', '0');
    }
}

/**
 * Přidání produktu do košíku
 */
async function addToCart(productId, quantity = 1) {
    try {
        const response = await fetch('/api/cart/add', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productId: parseInt(productId), quantity })
        });

        const data = await response.json();

        if (data.success) {
            showToast(data.message, 'success');
            await updateCartCount();
        } else {
            if (response.status === 401) {
                showToast('Pro přidání do košíku se přihlaste', 'error');
                setTimeout(() => {
                    window.location.href = '/login.html?redirect=' + encodeURIComponent(window.location.pathname);
                }, 1500);
            } else {
                showToast(data.message || 'Chyba při přidávání', 'error');
            }
        }
    } catch (error) {
        showToast('Chyba při komunikaci se serverem', 'error');
    }
}

/**
 * Odebrání produktu z košíku
 */
async function removeFromCart(productId) {
    try {
        const response = await fetch(`/api/cart/${productId}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (data.success) {
            showToast(data.message, 'success');
            await updateCartCount();
            return true;
        } else {
            showToast(data.message || 'Chyba při odebírání', 'error');
            return false;
        }
    } catch (error) {
        showToast('Chyba při komunikaci se serverem', 'error');
        return false;
    }
}

/**
 * Aktualizace množství v košíku
 */
async function updateCartQuantity(productId, quantity) {
    try {
        const response = await fetch(`/api/cart/${productId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ quantity: parseInt(quantity) })
        });

        const data = await response.json();

        if (data.success) {
            await updateCartCount();
            return true;
        } else {
            showToast(data.message || 'Chyba při aktualizaci', 'error');
            return false;
        }
    } catch (error) {
        showToast('Chyba při komunikaci se serverem', 'error');
        return false;
    }
}

// ============================================
// NOTIFIKACE (TOAST)
// ============================================

/**
 * Zobrazí toast notifikaci
 * @param {string} message - Zpráva k zobrazení
 * @param {string} type - Typ notifikace: 'success', 'error', 'info'
 * @param {number} duration - Doba zobrazení v ms (výchozí 3000)
 */
function showToast(message, type = 'info', duration = 3000) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        success: 'OK',
        error: 'X',
        info: 'i'
    };
    
    toast.innerHTML = `<span>${icons[type] || ''}</span> ${message}`;
    container.appendChild(toast);

    // Automatické odstranění
    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

// ============================================
// FORMULARE
// ============================================

/**
 * Zobrazí chybu u formulářového pole
 */
function showFieldError(fieldName, message) {
    const field = document.querySelector(`[name="${fieldName}"]`);
    if (!field) return;

    field.classList.add('error');
    
    // Odstranit existující chybovou zprávu
    const existingError = field.parentElement.querySelector('.error-message');
    if (existingError) existingError.remove();
    
    // Přidat novou chybovou zprávu
    const errorEl = document.createElement('div');
    errorEl.className = 'error-message';
    errorEl.textContent = message;
    field.parentElement.appendChild(errorEl);
}

/**
 * Vymaže chyby z formulářového pole
 */
function clearFieldError(fieldName) {
    const field = document.querySelector(`[name="${fieldName}"]`);
    if (!field) return;

    field.classList.remove('error');
    const errorEl = field.parentElement.querySelector('.error-message');
    if (errorEl) errorEl.remove();
}

/**
 * Vymaže všechny chyby z formuláře
 */
function clearAllErrors(form) {
    form.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
    form.querySelectorAll('.error-message').forEach(el => el.remove());
}

/**
 * Validace emailu
 */
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ============================================
// POMOCNE FUNKCE
// ============================================

/**
 * Formátování ceny
 */
function formatPrice(price) {
    return new Intl.NumberFormat('cs-CZ', {
        style: 'currency',
        currency: 'CZK',
        minimumFractionDigits: 0
    }).format(price);
}

/**
 * Získání parametru z URL
 */
function getUrlParam(name) {
    const params = new URLSearchParams(window.location.search);
    return params.get(name);
}

/**
 * Debounce funkce
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Skeleton loading pro produkty
 */
function showProductSkeletons(container, count = 4) {
    container.innerHTML = Array(count).fill(`
        <div class="product-card">
            <div class="product-image skeleton" style="height: 100px;"></div>
            <div class="skeleton" style="height: 24px; margin: 1rem 0 0.5rem;"></div>
            <div class="skeleton" style="height: 40px; margin-bottom: 1rem;"></div>
            <div class="skeleton" style="height: 32px; width: 80px;"></div>
        </div>
    `).join('');
}

// ============================================
// MODAL
// ============================================

/**
 * Otevření modalu
 */
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

/**
 * Zavření modalu
 */
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// Zavření modalu kliknutím na overlay
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay')) {
        e.target.classList.remove('active');
        document.body.style.overflow = '';
    }
});

// Zavření modalu klávesou Escape
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.active').forEach(modal => {
            modal.classList.remove('active');
        });
        document.body.style.overflow = '';
    }
});

// ============================================
// TABS
// ============================================

/**
 * Inicializace tabů
 */
function initTabs() {
    document.querySelectorAll('.tabs').forEach(tabContainer => {
        const buttons = tabContainer.querySelectorAll('.tab-button');
        const panels = document.querySelectorAll('.tab-panel');

        buttons.forEach(button => {
            button.addEventListener('click', () => {
                const tabId = button.dataset.tab;

                // Deaktivovat všechny
                buttons.forEach(b => b.classList.remove('active'));
                panels.forEach(p => p.classList.remove('active'));

                // Aktivovat vybraný
                button.classList.add('active');
                document.getElementById(tabId)?.classList.add('active');
            });
        });
    });
}

// ============================================
// INICIALIZACE
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // Inicializace tabů pokud existují
    initTabs();
    
    // Přidat toast container pokud neexistuje
    if (!document.getElementById('toast-container')) {
        const container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container';
        container.setAttribute('aria-live', 'polite');
        document.body.appendChild(container);
    }
});
