/**
 * UI Renderer and Dynamic Component Templates
 */

// Sidebar toggle for mobile and desktop
function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    if (window.innerWidth < 992) {
        sidebar.classList.toggle('show');
        if (overlay) overlay.classList.toggle('show');
    } else {
        sidebar.classList.toggle('collapsed');
        document.querySelector('.main-content').classList.toggle('expanded');
    }
}

const locales = {
    en: {
        ticketing_system: "Ticketing System",
        dashboard: "Dashboard",
        my_tickets: "My Tickets",
        create_ticket: "Create Ticket",
        kb: "Knowledge Base",
        settings: "Settings",
        departments: "Departments",
        users: "Users",
        agents: "Agents",
        categories: "Categories",
        priorities: "Priorities",
        reports: "Reports",
        logout: "Logout",
        login: "Login",
        register: "Register",
        username: "Username",
        email: "Email address",
        password: "Password",
        remember_me: "Remember me",
        forgot_password_q: "Forgot password?",
        sign_in: "Sign In",
        welcome_back: "Welcome back",
        recent_tickets: "Recent Support Tickets",
        recent_activities: "Recent Ticket Activities",
        view_all: "View All",
        ticket_no: "Ticket No",
        subject: "Subject",
        priority: "Priority",
        status: "Status",
        action: "Action",
        actions: "Actions",
        customer: "Customer",
        assigned_agent: "Assigned Agent",
        created_at: "Created At",
        category: "Category",
        all_status: "All Statuses",
        all_priority: "All Priorities",
        apply: "Apply",
        entries_per_page: "entries per page",
        search_tickets: "Search tickets...",
        need_help: "Need Help?",
        submit_new_ticket_desc: "Submit a new support ticket and our customer support agents will resolve it as soon as possible.",
        create_new_ticket_btn: "Create New Ticket",
        account_settings: "Account Settings",
        manage_account_settings: "Manage your account settings and personal preferences.",
        profile_settings: "Profile Settings",
        profile_settings_desc: "Update your name, email and contact information.",
        change_password: "Change Password",
        change_password_desc: "Update your account password.",
        notif_prefs: "Notification Preferences",
        notif_prefs_desc: "Choose how you want to receive updates about your tickets.",
        lang_region: "Language & Region",
        lang_region_desc: "Change language, time zone and date format.",
        privacy_settings: "Privacy Settings",
        privacy_settings_desc: "Manage your data and privacy preferences.",
        two_factor_auth: "Two-Factor Authentication (2FA)",
        two_factor_auth_desc: "Add an extra layer of security to your account using an authenticator app.",
        reports_export: "Reports & Export",
        reports_export_desc: "Export analytics data and reports.",
        kb_title: "Support Knowledge Base",
        kb_desc: "Search helper articles, FAQs, and self-service manuals below for resolving general ticketing problems.",
        kb_search_placeholder: "Search articles (e.g. password, email)...",
        popular_articles: "Popular Articles",
        open: "Open",
        assigned: "Assigned",
        in_progress: "In Progress",
        resolved: "Resolved",
        closed: "Closed",
        low: "Low",
        medium: "Medium",
        high: "High",
        critical: "Critical",
        loading: "Loading Support System...",
        notifications: "Notifications",
        total_tickets: "Total Tickets",
        open_tickets: "Open Tickets",
        agent_dashboard: "Agent Dashboard",
        assigned_tickets: "Assigned Tickets",
        all_support_tickets: "All Support Tickets"
    },
    es: {
        ticketing_system: "Sistema de Tickets",
        dashboard: "Tablero",
        my_tickets: "Mis Tickets",
        create_ticket: "Crear Ticket",
        kb: "Base de Conocimiento",
        settings: "Ajustes",
        departments: "Departamentos",
        users: "Usuarios",
        agents: "Agentes",
        categories: "Categorías",
        priorities: "Prioridades",
        reports: "Informes",
        logout: "Cerrar sesión",
        login: "Iniciar sesión",
        register: "Registrarse",
        username: "Nombre de usuario",
        email: "Correo electrónico",
        password: "Contraseña",
        remember_me: "Recordarme",
        forgot_password_q: "¿Olvidó su contraseña?",
        sign_in: "Iniciar Sesión",
        welcome_back: "Bienvenido de nuevo",
        recent_tickets: "Tickets de Soporte Recientes",
        recent_activities: "Actividades de Tickets Recientes",
        view_all: "Ver todo",
        ticket_no: "Nº de Ticket",
        subject: "Asunto",
        priority: "Prioridad",
        status: "Estado",
        action: "Acción",
        actions: "Acciones",
        customer: "Cliente",
        assigned_agent: "Agente Asignado",
        created_at: "Creado En",
        category: "Categoría",
        all_status: "Todos los Estados",
        all_priority: "Todas las Prioridades",
        apply: "Aplicar",
        entries_per_page: "entradas por página",
        search_tickets: "Buscar tickets...",
        need_help: "¿Necesita ayuda?",
        submit_new_ticket_desc: "Envíe un nuevo ticket de soporte y nuestros agentes lo resolverán lo antes posible.",
        create_new_ticket_btn: "Crear Nuevo Ticket",
        account_settings: "Ajustes de la Cuenta",
        manage_account_settings: "Gestione sus ajustes de cuenta y preferencias personales.",
        profile_settings: "Configuración del Perfil",
        profile_settings_desc: "Actualice su nombre, correo electrónico e información de contacto.",
        change_password: "Cambiar Contraseña",
        change_password_desc: "Actualice la contraseña de su cuenta.",
        notif_prefs: "Preferencias de Notificación",
        notif_prefs_desc: "Elija cómo desea recibir actualizaciones sobre sus tickets.",
        lang_region: "Idioma y Región",
        lang_region_desc: "Cambie el idioma, la zona horaria y el formato de fecha.",
        privacy_settings: "Configuración de Privacidad",
        privacy_settings_desc: "Gestione sus datos y preferencias de privacidad.",
        two_factor_auth: "Autenticación de Dos Factores (2FA)",
        two_factor_auth_desc: "Agregue una capa adicional de seguridad usando una aplicación de autenticación.",
        reports_export: "Informes y Exportación",
        reports_export_desc: "Exporte datos analíticos e informes.",
        kb_title: "Base de Conocimiento de Soporte",
        kb_desc: "Busque artículos de ayuda, preguntas frecuentes y manuales de autoservicio a continuación.",
        kb_search_placeholder: "Buscar artículos (ej. contraseña, correo)...",
        popular_articles: "Artículos Populares",
        open: "Abierto",
        assigned: "Asignado",
        in_progress: "En Progreso",
        resolved: "Resuelto",
        closed: "Cerrado",
        low: "Baja",
        medium: "Media",
        high: "Alta",
        critical: "Crítica",
        loading: "Cargando el sistema de soporte...",
        notifications: "Notificaciones",
        total_tickets: "Total de Tickets",
        open_tickets: "Tickets Abiertos",
        agent_dashboard: "Tablero de Agente",
        assigned_tickets: "Tickets Asignados",
        all_support_tickets: "Todos los Tickets de Soporte"
    },
    fr: {
        ticketing_system: "Système de Tickets",
        dashboard: "Tableau de bord",
        my_tickets: "Mes Tickets",
        create_ticket: "Créer un Ticket",
        kb: "Base de connaissances",
        settings: "Paramètres",
        departments: "Départements",
        users: "Utilisateurs",
        agents: "Agents",
        categories: "Catégories",
        priorities: "Priorités",
        reports: "Rapports",
        logout: "Se déconnecter",
        login: "Se connecter",
        register: "S'inscrire",
        username: "Nom d'utilisateur",
        email: "Adresse e-mail",
        password: "Mot de passe",
        remember_me: "Se souvenir de moi",
        forgot_password_q: "Mot de passe oublié ?",
        sign_in: "Se connecter",
        welcome_back: "Bon retour",
        recent_tickets: "Tickets de Support Récents",
        recent_activities: "Activités Récentes des Tickets",
        view_all: "Voir tout",
        ticket_no: "N° de Ticket",
        subject: "Objet",
        priority: "Priorité",
        status: "Statut",
        action: "Action",
        actions: "Actions",
        customer: "Client",
        assigned_agent: "Agent Assigné",
        created_at: "Créé le",
        category: "Catégorie",
        all_status: "Tous les statuts",
        all_priority: "Toutes les priorités",
        apply: "Appliquer",
        entries_per_page: "entrées par page",
        search_tickets: "Rechercher des tickets...",
        need_help: "Besoin d'aide ?",
        submit_new_ticket_desc: "Soumettez un nouveau ticket de support et nos agents le résoudront dans les plus brefs délais.",
        create_new_ticket_btn: "Créer un nouveau ticket",
        account_settings: "Paramètres du Compte",
        manage_account_settings: "Gerez vos paramètres de compte et préférences personnelles.",
        profile_settings: "Paramètres du profil",
        profile_settings_desc: "Mettez à jour votre nom, e-mail et informations de contact.",
        change_password: "Changer le mot de passe",
        change_password_desc: "Mettez à jour votre mot de passe de compte.",
        notif_prefs: "Préférences de notification",
        notif_prefs_desc: "Choisissez comment vous souhaitez recevoir des mises à jour sur vos tickets.",
        lang_region: "Langue et Région",
        lang_region_desc: "Modifiez la langue, le fuseau horaire et le format de date.",
        privacy_settings: "Paramètres de confidentialité",
        privacy_settings_desc: "Gérez vos données et préférences de confidentialité.",
        two_factor_auth: "Authentification à Deux Facteurs (2FA)",
        two_factor_auth_desc: "Ajoutez une couche de sécurité supplémentaire à l'aide d'une application d'authentification.",
        reports_export: "Rapports & Exportation",
        reports_export_desc: "Exportez les données d'analyse et les rapports.",
        kb_title: "Base de connaissances d'assistance",
        kb_desc: "Recherchez des articles d'aide, des FAQ et des manuels d'auto-assistance ci-dessous.",
        kb_search_placeholder: "Rechercher des articles (ex. mot de passe, e-mail)...",
        popular_articles: "Articles populaires",
        open: "Ouvert",
        assigned: "Assigné",
        in_progress: "En cours",
        resolved: "Résolu",
        closed: "Fermé",
        low: "Faible",
        medium: "Moyenne",
        high: "Haute",
        critical: "Critique",
        loading: "Chargement du système d'assistance...",
        notifications: "Notifications",
        total_tickets: "Total des Tickets",
        open_tickets: "Tickets Ouverts",
        agent_dashboard: "Tableau de l'Agent",
        assigned_tickets: "Tickets Assignés",
        all_support_tickets: "Tous les Tickets d'Assistance"
    },
    de: {
        ticketing_system: "Ticketsystem",
        dashboard: "Dashboard",
        my_tickets: "Meine Tickets",
        create_ticket: "Ticket erstellen",
        kb: "Wissensdatenbank",
        settings: "Einstellungen",
        departments: "Abteilungen",
        users: "Benutzer",
        agents: "Agenten",
        categories: "Kategorien",
        priorities: "Prioritäten",
        reports: "Berichte",
        logout: "Abmelden",
        login: "Anmelden",
        register: "Registrieren",
        username: "Benutzername",
        email: "E-Mail-Adresse",
        password: "Passwort",
        remember_me: "Angemeldet bleiben",
        forgot_password_q: "Passwort vergessen?",
        sign_in: "Einloggen",
        welcome_back: "Willkommen zurück",
        recent_tickets: "Aktuelle Support-Tickets",
        recent_activities: "Aktuelle Ticket-Aktivitäten",
        view_all: "Alle anzeigen",
        ticket_no: "Ticket-Nr",
        subject: "Betreff",
        priority: "Priorität",
        status: "Status",
        action: "Aktion",
        actions: "Aktionen",
        customer: "Kunde",
        assigned_agent: "Zugewiesener Agent",
        created_at: "Erstellt am",
        category: "Kategorie",
        all_status: "Alle Status",
        all_priority: "Alle Prioritäten",
        apply: "Anwenden",
        entries_per_page: "Einträge pro Seite",
        search_tickets: "Tickets durchsuchen...",
        need_help: "Brauchen Sie Hilfe?",
        submit_new_ticket_desc: "Senden Sie ein neues Support-Ticket und unsere Agenten werden es so schnell wie möglich lösen.",
        create_new_ticket_btn: "Neues Ticket erstellen",
        account_settings: "Kontoeinstellungen",
        manage_account_settings: "Verwalten Sie Ihre Kontoeinstellungen und persönlichen Präferenzen.",
        profile_settings: "Profileinstellungen",
        profile_settings_desc: "Aktualisieren Sie Ihren Namen, Ihre E-Mail und Ihre Kontaktdaten.",
        change_password: "Kennwort ändern",
        change_password_desc: "Aktualisieren Sie Ihr Kontopasswort.",
        notif_prefs: "Benachrichtigungseinstellungen",
        notif_prefs_desc: "Wählen Sie aus, wie Sie Aktualisierungen zu Ihren Tickets erhalten möchten.",
        lang_region: "Sprache & Region",
        lang_region_desc: "Ändern Sie Sprache, Zeitzone und Datumsformat.",
        privacy_settings: "Datenschutzeinstellungen",
        privacy_settings_desc: "Verwalten Sie Ihre Daten und Datenschutzeinstellungen.",
        two_factor_auth: "Zwei-Faktor-Authentifizierung (2FA)",
        two_factor_auth_desc: "Fügen Sie Ihrem Konto eine zusätzliche Sicherheitsebene mit einer Authentifizierungs-App hinzu.",
        reports_export: "Berichte & Export",
        reports_export_desc: "Exportieren Sie Analysedaten und Berichte.",
        kb_title: "Support-Wissensdatenbank",
        kb_desc: "Suchen Sie unten nach Hilfeartikeln, FAQs und Selbsthilfehandbüchern.",
        kb_search_placeholder: "Artikel suchen (z. B. Passwort, E-Mail)...",
        popular_articles: "Beliebte Artikel",
        open: "Offen",
        assigned: "Zugewiesen",
        in_progress: "In Bearbeitung",
        resolved: "Gelöst",
        closed: "Geschlossen",
        low: "Niedrig",
        medium: "Mittel",
        high: "Hoch",
        critical: "Kritisch",
        loading: "Support-System wird geladen...",
        notifications: "Benachrichtigungen",
        total_tickets: "Gesamte Tickets",
        open_tickets: "Offene Tickets",
        agent_dashboard: "Agenten-Dashboard",
        assigned_tickets: "Zugewiesene Tickets",
        all_support_tickets: "Alle Support-Tickets"
    }
};

function _t(key) {
    const lang = localStorage.getItem('pref-lang') || 'en';
    const keyLower = String(key).toLowerCase().replace(' ', '_');
    return (locales[lang] && locales[lang][keyLower]) || (locales['en'] && locales['en'][keyLower]) || key;
}
window._t = _t;

const ui = {
    // 1. Show dynamic Toast notification
    showToast(message, type = 'success') {
        const toastEl = document.getElementById('app-toast');
        const bodyEl = document.getElementById('toast-message-body');
        if (!toastEl || !bodyEl) return;
        
        bodyEl.innerText = message;
        
        // Reset classes
        toastEl.className = 'toast align-items-center border-0 text-white';
        if (type === 'success') {
            toastEl.classList.add('bg-success');
        } else if (type === 'danger' || type === 'error') {
            toastEl.classList.add('bg-danger');
        } else if (type === 'warning') {
            toastEl.classList.add('bg-warning');
        } else {
            toastEl.classList.add('bg-info');
        }
        
        const toast = new bootstrap.Toast(toastEl, { delay: 4000 });
        toast.show();
    },

    // 2. Open Global Modal with custom content
    openModal(title, bodyHtml, footerHtml = '', size = 'md') {
        const dialog = document.getElementById('global-modal-dialog');
        const content = document.getElementById('global-modal-content');
        if (!dialog || !content) return;
        
        // Reset size classes
        dialog.className = 'modal-dialog modal-dialog-centered';
        if (size === 'lg') dialog.classList.add('modal-lg');
        if (size === 'sm') dialog.classList.add('modal-sm');
        
        content.innerHTML = `
            <div class="modal-header border-0 bg-light">
                <h5 class="modal-title font-heading text-dark fw-bold" id="global-modal-title">${title}</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body">
                ${bodyHtml}
            </div>
            ${footerHtml ? `<div class="modal-footer border-0 bg-light">${footerHtml}</div>` : ''}
        `;
        
        const modal = new bootstrap.Modal(document.getElementById('global-modal'));
        modal.show();
        return modal;
    },

    closeModal() {
        const modalEl = document.getElementById('global-modal');
        const modal = bootstrap.Modal.getInstance(modalEl);
        if (modal) modal.hide();
    },

    // 3. Render Authentication Screens (Login, Register, Forgot Password)
    renderAuth(view = 'login', extraData = {}) {
        let content = '';
        
        if (view === 'login') {
            content = `
                <div class="auth-card animated-view">
                    <div class="text-center mb-4">
                        <i class="fa-solid fa-headset text-primary mb-3" style="font-size: 3rem;"></i>
                        <h2 class="font-heading fw-bold text-dark m-0" style="font-size: 1.6rem; letter-spacing: -0.02em; line-height:1.2;">Ticketing & Support</h2>
                        <h3 class="font-heading text-primary fw-bold mb-2" style="font-size: 1.45rem; letter-spacing: -0.02em;">Management System</h3>
                        <p class="text-muted small">Sign in to continue</p>
                    </div>
                    <form id="auth-login-form">
                        <div class="mb-3">
                            <label class="form-label text-secondary fw-semibold small">Email address</label>
                            <input type="text" class="form-control" id="login-username" required placeholder="Enter your email">
                        </div>
                        <div class="mb-3">
                            <label class="form-label text-secondary fw-semibold small">Password</label>
                            <div class="input-group">
                                <input type="password" class="form-control border-end-0" id="login-password" required placeholder="Enter your password">
                                <button class="btn btn-outline-secondary border-start-0 bg-white" type="button" onclick="const p = document.getElementById('login-password'); p.type = p.type === 'password' ? 'text' : 'password'; this.querySelector('i').classList.toggle('fa-eye'); this.querySelector('i').classList.toggle('fa-eye-slash');" style="border: 1px solid var(--border-color);">
                                    <i class="fa-solid fa-eye text-muted"></i>
                                </button>
                            </div>
                        </div>
                        <div class="d-flex justify-content-between align-items-center mb-4" style="font-size:0.85rem;">
                            <div class="form-check m-0">
                                <input class="form-check-input" type="checkbox" id="login-remember">
                                <label class="form-check-label text-secondary" for="login-remember">Remember me</label>
                            </div>
                            <a href="javascript:void(0)" onclick="router.navigate('/forgot-password')" class="text-decoration-none text-accent fw-semibold">Forgot password?</a>
                        </div>
                        <button type="submit" class="btn btn-primary w-100 py-2.5 fw-semibold mb-3 rounded-3">Login</button>
                    </form>
                    <div class="text-center" style="font-size: 0.85rem;">
                        <span class="text-muted">Don't have an account?</span>
                        <a href="javascript:void(0)" onclick="router.navigate('/register')" class="text-decoration-none fw-bold text-accent">Register here</a>
                    </div>
                </div>
            `;
        } else if (view === 'register') {
            content = `
                <div class="auth-card animated-view">
                    <div class="text-center mb-4">
                        <i class="fa-solid fa-user-plus text-primary mb-3" style="font-size: 3rem;"></i>
                        <h2 class="font-heading fw-bold text-dark m-0" style="font-size: 1.6rem; letter-spacing: -0.02em; line-height:1.2;">Register</h2>
                        <h3 class="font-heading text-primary fw-bold mb-2" style="font-size: 1.45rem; letter-spacing: -0.02em;">New Customer Account</h3>
                        <p class="text-muted small">Create account to submit support tickets</p>
                    </div>
                    <form id="auth-register-form">
                        <div class="mb-3">
                            <label class="form-label text-secondary fw-semibold small">Username</label>
                            <input type="text" class="form-control" id="reg-username" required placeholder="Choose a username">
                        </div>
                        <div class="mb-3">
                            <label class="form-label text-secondary fw-semibold small">Email Address</label>
                            <input type="email" class="form-control" id="reg-email" required placeholder="Enter your email">
                        </div>
                        <div class="mb-4">
                            <label class="form-label text-secondary fw-semibold small">Password</label>
                            <input type="password" class="form-control" id="reg-password" required placeholder="Minimum 6 characters">
                        </div>
                        <button type="submit" class="btn btn-primary w-100 py-2.5 fw-semibold mb-3 rounded-3">Create Account</button>
                    </form>
                    <div class="text-center" style="font-size: 0.85rem;">
                        <span class="text-muted">Already registered?</span>
                        <a href="javascript:void(0)" onclick="router.navigate('/login')" class="text-decoration-none fw-bold text-accent">Login here</a>
                    </div>
                </div>
            `;
        } else if (view === 'forgot-password') {
            content = `
                <div class="auth-card animated-view">
                    <div class="text-center mb-4">
                        <i class="fa-solid fa-key text-primary mb-3" style="font-size: 3rem;"></i>
                        <h2 class="font-heading fw-bold text-dark mb-2" style="font-size: 1.6rem; letter-spacing: -0.02em;">Forgot Password</h2>
                        <p class="text-muted small">Enter your email to receive a password reset link</p>
                    </div>
                    <form id="auth-forgot-form">
                        <div class="mb-4">
                            <label class="form-label text-secondary fw-semibold small">Email address</label>
                            <input type="email" class="form-control" id="forgot-email" required placeholder="Enter your email">
                        </div>
                        <button type="submit" class="btn btn-primary w-100 py-2.5 fw-semibold mb-3 rounded-3">Send Reset Link</button>
                    </form>
                    <div class="text-center" style="font-size: 0.85rem;">
                        <a href="javascript:void(0)" onclick="router.navigate('/login')" class="text-decoration-none fw-bold text-accent"><i class="fa-solid fa-arrow-left me-2"></i>Back to Login</a>
                    </div>
                </div>
            `;
        } else if (view === 'reset-password') {
            const token = extraData.token || '';
            content = `
                <div class="auth-card animated-view">
                    <div class="text-center mb-4">
                        <i class="fa-solid fa-lock-open text-primary mb-3" style="font-size: 3rem;"></i>
                        <h2 class="font-heading fw-bold text-dark mb-2" style="font-size: 1.6rem; letter-spacing: -0.02em;">Reset Password</h2>
                        <p class="text-muted small">Enter your new secure password below</p>
                    </div>
                    <form id="auth-reset-form">
                        <input type="hidden" id="reset-token" value="${token}">
                        <div class="mb-4">
                            <label class="form-label text-secondary fw-semibold small">New Password</label>
                            <input type="password" class="form-control" id="reset-password" required placeholder="Enter new password">
                        </div>
                        <button type="submit" class="btn btn-primary w-100 py-2.5 fw-semibold mb-3 rounded-3">Save Password</button>
                    </form>
                </div>
            `;
        }
        
        return `
            <div class="auth-wrapper">
                <div class="auth-inner">
                    <div class="auth-graphic-side">
                        <div class="text-center px-3">
                            <img src="/static/uploads/support_illustration.png" alt="Support Illustration" class="mb-3" style="max-width: 100%; max-height: 320px; height: auto; border-radius: 12px;">
                            <h5 class="font-heading fw-bold mb-1" style="color: #1e293b;">Ticketing &amp; Support</h5>
                            <p class="text-muted mb-0" style="font-size: 0.9rem;">Management System</p>
                        </div>
                    </div>
                    <div class="auth-card-side">
                        ${content}
                    </div>
                </div>
            </div>
        `;
    },

    // 4. Render Main Shell Sidebar and Nav for authenticated users
    renderShell(role, activeMenu = 'dashboard', mainContentHtml) {
        const username = localStorage.getItem('user_name') || 'User';
        const roleLabel = role.toUpperCase();
        
        // Navigation links depending on User Role
        let menuItems = '';
        if (role === 'customer') {
            menuItems = `
                <li class="${activeMenu === 'dashboard' ? 'active' : ''}"><a href="javascript:void(0)" onclick="router.navigate('/dashboard')"><i class="fa-solid fa-house"></i>${_t('dashboard')}</a></li>
                <li class="${activeMenu === 'tickets' ? 'active' : ''}"><a href="javascript:void(0)" onclick="router.navigate('/tickets')"><i class="fa-solid fa-ticket"></i>${_t('my_tickets')}</a></li>
                <li><a href="javascript:void(0)" onclick="openTicketCreateModal()"><i class="fa-solid fa-square-plus"></i>${_t('create_ticket')}</a></li>
                <li class="${activeMenu === 'kb' ? 'active' : ''}"><a href="javascript:void(0)" onclick="router.navigate('/kb')"><i class="fa-solid fa-book"></i>${_t('kb')}</a></li>
                <li class="${activeMenu === 'settings' ? 'active' : ''}"><a href="javascript:void(0)" onclick="router.navigate('/settings')"><i class="fa-solid fa-gear"></i>${_t('settings')}</a></li>
            `;
        } else if (role === 'agent') {
            menuItems = `
                <li class="${activeMenu === 'dashboard' ? 'active' : ''}"><a href="javascript:void(0)" onclick="router.navigate('/dashboard')"><i class="fa-solid fa-house"></i>${_t('agent_dashboard')}</a></li>
                <li class="${activeMenu === 'tickets' ? 'active' : ''}"><a href="javascript:void(0)" onclick="router.navigate('/tickets')"><i class="fa-solid fa-ticket"></i>${_t('assigned_tickets')}</a></li>
                <li class="${activeMenu === 'settings' ? 'active' : ''}"><a href="javascript:void(0)" onclick="router.navigate('/settings')"><i class="fa-solid fa-gear"></i>${_t('settings')}</a></li>
            `;
        } else if (role === 'admin') {
            menuItems = `
                <li class="${activeMenu === 'dashboard' ? 'active' : ''}"><a href="javascript:void(0)" onclick="router.navigate('/dashboard')"><i class="fa-solid fa-house"></i>${_t('dashboard')}</a></li>
                <li class="${activeMenu === 'tickets' ? 'active' : ''}"><a href="javascript:void(0)" onclick="router.navigate('/tickets')"><i class="fa-solid fa-ticket"></i>${_t('my_tickets')}</a></li>
                <li class="${activeMenu === 'users' ? 'active' : ''}"><a href="javascript:void(0)" onclick="router.navigate('/users')"><i class="fa-solid fa-users"></i>${_t('users')}</a></li>
                <li class="${activeMenu === 'departments' ? 'active' : ''}"><a href="javascript:void(0)" onclick="router.navigate('/departments')"><i class="fa-solid fa-building"></i>${_t('departments')}</a></li>
                <li class="${activeMenu === 'categories' ? 'active' : ''}"><a href="javascript:void(0)" onclick="router.navigate('/categories')"><i class="fa-solid fa-tags"></i>${_t('categories')}</a></li>
                <li class="${activeMenu === 'priorities' ? 'active' : ''}"><a href="javascript:void(0)" onclick="router.navigate('/priorities')"><i class="fa-solid fa-circle-exclamation"></i>${_t('priorities')}</a></li>
                <li class="${activeMenu === 'reports' ? 'active' : ''}"><a href="javascript:void(0)" onclick="router.navigate('/reports')"><i class="fa-solid fa-chart-bar"></i>${_t('reports')}</a></li>
                <li class="${activeMenu === 'settings' ? 'active' : ''}"><a href="javascript:void(0)" onclick="router.navigate('/settings')"><i class="fa-solid fa-gear"></i>${_t('settings')}</a></li>
            `;
        }

        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        
        // Parse search query from location hash
        const hash = window.location.hash || '';
        const qIndex = hash.indexOf('?');
        let searchValue = '';
        if (qIndex !== -1) {
            const pairs = hash.substring(qIndex + 1).split('&');
            for (const pair of pairs) {
                const [key, val] = pair.split('=');
                if (decodeURIComponent(key) === 'search') {
                    searchValue = decodeURIComponent(val || '');
                    break;
                }
            }
        }
        
        return `
            <!-- Sidebar -->
            <div class="sidebar">
                <div class="sidebar-logo">
                    <span class="logo-text">${_t('ticketing_system')}</span>
                </div>
                <ul class="sidebar-menu">
                    ${menuItems}
                </ul>
                <div class="sidebar-user">
                    <div class="sidebar-user-avatar">
                        ${username.charAt(0).toUpperCase()}
                    </div>
                    <div class="sidebar-user-info">
                        <div class="fw-bold text-white">${username}</div>
                        <div class="small" style="color: #8fa0dd;">${roleLabel}</div>
                    </div>
                </div>
            </div>
            
            <!-- Main Content Container -->
            <div class="main-content">
                <!-- Top Navbar -->
                <div class="top-navbar animated-view">
                    <div class="d-flex align-items-center">
                        <!-- Hamburger Menu toggle -->
                        <button class="btn btn-link text-dark-theme-override p-0 me-3" onclick="toggleSidebar()" style="font-size: 1.15rem; border: none; background: none;">
                            <i class="fa-solid fa-bars"></i>
                        </button>
                        <h4 class="font-heading m-0 text-dark-theme-override text-capitalize fw-bold" style="font-size: 1.25rem;">${_t(activeMenu)}</h4>
                        
                        <!-- Search tickets box -->
                        <div class="position-relative ms-4 d-none d-md-block" style="width: 260px;">
                            <i class="fa-solid fa-magnifying-glass position-absolute top-50 start-3 translate-middle-y text-muted" style="font-size: 0.85rem;"></i>
                            <input type="text" class="form-control border-0" id="global-search-input" placeholder="${_t('search_tickets')}" value="${searchValue}" style="border-radius: 8px; font-size: 0.85rem; height: 38px; padding-left: 2.3rem !important; background-color: var(--bg-primary); border: 1px solid var(--border-color) !important;" oninput="handleGlobalSearch(event, this.value)" onkeyup="if(event.key === 'Enter') { handleGlobalSearch(event, this.value); }">
                        </div>
                    </div>
                    
                    <div class="d-flex align-items-center gap-3">
                        <!-- Theme Toggle Button -->
                        <button class="theme-toggle-btn" id="theme-toggle-btn" onclick="toggleTheme()" title="Toggle Dark/Light Mode">
                            <i class="fa-solid ${isDark ? 'fa-sun' : 'fa-moon'}"></i>
                        </button>
                        
                        <!-- Notifications Dropdown -->
                        <div class="dropdown">
                            <button class="btn btn-link position-relative theme-toggle-btn" type="button" id="notif-dropdown-btn" data-bs-toggle="dropdown" aria-expanded="false" onclick="loadNotifications()">
                                <i class="fa-solid fa-bell"></i>
                                <span class="position-absolute top-1 start-75 translate-middle badge rounded-pill bg-danger border border-light" id="notif-badge" style="display:none; font-size:0.6rem;">0</span>
                            </button>
                            <ul class="dropdown-menu dropdown-menu-end shadow border-0 p-2" aria-labelledby="notif-dropdown-btn" id="notifications-list" style="width: 320px; max-height: 400px; overflow-y: auto; font-size: 0.85rem;">
                                <li><h6 class="dropdown-header text-dark">${_t('notifications')}</h6></li>
                                <li class="text-center py-3 text-muted">No notifications.</li>
                            </ul>
                        </div>
                        
                        <!-- User Dropdown Menu -->
                        <div class="dropdown">
                            <button class="btn btn-link text-decoration-none d-flex align-items-center gap-2 p-0 border-0" type="button" id="user-dropdown-btn" data-bs-toggle="dropdown" aria-expanded="false">
                                <div class="d-flex align-items-center justify-content-center text-white fw-bold" style="width: 36px; height: 36px; border-radius: 50%; background-color: #4f46e5; font-size: 0.85rem;">
                                    ${username.charAt(0).toUpperCase()}
                                </div>
                                <span class="fw-semibold text-dark-theme-override small d-none d-sm-inline-block">${username} <i class="fa-solid fa-chevron-down ms-1" style="font-size: 0.7rem;"></i></span>
                            </button>
                            <ul class="dropdown-menu dropdown-menu-end shadow border-0 p-2" aria-labelledby="user-dropdown-btn" style="font-size: 0.85rem; border-radius: 12px; min-width: 150px;">
                                <li><a class="dropdown-item rounded-3 py-2" href="javascript:void(0)" onclick="router.navigate('/tickets')"><i class="fa-solid fa-ticket me-2"></i>${_t('my_tickets')}</a></li>
                                <li><a class="dropdown-item rounded-3 py-2 text-danger" href="javascript:void(0)" onclick="api.logout().then(() => router.navigate('/login'))"><i class="fa-solid fa-sign-out-alt me-2"></i>${_t('logout')}</a></li>
                            </ul>
                        </div>
                    </div>
                </div>
                
                <!-- Page Content Area -->
                <div class="animated-view" id="page-content-anchor">
                    ${mainContentHtml}
                </div>
            </div>
        `;
    },

    // 5. Render Customer Dashboard
    renderCustomerDashboard(data) {
        const cards = data.cards || {};
        const recent = data.recent_tickets || [];
        
        let ticketsListHtml = '';
        if (recent.length === 0) {
            ticketsListHtml = `<tr><td colspan="5" class="text-center text-muted">No tickets submitted yet.</td></tr>`;
        } else {
            recent.forEach(t => {
                ticketsListHtml += `
                    <tr>
                        <td><strong>${t.ticket_number}</strong></td>
                        <td>${t.subject}</td>
                        <td><span class="badge bg-${t.priority_color}">${t.priority_name}</span></td>
                        <td><span class="badge-custom bg-light text-dark border border-${t.status === 'Open' ? 'primary' : t.status === 'Resolved' ? 'success' : 'secondary'}">${t.status}</span></td>
                        <td>
                            <button class="btn btn-sm btn-primary" onclick="router.navigate('/tickets/${t.id}')">View</button>
                        </td>
                    </tr>
                `;
            });
        }

        return `
            <div class="row g-4 mb-4">
                <div class="col-12 col-md-3">
                    <div class="card-stat stat-info">
                        <div class="d-flex align-items-center justify-content-between">
                            <div>
                                <h6 class="text-muted text-uppercase mb-2 font-heading">Total Tickets</h6>
                                <h2 class="fw-bold m-0">${cards.total || 0}</h2>
                            </div>
                            <div class="card-stat-icon"><i class="fa-solid fa-ticket"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-12 col-md-3">
                    <div class="card-stat stat-warning">
                        <div class="d-flex align-items-center justify-content-between">
                            <div>
                                <h6 class="text-muted text-uppercase mb-2 font-heading">Open Tickets</h6>
                                <h2 class="fw-bold m-0">${cards.open || 0}</h2>
                            </div>
                            <div class="card-stat-icon"><i class="fa-solid fa-folder-open"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-12 col-md-3">
                    <div class="card-stat stat-success">
                        <div class="d-flex align-items-center justify-content-between">
                            <div>
                                <h6 class="text-muted text-uppercase mb-2 font-heading">Resolved</h6>
                                <h2 class="fw-bold m-0">${cards.resolved || 0}</h2>
                            </div>
                            <div class="card-stat-icon"><i class="fa-solid fa-check-double"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-12 col-md-3">
                    <div class="card-stat stat-dark">
                        <div class="d-flex align-items-center justify-content-between">
                            <div>
                                <h6 class="text-muted text-uppercase mb-2 font-heading">Closed</h6>
                                <h2 class="fw-bold m-0">${cards.closed || 0}</h2>
                            </div>
                            <div class="card-stat-icon"><i class="fa-solid fa-circle-check"></i></div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="row g-4">
                <div class="col-12 col-lg-8">
                    <div class="table-container">
                        <div class="d-flex justify-content-between align-items-center mb-3">
                            <h5 class="font-heading m-0 fw-bold">Recent Ticket Activities</h5>
                            <button class="btn btn-sm btn-primary rounded-pill px-3" onclick="router.navigate('/tickets')">View All</button>
                        </div>
                        <div class="table-responsive">
                            <table class="table custom-table">
                                <thead>
                                    <tr>
                                        <th>Ticket No</th>
                                        <th>Subject</th>
                                        <th>Priority</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${ticketsListHtml}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
                <div class="col-12 col-lg-4">
                    <div class="card p-4 border-0 shadow-sm rounded-4 h-100 bg-secondary-theme-override">
                        <h5 class="font-heading fw-bold mb-3"><i class="fa-solid fa-life-ring text-accent me-2"></i>Need Help?</h5>
                        <p class="text-muted small">Submit a new support ticket and our customer support agents will resolve it as soon as possible.</p>
                        <button class="btn btn-primary w-100 py-2.5 mt-auto fw-semibold rounded-pill" onclick="openTicketCreateModal()">
                            <i class="fa-solid fa-plus me-2"></i>Create New Ticket
                        </button>
                    </div>
                </div>
            </div>
        `;
    },

    // 6. Render Agent Dashboard
    renderAgentDashboard(data) {
        const cards = data.cards || {};
        const recent = data.recent_tickets || [];
        
        let listHtml = '';
        if (recent.length === 0) {
            listHtml = `<tr><td colspan="5" class="text-center text-muted">No tickets currently assigned to you.</td></tr>`;
        } else {
            recent.forEach(t => {
                listHtml += `
                    <tr>
                        <td><strong>${t.ticket_number}</strong></td>
                        <td>${t.subject}</td>
                        <td><span class="badge bg-${t.priority_color}">${t.priority_name}</span></td>
                        <td><span class="badge-custom bg-light text-dark border border-secondary">${t.status}</span></td>
                        <td>
                            <button class="btn btn-sm btn-primary" onclick="router.navigate('/tickets/${t.id}')">Work On</button>
                        </td>
                    </tr>
                `;
            });
        }

        return `
            <div class="row g-4 mb-4">
                <div class="col-12 col-md-3">
                    <div class="card-stat stat-info">
                        <div class="d-flex align-items-center justify-content-between">
                            <div>
                                <h6 class="text-muted text-uppercase mb-2 font-heading">Assigned Tickets</h6>
                                <h2 class="fw-bold m-0">${cards.assigned || 0}</h2>
                            </div>
                            <div class="card-stat-icon"><i class="fa-solid fa-user-tag"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-12 col-md-3">
                    <div class="card-stat stat-warning">
                        <div class="d-flex align-items-center justify-content-between">
                            <div>
                                <h6 class="text-muted text-uppercase mb-2 font-heading">Pending Resolution</h6>
                                <h2 class="fw-bold m-0">${cards.pending || 0}</h2>
                            </div>
                            <div class="card-stat-icon"><i class="fa-solid fa-clock"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-12 col-md-3">
                    <div class="card-stat stat-danger">
                        <div class="d-flex align-items-center justify-content-between">
                            <div>
                                <h6 class="text-muted text-uppercase mb-2 font-heading">Critical Priority</h6>
                                <h2 class="fw-bold m-0">${cards.critical || 0}</h2>
                            </div>
                            <div class="card-stat-icon"><i class="fa-solid fa-triangle-exclamation"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-12 col-md-3">
                    <div class="card-stat stat-success">
                        <div class="d-flex align-items-center justify-content-between">
                            <div>
                                <h6 class="text-muted text-uppercase mb-2 font-heading">Avg Rating</h6>
                                <h2 class="fw-bold m-0">${cards.rating || '5.0'} / 5</h2>
                            </div>
                            <div class="card-stat-icon"><i class="fa-solid fa-star"></i></div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="table-container">
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <h5 class="font-heading m-0 fw-bold">My Queue (Recent Tickets)</h5>
                    <button class="btn btn-sm btn-primary rounded-pill px-3" onclick="router.navigate('/tickets')">Full Ticket List</button>
                </div>
                <div class="table-responsive">
                    <table class="table custom-table">
                        <thead>
                            <tr>
                                <th>Ticket No</th>
                                <th>Subject</th>
                                <th>Priority</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${listHtml}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    },

    // 7. Render Admin Dashboard
    renderAdminDashboard(data) {
        const cards = data.cards || {};
        
        return `
            <!-- First Row of 4 Cards -->
            <div class="row g-4 mb-4">
                <!-- Card 1: Total Tickets -->
                <div class="col-12 col-sm-6 col-xl-3">
                    <div class="card border-0 shadow-sm p-4 rounded-4 bg-secondary-theme-override h-100 position-relative">
                        <div class="d-flex align-items-center justify-content-between mb-3">
                            <span class="text-muted fw-semibold small">Total Tickets</span>
                            <div class="card-icon-round" style="background-color: rgba(59, 130, 246, 0.1); color: #2563eb; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.15rem;">
                                <i class="fa-solid fa-ticket"></i>
                            </div>
                        </div>
                        <h2 class="fw-bold text-dark-theme-override mb-2" style="font-size: 2.2rem; letter-spacing: -0.03em;">${cards.total_tickets || 0}</h2>
                        <div class="small text-success fw-semibold">
                            <i class="fa-solid fa-arrow-up me-1"></i>12% <span class="text-muted fw-normal">from last month</span>
                        </div>
                    </div>
                </div>
                <!-- Card 2: Open Tickets -->
                <div class="col-12 col-sm-6 col-xl-3">
                    <div class="card border-0 shadow-sm p-4 rounded-4 bg-secondary-theme-override h-100 position-relative">
                        <div class="d-flex align-items-center justify-content-between mb-3">
                            <span class="text-muted fw-semibold small">Open Tickets</span>
                            <div class="card-icon-round" style="background-color: rgba(239, 68, 68, 0.1); color: #ef4444; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.15rem;">
                                <i class="fa-solid fa-circle-exclamation"></i>
                            </div>
                        </div>
                        <h2 class="fw-bold text-dark-theme-override mb-2" style="font-size: 2.2rem; letter-spacing: -0.03em;">${cards.open_tickets || 0}</h2>
                        <div class="small text-success fw-semibold">
                            <i class="fa-solid fa-arrow-up me-1"></i>8% <span class="text-muted fw-normal">from last month</span>
                        </div>
                    </div>
                </div>
                <!-- Card 3: In Progress -->
                <div class="col-12 col-sm-6 col-xl-3">
                    <div class="card border-0 shadow-sm p-4 rounded-4 bg-secondary-theme-override h-100 position-relative">
                        <div class="d-flex align-items-center justify-content-between mb-3">
                            <span class="text-muted fw-semibold small">In Progress</span>
                            <div class="card-icon-round" style="background-color: rgba(245, 158, 11, 0.1); color: #f59e0b; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.15rem;">
                                <i class="fa-solid fa-spinner"></i>
                            </div>
                        </div>
                        <h2 class="fw-bold text-dark-theme-override mb-2" style="font-size: 2.2rem; letter-spacing: -0.03em;">${cards.in_progress_tickets || 0}</h2>
                        <div class="small text-success fw-semibold">
                            <i class="fa-solid fa-arrow-up me-1"></i>19% <span class="text-muted fw-normal">from last month</span>
                        </div>
                    </div>
                </div>
                <!-- Card 4: Closed Tickets -->
                <div class="col-12 col-sm-6 col-xl-3">
                    <div class="card border-0 shadow-sm p-4 rounded-4 bg-secondary-theme-override h-100 position-relative">
                        <div class="d-flex align-items-center justify-content-between mb-3">
                            <span class="text-muted fw-semibold small">Closed Tickets</span>
                            <div class="card-icon-round" style="background-color: rgba(16, 185, 129, 0.1); color: #10b981; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.15rem;">
                                <i class="fa-solid fa-circle-check"></i>
                            </div>
                        </div>
                        <h2 class="fw-bold text-dark-theme-override mb-2" style="font-size: 2.2rem; letter-spacing: -0.03em;">${cards.closed_tickets || 0}</h2>
                        <div class="small text-success fw-semibold">
                            <i class="fa-solid fa-arrow-up me-1"></i>10% <span class="text-muted fw-normal">from last month</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Graphs Row -->
            <div class="row g-4 mb-4">
                <!-- Tickets Overview Line Chart -->
                <div class="col-12 col-lg-8">
                    <div class="card border-0 shadow-sm p-4 rounded-4 bg-secondary-theme-override" style="height: 380px;">
                        <h5 class="font-heading fw-bold mb-3 text-dark-theme-override">Tickets Overview</h5>
                        <div class="position-relative w-100 h-100" style="max-height: 280px;">
                            <canvas id="trendsChart"></canvas>
                        </div>
                    </div>
                </div>
                <!-- Tickets by Priority Doughnut Chart -->
                <div class="col-12 col-lg-4">
                    <div class="card border-0 shadow-sm p-4 rounded-4 bg-secondary-theme-override" style="height: 380px;">
                        <h5 class="font-heading fw-bold mb-3 text-dark-theme-override">Tickets by Priority</h5>
                        <div class="position-relative w-100 h-100" style="max-height: 280px;">
                            <canvas id="priorityChart"></canvas>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Bottom Row: Recent Tickets -->
            <div class="row g-4">
                <!-- Recent Tickets -->
                <div class="col-12">
                    <div class="card border-0 shadow-sm p-4 rounded-4 bg-secondary-theme-override" style="min-height: 380px;">
                        <div class="d-flex justify-content-between align-items-center mb-3">
                            <h5 class="font-heading fw-bold m-0 text-dark-theme-override">Recent Tickets</h5>
                            <a href="javascript:void(0)" onclick="router.navigate('/tickets')" class="text-decoration-none fw-semibold small" style="color: #2563eb;">View All</a>
                        </div>
                        <div class="table-responsive">
                            <table class="table custom-table mb-0 align-middle" id="recent-tickets-table">
                                <thead>
                                    <tr>
                                        <th style="font-size: 0.8rem; font-weight: 600; text-transform: none; color: #64748b; border-bottom: 1px solid var(--border-color); background-color: transparent !important;">Ticket ID</th>
                                        <th style="font-size: 0.8rem; font-weight: 600; text-transform: none; color: #64748b; border-bottom: 1px solid var(--border-color); background-color: transparent !important;">Subject</th>
                                        <th style="font-size: 0.8rem; font-weight: 600; text-transform: none; color: #64748b; border-bottom: 1px solid var(--border-color); background-color: transparent !important;">Status</th>
                                        <th style="font-size: 0.8rem; font-weight: 600; text-transform: none; color: #64748b; border-bottom: 1px solid var(--border-color); background-color: transparent !important;">Priority</th>
                                        <th style="font-size: 0.8rem; font-weight: 600; text-transform: none; color: #64748b; border-bottom: 1px solid var(--border-color); background-color: transparent !important;">Assigned To</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <!-- Populate via JS -->
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    // 8. Render Ticket List View
    renderTicketsList(role) {
        const canCreate = (role === 'customer');
        const listHeader = role === 'customer' ? 'My Submitted Tickets' : role === 'agent' ? 'My Department Tickets Queue' : 'All Support Tickets';
        
        return `
            <div class="table-container">
                <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
                    <div>
                        <h5 class="font-heading fw-bold m-0">${listHeader}</h5>
                        <p class="text-muted small m-0">Sort, filter, and track ticket status details.</p>
                    </div>
                </div>
                
                <!-- Simple Filters row -->
                <div class="row g-3 mb-4 align-items-end" style="font-size:0.9rem;">
                    <div class="col-12 col-md-3">
                        <label class="form-label text-muted fw-semibold">Filter by Status</label>
                        <select class="form-select select-sm" id="ticket-filter-status">
                            <option value="">All Statuses</option>
                            <option value="Open">Open</option>
                            <option value="Assigned">Assigned</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                            <option value="Closed">Closed</option>
                        </select>
                    </div>
                    <div class="col-12 col-md-3">
                        <label class="form-label text-muted fw-semibold">Filter by Priority</label>
                        <select class="form-select select-sm" id="ticket-filter-priority">
                            <option value="">All Priorities</option>
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                            <option value="Critical">Critical</option>
                        </select>
                    </div>
                    <div class="col-12 col-md-2">
                        <button class="btn btn-outline-primary w-100 py-2" onclick="refreshTicketsTable()">
                            <i class="fa-solid fa-filter me-2"></i>Apply
                        </button>
                    </div>
                </div>
                
                <div class="table-responsive">
                    <table class="table custom-table w-100" id="tickets-datatable">
                        <thead>
                            <tr>
                                <th>Ticket No</th>
                                <th>Subject</th>
                                <th>Category</th>
                                <th>Priority</th>
                                <th>Status</th>
                                <th>Customer</th>
                                <th>Assigned Agent</th>
                                <th>Created At</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            <!-- DataTable dynamic rendering -->
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    },

    // 9. Render Ticket Detailed View
    renderTicketDetail(ticket, role) {
        let statusBadge = `bg-light text-dark border`;
        if (ticket.status === 'Open') statusBadge = 'bg-primary text-white';
        else if (ticket.status === 'In Progress') statusBadge = 'bg-warning text-dark';
        else if (ticket.status === 'Resolved') statusBadge = 'bg-success text-white';
        else if (ticket.status === 'Closed') statusBadge = 'bg-secondary text-white';

        let staffActionPanel = '';
        if (role === 'admin' || role === 'agent') {
            // Assign Agent Dropdown & Status toggle controls
            staffActionPanel = `
                <div class="card border-0 shadow-sm p-4 rounded-4 mb-4 bg-secondary-theme-override">
                    <h5 class="font-heading fw-bold mb-3"><i class="fa-solid fa-shield-halved text-accent me-2"></i>Staff Work Panel</h5>
                    
                    <div class="mb-3">
                        <label class="form-label text-muted small fw-bold">Update Status</label>
                        <select class="form-select" id="detail-action-status" onchange="updateTicketStatus(${ticket.id})">
                            <option value="Open" ${ticket.status === 'Open' ? 'selected' : ''}>Open</option>
                            <option value="Assigned" ${ticket.status === 'Assigned' ? 'selected' : ''}>Assigned</option>
                            <option value="In Progress" ${ticket.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                            <option value="Resolved" ${ticket.status === 'Resolved' ? 'selected' : ''}>Resolved</option>
                            <option value="Closed" ${ticket.status === 'Closed' ? 'selected' : ''}>Closed</option>
                        </select>
                    </div>
                    
                    <div class="mb-3">
                        <label class="form-label text-muted small fw-bold">Assigned Agent</label>
                        <select class="form-select" id="detail-action-agent" onchange="updateTicketAgent(${ticket.id})">
                            <option value="">Unassigned</option>
                            <!-- List injected dynamically -->
                        </select>
                    </div>

                    <div class="mb-3">
                        <label class="form-label text-muted small fw-bold">Change Priority</label>
                        <select class="form-select" id="detail-action-priority" onchange="updateTicketPriority(${ticket.id})">
                            <!-- Priorities injected dynamically -->
                        </select>
                    </div>

                    ${role === 'admin' ? `
                        <div class="mb-3">
                            <label class="form-label text-muted small fw-bold">Assign Department</label>
                            <select class="form-select" id="detail-action-dept" onchange="updateTicketDept(${ticket.id})">
                                <option value="">None</option>
                                <!-- Departments list injected dynamically -->
                            </select>
                        </div>
                        <button class="btn btn-outline-danger btn-sm w-100 mt-2" onclick="deleteTicket(${ticket.id})">
                            <i class="fa-solid fa-trash me-2"></i>Delete Ticket
                        </button>
                    ` : ''}
                </div>
            `;
        }

        // Check if customer can provide feedback
        let feedbackPanel = '';
        if (role === 'customer' && (ticket.status === 'Resolved' || ticket.status === 'Closed') && !ticket.has_feedback) {
            feedbackPanel = `
                <div class="card border-0 shadow-sm p-4 rounded-4 mb-4 bg-light-accent-border">
                    <h5 class="font-heading fw-bold mb-2 text-primary"><i class="fa-solid fa-star-half-stroke me-2"></i>Feedback Request</h5>
                    <p class="text-muted small">Please rate your satisfaction with the support agent's resolution of this ticket.</p>
                    
                    <div class="mb-3">
                        <label class="form-label text-muted small fw-bold">Rating</label>
                        <div class="star-rating" id="feedback-star-selector">
                            <i class="fa-solid fa-star" data-rating="1"></i>
                            <i class="fa-solid fa-star" data-rating="2"></i>
                            <i class="fa-solid fa-star" data-rating="3"></i>
                            <i class="fa-solid fa-star" data-rating="4"></i>
                            <i class="fa-solid fa-star" data-rating="5"></i>
                        </div>
                        <input type="hidden" id="feedback-rating-value" value="5">
                    </div>
                    
                    <div class="mb-3">
                        <label class="form-label text-muted small fw-bold">Comments</label>
                        <textarea class="form-control" id="feedback-message-value" rows="2" placeholder="Write feedback comments here..."></textarea>
                    </div>
                    
                    <button class="btn btn-primary btn-sm rounded-pill w-100" onclick="submitTicketFeedback(${ticket.id})">
                        Submit Satisfaction Feedback
                    </button>
                </div>
            `;
        } else if (ticket.has_feedback) {
            feedbackPanel = `
                <div class="card border-0 shadow-sm p-4 rounded-4 mb-4 bg-light">
                    <h5 class="font-heading fw-bold mb-2"><i class="fa-solid fa-circle-check text-success me-2"></i>Customer Feedback Submitted</h5>
                    <div class="star-rating mb-2" id="feedback-display-stars">
                        <!-- Rendered via JS -->
                    </div>
                    <p class="text-muted small italic" id="feedback-display-msg"></p>
                </div>
            `;
        }

        // Customer can accept resolution
        let customerActionPanel = '';
        if (role === 'customer' && ticket.status === 'Resolved') {
            customerActionPanel = `
                <div class="alert alert-success border-0 rounded-4 shadow-sm p-3 mb-4">
                    <h6 class="fw-bold"><i class="fa-solid fa-circle-info me-2"></i>Ticket marked as Resolved</h6>
                    <p class="small text-muted mb-2">If you agree the issue is settled, click Accept and Close below.</p>
                    <button class="btn btn-success btn-sm w-100" onclick="customerCloseTicket(${ticket.id})">
                        Accept & Close Ticket
                    </button>
                </div>
            `;
        }

        return `
            <div class="row g-4">
                <!-- Left Main Panel: Ticket Info, Conversation, History -->
                <div class="col-12 col-lg-8">
                    <!-- Ticket Details -->
                    <div class="card border-0 shadow-sm p-4 rounded-4 mb-4 bg-secondary-theme-override">
                        <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
                            <div>
                                <h3 class="font-heading fw-bold text-dark-theme-override m-0">${ticket.subject}</h3>
                                <span class="text-muted small">Ticket Reference: <strong>${ticket.ticket_number}</strong></span>
                            </div>
                            <span class="badge ${statusBadge} px-3 py-2 fs-7 rounded-pill">${ticket.status}</span>
                        </div>
                        
                        <div class="row g-3 py-3 border-top border-bottom border-light mb-3" style="font-size:0.85rem;">
                            <div class="col-6 col-md-3">
                                <span class="text-muted d-block">Category</span>
                                <span class="fw-semibold text-dark-theme-override">${ticket.category_name}</span>
                            </div>
                            <div class="col-6 col-md-3">
                                <span class="text-muted d-block">Priority</span>
                                <span class="badge bg-${ticket.priority_color}">${ticket.priority_name}</span>
                            </div>
                            <div class="col-6 col-md-3">
                                <span class="text-muted d-block">Department</span>
                                <span class="fw-semibold text-dark-theme-override">${ticket.department_name}</span>
                            </div>
                            <div class="col-6 col-md-3">
                                <span class="text-muted d-block">Created On</span>
                                <span class="fw-semibold text-dark-theme-override">${new Date(ticket.created_at).toLocaleString()}</span>
                            </div>
                        </div>
                        
                        <div class="ticket-description-body mb-4">
                            <h6 class="fw-bold mb-2">Description</h6>
                            <p class="text-muted text-dark-theme-override whitespace-pre-wrap">${ticket.description}</p>
                        </div>

                        <!-- Attachments List -->
                        <div class="ticket-attachments mb-2">
                            <h6 class="fw-bold mb-2"><i class="fa-solid fa-paperclip me-2"></i>Attachments</h6>
                            <div class="row g-2" id="ticket-attachments-list">
                                <!-- Populated dynamically -->
                            </div>
                        </div>
                    </div>
                    
                    <!-- Comments & Conversations -->
                    <div class="card border-0 shadow-sm p-4 rounded-4 mb-4 bg-secondary-theme-override">
                        <h5 class="font-heading fw-bold mb-3"><i class="fa-solid fa-comments text-accent me-2"></i>Ticket Conversation</h5>
                        
                        <div class="comments-section" id="detail-comments-list">
                            <!-- Populated dynamically -->
                        </div>
                        
                        <form id="detail-comment-form" class="mt-3">
                            <div class="mb-3">
                                <textarea class="form-control" id="new-comment-text" rows="3" required placeholder="Type comments here to reply..."></textarea>
                            </div>
                            
                            <div class="d-flex justify-content-between align-items-center flex-wrap gap-2">
                                ${role !== 'customer' ? `
                                    <div class="form-check form-switch">
                                        <input class="form-check-input" type="checkbox" id="comment-is-internal">
                                        <label class="form-check-label text-warning small fw-bold" for="comment-is-internal">
                                            <i class="fa-solid fa-lock me-1"></i>Internal Staff Note (Private)
                                        </label>
                                    </div>
                                ` : '<div></div>'}
                                
                                <button type="submit" class="btn btn-primary rounded-pill px-4">
                                    <i class="fa-solid fa-paper-plane me-2"></i>Post Reply
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                <!-- Right Side Panel: Settings, Logs, and Uploads -->
                <div class="col-12 col-lg-4">
                    ${customerActionPanel}
                    ${feedbackPanel}
                    ${staffActionPanel}
                    
                    <!-- Attach files module -->
                    <div class="card border-0 shadow-sm p-4 rounded-4 mb-4 bg-secondary-theme-override">
                        <h5 class="font-heading fw-bold mb-3"><i class="fa-solid fa-file-arrow-up text-accent me-2"></i>Add Attachment</h5>
                        <form id="detail-upload-form" enctype="multipart/form-data">
                            <div class="mb-3">
                                <input class="form-control form-control-sm" type="file" id="attachment-file-input" required>
                                <div class="form-text small">Allowed: PDF, DOCX, XLSX, PNG, JPG (Max: 16MB)</div>
                            </div>
                            <button type="submit" class="btn btn-outline-primary btn-sm w-100 rounded-pill">
                                Upload File
                            </button>
                        </form>
                    </div>

                    <!-- Ticket History Activity Log -->
                    <div class="card border-0 shadow-sm p-4 rounded-4 bg-secondary-theme-override" style="max-height: 400px; overflow-y: auto;">
                        <h5 class="font-heading fw-bold mb-3"><i class="fa-solid fa-clock-rotate-left text-accent me-2"></i>Ticket History</h5>
                        <div class="timeline" id="detail-history-list" style="font-size: 0.8rem;">
                            <!-- Injected dynamically -->
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    // 10. Render System Settings / Administrative panels
    renderSettingsView(role) {
        return `
            <div class="row g-4">
                <div class="col-12">
                    <!-- Tab Panel Content -->
                    <div class="tab-content" id="settings-pills-tabContent">
                        
                        <!-- 1. Departments View -->
                        <div class="tab-pane fade show active" id="v-pills-depts" role="tabpanel" aria-labelledby="v-pills-depts-tab">
                            <div class="table-container">
                                <div class="d-flex justify-content-between align-items-center mb-3">
                                    <h5 class="fw-bold font-heading m-0">Departments Management</h5>
                                    <button class="btn btn-primary btn-sm rounded-pill px-3" onclick="openCreateDeptModal()"><i class="fa-solid fa-plus me-1"></i>Add Dept</button>
                                </div>
                                <div class="table-responsive">
                                    <table class="table custom-table" id="settings-depts-table">
                                        <thead>
                                            <tr>
                                                <th>Name</th>
                                                <th>Description</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody id="depts-tbody"></tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        <!-- 2. Categories View -->
                        <div class="tab-pane fade" id="v-pills-cats" role="tabpanel" aria-labelledby="v-pills-cats-tab">
                            <div class="table-container">
                                <div class="d-flex justify-content-between align-items-center mb-3">
                                    <h5 class="fw-bold font-heading m-0">Categories Management</h5>
                                    <button class="btn btn-primary btn-sm rounded-pill px-3" onclick="openCreateCategoryModal()"><i class="fa-solid fa-plus me-1"></i>Add Category</button>
                                </div>
                                <div class="table-responsive">
                                    <table class="table custom-table" id="settings-cats-table">
                                        <thead>
                                            <tr>
                                                <th>Name</th>
                                                <th>Description</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody id="cats-tbody"></tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        <!-- 3. Priorities View -->
                        <div class="tab-pane fade" id="v-pills-prios" role="tabpanel" aria-labelledby="v-pills-prios-tab">
                            <div class="table-container">
                                <div class="d-flex justify-content-between align-items-center mb-3">
                                    <h5 class="fw-bold font-heading m-0">Priorities Configuration</h5>
                                    <button class="btn btn-primary btn-sm rounded-pill px-3" onclick="openCreatePrioModal()"><i class="fa-solid fa-plus me-1"></i>Add Priority</button>
                                </div>
                                <div class="table-responsive">
                                    <table class="table custom-table" id="settings-prios-table">
                                        <thead>
                                            <tr>
                                                <th>Name</th>
                                                <th>Badge Color Code</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody id="prios-tbody"></tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        <!-- 4. Accounts & Agents View -->
                        <div class="tab-pane fade" id="v-pills-users" role="tabpanel" aria-labelledby="v-pills-users-tab">
                            <div class="table-container">
                                <div class="d-flex justify-content-between align-items-center mb-3">
                                    <h5 class="fw-bold font-heading m-0">User & Agent Accounts</h5>
                                    <button class="btn btn-primary btn-sm rounded-pill px-3" onclick="openCreateUserModal()"><i class="fa-solid fa-plus me-1"></i>Add User</button>
                                </div>
                                <div class="table-responsive">
                                    <table class="table custom-table w-100" id="settings-users-table">
                                        <thead>
                                            <tr>
                                                <th>Username</th>
                                                <th>Email</th>
                                                <th>Role</th>
                                                <th>Active Status</th>
                                                <th>Created At</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody id="users-tbody"></tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        <!-- 5. Account Settings -->
                        <div class="tab-pane fade" id="v-pills-account" role="tabpanel" aria-labelledby="v-pills-account-tab">
                            <div class="card border-0 shadow-sm p-4 rounded-4 bg-secondary-theme-override mb-4">
                                <div class="d-flex align-items-center gap-3 mb-4">
                                    <div class="d-flex align-items-center justify-content-center text-primary bg-light-accent rounded-3" style="width: 48px; height: 48px; font-size: 1.5rem;">
                                        <i class="fa-solid fa-gears"></i>
                                    </div>
                                    <div>
                                        <h4 class="font-heading fw-bold m-0 text-dark-theme-override">${_t('account_settings')}</h4>
                                        <p class="text-muted small m-0">${_t('manage_account_settings')}</p>
                                    </div>
                                </div>
                                
                                <div class="d-flex flex-column gap-3">
                                    <!-- 1. Profile Settings -->
                                    <div class="card border border-light rounded-4 p-3 hover-shadow-sm cursor-pointer bg-light-theme-override" onclick="openProfileSettingsModal()">
                                        <div class="d-flex align-items-center justify-content-between">
                                            <div class="d-flex align-items-center gap-3">
                                                <div class="d-flex align-items-center justify-content-center text-primary bg-light-accent rounded-3" style="width: 40px; height: 40px; font-size: 1.15rem;">
                                                    <i class="fa-solid fa-user"></i>
                                                </div>
                                                <div>
                                                    <h6 class="fw-bold m-0 text-dark-theme-override">${_t('profile_settings')}</h6>
                                                    <span class="text-muted small">${_t('profile_settings_desc')}</span>
                                                </div>
                                            </div>
                                            <i class="fa-solid fa-chevron-right text-muted small"></i>
                                        </div>
                                    </div>

                                    <!-- 2. Change Password -->
                                    <div class="card border border-light rounded-4 p-3 hover-shadow-sm cursor-pointer bg-light-theme-override" onclick="openChangePasswordModal()">
                                        <div class="d-flex align-items-center justify-content-between">
                                            <div class="d-flex align-items-center gap-3">
                                                <div class="d-flex align-items-center justify-content-center text-primary bg-light-accent rounded-3" style="width: 40px; height: 40px; font-size: 1.15rem;">
                                                    <i class="fa-solid fa-lock"></i>
                                                </div>
                                                <div>
                                                    <h6 class="fw-bold m-0 text-dark-theme-override">${_t('change_password')}</h6>
                                                    <span class="text-muted small">${_t('change_password_desc')}</span>
                                                </div>
                                            </div>
                                            <i class="fa-solid fa-chevron-right text-muted small"></i>
                                        </div>
                                    </div>

                                    <!-- 3. Notification Preferences -->
                                    <div class="card border border-light rounded-4 p-3 hover-shadow-sm cursor-pointer bg-light-theme-override" onclick="openNotificationPreferencesModal()">
                                        <div class="d-flex align-items-center justify-content-between">
                                            <div class="d-flex align-items-center gap-3">
                                                <div class="d-flex align-items-center justify-content-center text-primary bg-light-accent rounded-3" style="width: 40px; height: 40px; font-size: 1.15rem;">
                                                    <i class="fa-solid fa-bell"></i>
                                                </div>
                                                <div>
                                                    <h6 class="fw-bold m-0 text-dark-theme-override">${_t('notif_prefs')}</h6>
                                                    <span class="text-muted small">${_t('notif_prefs_desc')}</span>
                                                </div>
                                            </div>
                                            <i class="fa-solid fa-chevron-right text-muted small"></i>
                                        </div>
                                    </div>

                                    <!-- 4. Language & Region -->
                                    <div class="card border border-light rounded-4 p-3 hover-shadow-sm cursor-pointer bg-light-theme-override" onclick="openLanguageRegionModal()">
                                        <div class="d-flex align-items-center justify-content-between">
                                            <div class="d-flex align-items-center gap-3">
                                                <div class="d-flex align-items-center justify-content-center text-primary bg-light-accent rounded-3" style="width: 40px; height: 40px; font-size: 1.15rem;">
                                                    <i class="fa-solid fa-globe"></i>
                                                </div>
                                                <div>
                                                    <h6 class="fw-bold m-0 text-dark-theme-override">${_t('lang_region')}</h6>
                                                    <span class="text-muted small">${_t('lang_region_desc')}</span>
                                                </div>
                                            </div>
                                            <i class="fa-solid fa-chevron-right text-muted small"></i>
                                        </div>
                                    </div>

                                    <!-- 5. Privacy Settings -->
                                    <div class="card border border-light rounded-4 p-3 hover-shadow-sm cursor-pointer bg-light-theme-override" onclick="openPrivacySettingsModal()">
                                        <div class="d-flex align-items-center justify-content-between">
                                            <div class="d-flex align-items-center gap-3">
                                                <div class="d-flex align-items-center justify-content-center text-primary bg-light-accent rounded-3" style="width: 40px; height: 40px; font-size: 1.15rem;">
                                                    <i class="fa-solid fa-shield-halved"></i>
                                                </div>
                                                <div>
                                                    <h6 class="fw-bold m-0 text-dark-theme-override">${_t('privacy_settings')}</h6>
                                                    <span class="text-muted small">${_t('privacy_settings_desc')}</span>
                                                </div>
                                            </div>
                                            <i class="fa-solid fa-chevron-right text-muted small"></i>
                                        </div>
                                    </div>

                                    <!-- Two-Factor Authentication -->
                                    <div class="card border border-light rounded-4 p-3 hover-shadow-sm cursor-pointer bg-light-theme-override" onclick="open2FASettingsModal()">
                                        <div class="d-flex align-items-center justify-content-between">
                                            <div class="d-flex align-items-center gap-3">
                                                <div class="d-flex align-items-center justify-content-center text-primary bg-light-accent rounded-3" style="width: 40px; height: 40px; font-size: 1.15rem;">
                                                    <i class="fa-solid fa-key"></i>
                                                </div>
                                                <div>
                                                    <h6 class="fw-bold m-0 text-dark-theme-override">${_t('two_factor_auth')}</h6>
                                                    <span class="text-muted small">${_t('two_factor_auth_desc')}</span>
                                                </div>
                                            </div>
                                            <i class="fa-solid fa-chevron-right text-muted small"></i>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- 6. Reports & Export Page -->
                        <div class="tab-pane fade" id="v-pills-reports" role="tabpanel" aria-labelledby="v-pills-reports-tab">
                            <div class="card border-0 shadow-sm p-4 rounded-4 bg-secondary-theme-override">
                                <h5 class="fw-bold font-heading mb-3">Export System Analytics Reports</h5>
                                <p class="text-muted small">Generate analytical charts data structures in CSV, Excel or PDF layouts for corporate tracking.</p>
                                
                                <form id="report-generate-form">
                                    <div class="row g-3 mb-4">
                                        <div class="col-12 col-md-6">
                                            <label class="form-label text-muted small fw-bold">Report Type / Aggregation</label>
                                            <select class="form-select" id="report-select-type">
                                                <option value="daily">Daily Ticket Intake (Today)</option>
                                                <option value="weekly">Weekly Summary (Last 7 Days)</option>
                                                <option value="monthly">Monthly Summary (Last 30 Days)</option>
                                                <option value="agent">Agent Performance Ratings</option>
                                                <option value="department">Department Intakes</option>
                                            </select>
                                        </div>
                                        <div class="col-12 col-md-6">
                                            <label class="form-label text-muted small fw-bold">Format</label>
                                            <select class="form-select" id="report-select-format">
                                                <option value="pdf">Adobe PDF Format (.pdf)</option>
                                                <option value="excel">Microsoft Excel Sheet (.xlsx)</option>
                                                <option value="csv">Standard Comma Separated CSV (.csv)</option>
                                            </select>
                                        </div>
                                    </div>
                                    <button type="submit" class="btn btn-primary rounded-pill px-4">
                                        <i class="fa-solid fa-file-arrow-down me-2"></i>Download Report Attachment
                                    </button>
                                </form>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        `;
    },

    renderKBView() {
        return `
            <div class="card border-0 shadow-sm p-4 rounded-4 bg-secondary-theme-override mb-4">
                <div class="text-center py-4 mb-4">
                    <i class="fa-solid fa-graduation-cap text-primary mb-3" style="font-size: 3rem;"></i>
                    <h3 class="font-heading fw-bold text-dark-theme-override">Support Knowledge Base</h3>
                    <p class="text-muted col-md-8 mx-auto">Search helper articles, FAQs, and self-service manuals below for resolving general ticketing problems.</p>
                    
                    <div class="input-group mx-auto mt-4" style="max-width: 500px;">
                        <input type="text" class="form-control" placeholder="Search articles (e.g. password, email)..." id="kb-search-input">
                        <button class="btn btn-primary" type="button" id="kb-search-btn"><i class="fa-solid fa-magnifying-glass"></i></button>
                    </div>
                </div>
                
                <h5 class="fw-bold font-heading mb-3" id="kb-header-title">Popular Articles</h5>
                <div class="row g-3" id="kb-articles-container">
                    <!-- Dynamic rendering in app.js -->
                </div>
            </div>
        `;
    }
};
