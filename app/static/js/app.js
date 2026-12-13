/**
 * Support Desk Application Router and State Controller
 */

// Route mappings
const routes = {
    '/login': { auth: false, render: () => renderAuthPage('login') },
    '/register': { auth: false, render: () => renderAuthPage('register') },
    '/forgot-password': { auth: false, render: () => renderAuthPage('forgot-password') },
    '/reset-password': { auth: false, render: () => renderAuthPage('reset-password') },
    '/dashboard': { auth: true, render: () => renderDashboard() },
    '/tickets': { auth: true, render: () => renderTicketsList() },
    '/tickets/:id': { auth: true, render: (id) => renderTicketDetail(id) },
    '/kb': { auth: true, render: () => renderKB() },
    '/settings': { auth: true, render: () => renderSettings('account') },
    '/departments': { auth: true, render: () => renderSettings('depts') },
    '/users': { auth: true, render: () => renderSettings('users') },
    '/agents': { auth: true, render: () => renderSettings('agents') },
    '/categories': { auth: true, render: () => renderSettings('categories') },
    '/priorities': { auth: true, render: () => renderSettings('priorities') },
    '/reports': { auth: true, render: () => renderSettings('reports') }
};

// Helper for safely attaching submit event listeners to elements that may not exist in the DOM
function safeAddSubmitListener(id, callback) {
    const el = document.getElementById(id);
    if (el) {
        el.addEventListener('submit', callback);
    }
}

// Router implementation
const router = {
    navigate(path) {
        window.location.hash = path;
    },

    getPath() {
        const hash = window.location.hash || '#/dashboard';
        const rawPath = hash.replace('#', '');
        const qIndex = rawPath.indexOf('?');
        return qIndex !== -1 ? rawPath.substring(0, qIndex) : rawPath;
    },

    getQueryParams() {
        const hash = window.location.hash || '';
        const qIndex = hash.indexOf('?');
        if (qIndex === -1) return {};
        
        const queryString = hash.substring(qIndex + 1);
        const pairs = queryString.split('&');
        const params = {};
        for (const pair of pairs) {
            const [key, val] = pair.split('=');
            if (key) {
                params[decodeURIComponent(key)] = decodeURIComponent(val || '');
            }
        }
        return params;
    },

    match(path) {
        // Dynamic route matching, e.g. /tickets/12
        const pathParts = path.split('/');
        
        for (const route in routes) {
            const routeParts = route.split('/');
            if (routeParts.length !== pathParts.length) continue;
            
            let match = true;
            let params = [];
            
            for (let i = 0; i < routeParts.length; i++) {
                if (routeParts[i].startsWith(':')) {
                    params.push(pathParts[i]);
                } else if (routeParts[i] !== pathParts[i]) {
                    match = false;
                    break;
                }
            }
            
            if (match) {
                return { route: routes[route], params };
            }
        }
        return null;
    },

    async handleRoute() {
        const path = this.getPath();
        const match = this.match(path);
        
        if (!match) {
            this.navigate('/dashboard');
            return;
        }

        const { route, params } = match;
        const token = api.getToken();
        const user = api.getUser();

        // Sync user role and username with backend to prevent out-of-sync session states
        if (token) {
            try {
                const profile = await api.get('/profile');
                if (profile.role !== user.role || profile.username !== user.username) {
                    localStorage.setItem('user_role', profile.role);
                    localStorage.setItem('user_name', profile.username);
                    // Force complete reload to rebuild the shell and navigation state
                    window.location.reload();
                    return;
                }
            } catch (err) {
                console.warn("Failed to sync session profile:", err);
            }
        }

        // Access check
        if (route.auth && !token) {
            this.navigate('/login');
            return;
        }

        if (!route.auth && token) {
            this.navigate('/dashboard');
            return;
        }

        // Hide main page loader if running
        const loader = document.getElementById('initial-loader');
        if (loader) loader.style.display = 'none';

        // Render target page
        try {
            await route.render(...params);
            
            // Set active class in sidebar if logged in
            if (token) {
                // Determine root page menu active item
                 let activeItem = 'dashboard';
                 if (path.startsWith('/tickets')) activeItem = 'tickets';
                 else if (path.startsWith('/users')) activeItem = 'users';
                 else if (path.startsWith('/agents')) activeItem = 'agents';
                 else if (path.startsWith('/departments')) activeItem = 'departments';
                 else if (path.startsWith('/categories')) activeItem = 'categories';
                 else if (path.startsWith('/priorities')) activeItem = 'priorities';
                 else if (path.startsWith('/reports')) activeItem = 'reports';
                 else if (path.startsWith('/kb')) activeItem = 'kb';
                 else if (path.startsWith('/settings')) activeItem = 'settings';
                
                const currentAnchor = document.querySelector(`.sidebar-menu li`);
                if (currentAnchor) {
                    document.querySelectorAll('.sidebar-menu li').forEach(li => li.classList.remove('active'));
                    const targetLi = Array.from(document.querySelectorAll('.sidebar-menu li a'))
                        .find(a => {
                            const onclickAttr = a.getAttribute('onclick') || '';
                            return onclickAttr.includes(`/${activeItem}`);
                        })?.parentElement;
                    if (targetLi) targetLi.classList.add('active');
                }
            }
        } catch (e) {
            console.error("Router navigation error:", e);
            ui.showToast(e.message || "Failed to load view.", "danger");
        }
    }
};

// Global startup event listeners
window.addEventListener('hashchange', () => router.handleRoute());
window.addEventListener('auth-failed', () => router.navigate('/login'));
window.addEventListener('DOMContentLoaded', () => {
    // Check initial local storage theme
    const theme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', theme);
    
    router.handleRoute();
    
    // Periodically poll notifications for live updates (every 5 seconds)
    setInterval(() => {
        if (api.getToken()) {
            loadNotificationBadge();
            const list = document.getElementById('notifications-list');
            if (list && list.classList.contains('show')) {
                loadNotifications();
            }
        }
    }, 5000);
});

// Theme System implementation
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    
    // Toggle button icons
    const icon = document.querySelector('#theme-toggle-btn i');
    if (icon) {
        icon.className = newTheme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    }
    
    // Update theme settings in charts if looking at analytics
    if (router.getPath() === '/dashboard' && api.getUser().role === 'admin') {
        renderDashboard(); // Rebuild graphs for colors
    }
}

// -------------------------------------------------------------
// VIEW RENDERERS
// -------------------------------------------------------------

function renderAuthPage(view) {
    const root = document.getElementById('app-root');
    // Extract reset token if reset-password view and present in query
    let extra = {};
    if (view === 'reset-password') {
        const urlParams = new URLSearchParams(window.location.search);
        extra.token = urlParams.get('token') || '';
    }
    root.innerHTML = ui.renderAuth(view, extra);
    
    // Attach authentication events
    const form = document.querySelector('form');
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        if (view === 'login') {
            const userVal = document.getElementById('login-username').value;
            const passVal = document.getElementById('login-password').value;
            try {
                const res = await api.login(userVal, passVal);
                if (res.two_factor_required) {
                    const cardSide = document.querySelector('.auth-card-side');
                    if (cardSide) {
                        cardSide.innerHTML = `
                            <div class="auth-card animated-view" id="auth-2fa-card">
                                <div class="text-center mb-4">
                                    <i class="fa-solid fa-shield-halved text-primary mb-3" style="font-size: 3rem;"></i>
                                    <h2 class="font-heading fw-bold text-dark m-0" style="font-size: 1.6rem; letter-spacing: -0.02em; line-height:1.2;">Two-Factor</h2>
                                    <h3 class="font-heading text-primary fw-bold mb-2" style="font-size: 1.45rem; letter-spacing: -0.02em;">Authentication</h3>
                                    <p class="text-muted small">Enter the 6-digit verification code from your authenticator app</p>
                                </div>
                                <form id="auth-2fa-login-form">
                                    <div class="mb-4">
                                        <label class="form-label text-secondary fw-semibold small">Verification Code</label>
                                        <input type="text" class="form-control text-center text-dark-theme-override" id="login-2fa-code" placeholder="000000" maxlength="6" required style="font-size: 1.5rem; letter-spacing: 0.25rem; background-color: var(--bg-primary); border: 1px solid var(--border-color) !important;">
                                    </div>
                                    <button type="submit" class="btn btn-primary w-100 py-2.5 fw-semibold mb-3 rounded-3">Verify & Login</button>
                                    <button type="button" class="btn btn-link w-100 py-2.5 small text-decoration-none text-muted" onclick="router.navigate('/login')">Cancel</button>
                                </form>
                            </div>
                        `;
                        
                        document.getElementById('auth-2fa-login-form').addEventListener('submit', async (event) => {
                            event.preventDefault();
                            const code = document.getElementById('login-2fa-code').value.trim();
                            try {
                                const data = await api.post('/login-2fa', { username: res.username, code });
                                if (data.token) {
                                    api.setToken(data.token);
                                    api.setUser(data.user.username, data.user.role);
                                }
                                ui.showToast("Logged in successfully!");
                                router.navigate('/dashboard');
                            } catch (err) {
                                ui.showToast(err.message, 'danger');
                            }
                        });
                    }
                } else {
                    ui.showToast("Logged in successfully!");
                    router.navigate('/dashboard');
                }
            } catch (err) {
                ui.showToast(err.message, 'danger');
            }
        } else if (view === 'register') {
            const u = document.getElementById('reg-username').value;
            const em = document.getElementById('reg-email').value;
            const p = document.getElementById('reg-password').value;
            try {
                const res = await api.register(u, em, p);
                ui.showToast(res.message);
                if (res.dev_link) {
                    ui.openModal("SMTP Mock Mode (Development)", `
                        <div class="text-center p-3">
                            <i class="fa-solid fa-envelope-open-text text-primary mb-3" style="font-size: 2.5rem;"></i>
                            <h6 class="fw-bold text-dark-theme-override">SMTP is Unconfigured</h6>
                            <p class="text-muted small">Since your SMTP settings are empty, the email was not sent. Use this mock verification link to verify your account:</p>
                            <a href="${res.dev_link}" class="btn btn-primary rounded-pill px-4 mt-2" target="_blank" onclick="ui.closeModal(); router.navigate('/login');">Verify Email Now</a>
                        </div>
                    `);
                } else {
                    router.navigate('/login');
                }
            } catch (err) {
                ui.showToast(err.message, 'danger');
            }
        } else if (view === 'forgot-password') {
            const em = document.getElementById('forgot-email').value;
            try {
                const res = await api.post('/forgot-password', { email: em });
                ui.showToast(res.message);
                if (res.dev_link) {
                    ui.openModal("SMTP Mock Mode (Development)", `
                        <div class="text-center p-3">
                            <i class="fa-solid fa-key text-danger mb-3" style="font-size: 2.5rem;"></i>
                            <h6 class="fw-bold text-dark-theme-override">SMTP is Unconfigured</h6>
                            <p class="text-muted small">Since your SMTP settings are empty, the email was not sent. Use this mock reset link to change your password:</p>
                            <a href="${res.dev_link}" class="btn btn-danger rounded-pill px-4 mt-2" target="_blank" onclick="ui.closeModal(); router.navigate('/login');">Reset Password Now</a>
                        </div>
                    `);
                } else {
                    router.navigate('/login');
                }
            } catch (err) {
                ui.showToast(err.message, 'danger');
            }
        } else if (view === 'reset-password') {
            const t = document.getElementById('reset-token').value;
            const p = document.getElementById('reset-password').value;
            try {
                const res = await api.post('/reset-password', { token: t, password: p });
                ui.showToast(res.message);
                router.navigate('/login');
            } catch (err) {
                ui.showToast(err.message, 'danger');
            }
        }
    });
}

async function renderDashboard() {
    const root = document.getElementById('app-root');
    const user = api.getUser();
    
    // Inject navigation shell with blank layout first
    root.innerHTML = ui.renderShell(user.role, 'dashboard', '<div id="dashboard-widgets-anchor">Loading stats...</div>');
    
    loadNotificationBadge();
    
    try {
        const stats = await api.get('/dashboard');
        const anchor = document.getElementById('dashboard-widgets-anchor');
        
        if (user.role === 'customer') {
            anchor.innerHTML = ui.renderCustomerDashboard(stats);
        } else if (user.role === 'agent') {
            anchor.innerHTML = ui.renderAgentDashboard(stats);
        } else if (user.role === 'admin') {
            anchor.innerHTML = ui.renderAdminDashboard(stats);
            
            // Build Graphs
            const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
            dashboardCharts.renderTrends('trendsChart', stats.charts.trends.labels, stats.charts.trends, isDark);
            dashboardCharts.renderPriorities('priorityChart', stats.charts.priority_distribution, isDark);
            
            // Populate recent tickets table
            const ticketsTable = document.querySelector('#recent-tickets-table tbody');
            if (ticketsTable) {
                ticketsTable.innerHTML = stats.recent_tickets.map(t => {
                    // Status text styling
                    let statusColor = '#64748b';
                    if (t.status === 'Open') statusColor = '#10b981'; // Green
                    else if (t.status === 'In Progress') statusColor = '#3b82f6'; // Blue
                    else if (t.status === 'Pending') statusColor = '#f59e0b'; // Orange
                    else if (t.status === 'Resolved' || t.status === 'Closed') statusColor = '#10b981';
                    
                    // Priority text styling
                    let prioColor = '#64748b';
                    if (t.priority_name === 'Low') prioColor = '#10b981'; // Greenish
                    else if (t.priority_name === 'Medium') prioColor = '#f59e0b'; // Orange/Yellow
                    else if (t.priority_name === 'High' || t.priority_name === 'Critical') prioColor = '#ef4444'; // Red
                    
                    return `
                        <tr>
                            <td><a href="javascript:void(0)" onclick="router.navigate('/tickets/${t.id}')" class="text-decoration-none fw-semibold" style="color: #2563eb;">${t.ticket_number}</a></td>
                            <td class="text-dark-theme-override">${t.subject}</td>
                            <td><span class="fw-semibold" style="color: ${statusColor};">${t.status}</span></td>
                            <td><span class="fw-semibold" style="color: ${prioColor};">${t.priority_name}</span></td>
                            <td class="text-dark-theme-override">${t.assigned_agent_name}</td>
                        </tr>
                    `;
                }).join('') || '<tr><td colspan="5" class="text-center py-3 text-muted">No recent tickets.</td></tr>';
            }
            
            // Populate top performing agents list with avatar and subtitle
            const agentsList = document.getElementById('top-agents-list');
            if (agentsList) {
                const avatarColors = ['#4f46e5', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];
                agentsList.innerHTML = stats.charts.agent_performance.map((a, idx) => {
                    const avatarColor = avatarColors[idx % avatarColors.length];
                    const initials = a.username.split(' ').map(n => n[0]).join('').toUpperCase();
                    return `
                        <li class="list-group-item d-flex align-items-center gap-3 bg-transparent border-0 px-0 py-2.5">
                            <div class="d-flex align-items-center justify-content-center text-white fw-bold" 
                                 style="width: 40px; height: 40px; border-radius: 50%; background-color: ${avatarColor}; font-size: 0.9rem;">
                                ${initials}
                            </div>
                            <div class="d-flex flex-column">
                                <span class="fw-semibold text-dark-theme-override" style="font-size: 0.95rem;">${a.username}</span>
                                <span class="text-muted" style="font-size: 0.8rem;">${a.resolved_tickets} Closed</span>
                            </div>
                        </li>
                    `;
                }).join('') || '<li class="list-group-item text-center py-3 text-muted">No agents active.</li>';
            }
        }
    } catch (err) {
        ui.showToast(err.message, 'danger');
    }
}

let ticketsTableInstance = null;

async function renderTicketsList() {
    const root = document.getElementById('app-root');
    const user = api.getUser();
    
    root.innerHTML = ui.renderShell(user.role, 'tickets', ui.renderTicketsList(user.role));
    loadNotificationBadge();
    
    // Setup DataTables
    refreshTicketsTable();
}

async function refreshTicketsTable() {
    const status = document.getElementById('ticket-filter-status')?.value || '';
    const priority = document.getElementById('ticket-filter-priority')?.value || '';
    
    let url = `/tickets?status=${status}&priority=${priority}`;
    
    try {
        const tickets = await api.get(url);
        
        // Destroy existing DataTables instance
        if (ticketsTableInstance) {
            ticketsTableInstance.destroy();
        }
        
        const tbody = document.querySelector('#tickets-datatable tbody');
        if (!tbody) return;
        
        tbody.innerHTML = tickets.map(t => {
            let statusClass = 'border-secondary';
            if (t.status === 'Open') statusClass = 'border-primary';
            else if (t.status === 'In Progress') statusClass = 'border-warning';
            else if (t.status === 'Resolved') statusClass = 'border-success';
            
            return `
                <tr>
                    <td><strong>${t.ticket_number}</strong></td>
                    <td>${t.subject}</td>
                    <td>${t.category_name}</td>
                    <td><span class="badge bg-${t.priority_color}">${t.priority_name}</span></td>
                    <td><span class="badge-custom bg-light text-dark border ${statusClass}">${t.status}</span></td>
                    <td>${t.customer_name}</td>
                    <td>${t.assigned_agent_name}</td>
                    <td>${new Date(t.created_at).toLocaleDateString()}</td>
                    <td>
                        <button class="btn btn-sm btn-primary rounded-pill px-3" onclick="router.navigate('/tickets/${t.id}')">
                            <i class="fa-solid fa-eye me-1"></i>View
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
        
        // Initialize DataTables
        ticketsTableInstance = $('#tickets-datatable').DataTable({
            retrieve: true,
            pageLength: 10,
            ordering: true,
            info: true,
            language: {
                search: "_INPUT_",
                searchPlaceholder: "Search tickets...",
                emptyTable: "No tickets found."
            }
        });

        // Apply query search parameter if present
        const queryParams = router.getQueryParams();
        if (queryParams.search) {
            const searchTerm = queryParams.search.trim();
            // Try to find if it is an exact match for a ticket number (e.g. TKT-20260604-XYZ)
            const exactMatch = tickets.find(t => t.ticket_number.toLowerCase() === searchTerm.toLowerCase());
            if (exactMatch) {
                // Navigate directly to the detail page!
                router.navigate(`/tickets/${exactMatch.id}`);
                return;
            }
            ticketsTableInstance.search(searchTerm).draw();
        }
    } catch (e) {
        ui.showToast(e.message, 'danger');
    }
}

async function renderTicketDetail(id) {
    const root = document.getElementById('app-root');
    const user = api.getUser();
    
    try {
        const ticket = await api.get(`/tickets/${id}`);
        root.innerHTML = ui.renderShell(user.role, 'tickets', ui.renderTicketDetail(ticket, user.role));
        loadNotificationBadge();
        
        // Render attachments
        const attachmentsAnchor = document.getElementById('ticket-attachments-list');
        if (attachmentsAnchor) {
            attachmentsAnchor.innerHTML = ticket.attachments.map(a => `
                <div class="col-6 col-md-4">
                    <div class="card p-2 border border-light shadow-xs rounded-3 d-flex align-items-center flex-row gap-2 bg-light">
                        <i class="fa-solid fa-file-pdf fs-4 text-danger"></i>
                        <div class="overflow-hidden">
                            <a href="/static/${a.file_path}" target="_blank" class="small text-decoration-none fw-bold d-block text-truncate text-accent">${a.file_name}</a>
                            <span class="x-small text-muted">${(a.file_size / 1024).toFixed(1)} KB</span>
                        </div>
                    </div>
                </div>
            `).join('') || '<div class="col-12 text-muted small">No attachments.</div>';
        }
        
        // Render comments
        renderComments(ticket.comments);
        
        // Render history
        const historyAnchor = document.getElementById('detail-history-list');
        if (historyAnchor) {
            historyAnchor.innerHTML = ticket.history.map(h => `
                <div class="d-flex gap-2 mb-2 pb-2 border-bottom border-light">
                    <i class="fa-solid fa-circle-dot text-primary mt-1" style="font-size:0.5rem;"></i>
                    <div>
                        <div class="fw-bold">${h.action} <span class="fw-normal text-muted">by ${h.username}</span></div>
                        <div class="text-muted small">${h.details}</div>
                        <div class="x-small text-muted mt-1">${new Date(h.created_at).toLocaleString()}</div>
                    </div>
                </div>
            `).join('') || '<div class="text-muted">No history.</div>';
        }

        // If staff, load action panels options (agents lists, departments list)
        if (user.role === 'admin' || user.role === 'agent') {
            // Load priorities options
            const prios = await api.get('/priorities');
            const prioSelect = document.getElementById('detail-action-priority');
            if (prioSelect) {
                prioSelect.innerHTML = prios.map(p => `
                    <option value="${p.id}" ${ticket.priority_id === p.id ? 'selected' : ''}>${p.name}</option>
                `).join('');
            }
            
            // Load agents list
            const agents = await api.get('/users?role=agent');
            const agentSelect = document.getElementById('detail-action-agent');
            if (agentSelect) {
                agentSelect.innerHTML = '<option value="">Unassigned</option>' + agents.map(a => `
                    <option value="${a.id}" ${ticket.assigned_agent_id === a.id ? 'selected' : ''}>${a.username}</option>
                `).join('');
            }
        }
        
        if (user.role === 'admin') {
            // Load departments list
            const depts = await api.get('/departments');
            const deptSelect = document.getElementById('detail-action-dept');
            if (deptSelect) {
                deptSelect.innerHTML = '<option value="">None</option>' + depts.map(d => `
                    <option value="${d.id}" ${ticket.department_id === d.id ? 'selected' : ''}>${d.name}</option>
                `).join('');
            }
        }

        // Star click handlers for feedback rating selection
        const stars = document.querySelectorAll('#feedback-star-selector i');
        stars.forEach(star => {
            star.addEventListener('click', (e) => {
                const rating = e.target.getAttribute('data-rating');
                document.getElementById('feedback-rating-value').value = rating;
                
                // Color stars
                stars.forEach(s => {
                    const r = s.getAttribute('data-rating');
                    if (r <= rating) {
                        s.classList.add('active');
                    } else {
                        s.classList.remove('active');
                    }
                });
            });
        });
        
        // Setup Submit forms
        safeAddSubmitListener('detail-comment-form', async (e) => {
            e.preventDefault();
            const commentText = document.getElementById('new-comment-text').value;
            const isInternal = document.getElementById('comment-is-internal')?.checked || false;
            
            try {
                await api.post(`/tickets/${id}/comments`, { comment_text: commentText, is_internal: isInternal });
                ui.showToast('Reply posted successfully!');
                renderTicketDetail(id); // Reload
            } catch (err) {
                ui.showToast(err.message, 'danger');
            }
        });
        
        safeAddSubmitListener('detail-upload-form', async (e) => {
            e.preventDefault();
            const fileInput = document.getElementById('attachment-file-input');
            if (fileInput.files.length === 0) return;
            
            const formData = new FormData();
            formData.append('attachment', fileInput.files[0]);
            
            try {
                // Custom multipart post
                const endpoint = `/tickets/${id}/attachments`;
                const headers = { 'Authorization': `Bearer ${api.getToken()}` };
                const res = await fetch(`/api${endpoint}`, { method: 'POST', body: formData, headers });
                
                if (!res.ok) {
                    const err = await res.json();
                    throw new Error(err.message);
                }
                
                ui.showToast('Attachment uploaded successfully!');
                renderTicketDetail(id); // Reload
            } catch (err) {
                ui.showToast(err.message, 'danger');
            }
        });

    } catch (e) {
        ui.showToast(e.message, 'danger');
        router.navigate('/tickets');
    }
}

function renderComments(comments) {
    const anchor = document.getElementById('detail-comments-list');
    if (!anchor) return;
    
    anchor.innerHTML = comments.map(c => {
        let typeClass = 'comment-customer';
        if (c.user_role === 'agent' || c.user_role === 'admin') typeClass = 'comment-agent';
        if (c.is_internal) typeClass = 'comment-internal';
        
        return `
            <div class="comment-card ${typeClass}">
                <div class="comment-header">
                    <span>${c.username} (${c.user_role.toUpperCase()})</span>
                    <span>${new Date(c.created_at).toLocaleString()}</span>
                </div>
                <div class="comment-body whitespace-pre-wrap">${c.comment_text}</div>
            </div>
        `;
    }).join('') || '<div class="text-center py-4 text-muted">No replies yet in this ticket.</div>';
    
    // Auto-scroll comments to bottom
    anchor.scrollTop = anchor.scrollHeight;
}

// -------------------------------------------------------------
// TICKET LIFECYCLE ACTION HANDLERS
// -------------------------------------------------------------

async function updateTicketStatus(id) {
    const status = document.getElementById('detail-action-status').value;
    try {
        await api.put(`/tickets/${id}`, { status });
        ui.showToast('Status updated!');
        renderTicketDetail(id);
    } catch (e) {
        ui.showToast(e.message, 'danger');
    }
}

async function updateTicketAgent(id) {
    const assigned_agent_id = document.getElementById('detail-action-agent').value;
    try {
        await api.put(`/tickets/${id}`, { assigned_agent_id });
        ui.showToast('Assignment updated!');
        renderTicketDetail(id);
    } catch (e) {
        ui.showToast(e.message, 'danger');
    }
}

async function updateTicketPriority(id) {
    const priority_id = document.getElementById('detail-action-priority').value;
    try {
        await api.put(`/tickets/${id}`, { priority_id });
        ui.showToast('Priority updated!');
        renderTicketDetail(id);
    } catch (e) {
        ui.showToast(e.message, 'danger');
    }
}

async function updateTicketDept(id) {
    const department_id = document.getElementById('detail-action-dept').value;
    try {
        await api.put(`/tickets/${id}`, { department_id });
        ui.showToast('Department updated!');
        renderTicketDetail(id);
    } catch (e) {
        ui.showToast(e.message, 'danger');
    }
}

async function deleteTicket(id) {
    if (!confirm("Are you sure you want to permanently delete this ticket and all its histories/attachments?")) return;
    try {
        const res = await api.delete(`/tickets/${id}`);
        ui.showToast(res.message);
        router.navigate('/tickets');
    } catch (e) {
        ui.showToast(e.message, 'danger');
    }
}

async function customerCloseTicket(id) {
    try {
        await api.put(`/tickets/${id}`, { status: 'Closed' });
        ui.showToast('Ticket marked as closed!');
        renderTicketDetail(id);
    } catch (e) {
        ui.showToast(e.message, 'danger');
    }
}

async function submitTicketFeedback(ticketId) {
    const rating = document.getElementById('feedback-rating-value').value;
    const message = document.getElementById('feedback-message-value').value;
    try {
        await api.post('/feedback', { ticket_id: ticketId, rating, message });
        ui.showToast('Feedback submitted successfully!');
        renderTicketDetail(ticketId);
    } catch (e) {
        ui.showToast(e.message, 'danger');
    }
}

// -------------------------------------------------------------
// NEW TICKET CREATION MODAL
// -------------------------------------------------------------

async function openTicketCreateModal() {
    try {
        const cats = await api.get('/categories');
        const prios = await api.get('/priorities');
        const depts = await api.get('/departments');
        
        const catOpts = cats.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
        const prioOpts = prios.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
        const deptOpts = depts.map(d => `<option value="${d.id}">${d.name}</option>`).join('');
        
        const bodyHtml = `
            <form id="create-ticket-form" enctype="multipart/form-data">
                <div class="mb-3">
                    <label class="form-label text-muted small fw-bold">Ticket Subject</label>
                    <input type="text" class="form-control" id="create-tkt-subject" required placeholder="Brief description of the problem">
                </div>
                <div class="mb-3">
                    <label class="form-label text-muted small fw-bold">Detailed Description</label>
                    <textarea class="form-control" id="create-tkt-desc" rows="4" required placeholder="Provide step-by-step description..."></textarea>
                </div>
                <div class="row g-3 mb-3">
                    <div class="col-6">
                        <label class="form-label text-muted small fw-bold">Category</label>
                        <select class="form-select" id="create-tkt-cat" required>${catOpts}</select>
                    </div>
                    <div class="col-6">
                        <label class="form-label text-muted small fw-bold">Priority</label>
                        <select class="form-select" id="create-tkt-prio" required>${prioOpts}</select>
                    </div>
                </div>
                <div class="mb-3">
                    <label class="form-label text-muted small fw-bold">Assign Department</label>
                    <select class="form-select" id="create-tkt-dept">
                        <option value="">Decide department automatically</option>
                        ${deptOpts}
                    </select>
                </div>
                <div class="mb-4">
                    <label class="form-label text-muted small fw-bold">Attachment Upload</label>
                    <input class="form-control" type="file" id="create-tkt-file" multiple>
                    <div class="form-text small">Allowed: PDF, DOCX, XLSX, images (Max 16MB)</div>
                </div>
                <button type="submit" class="btn btn-primary w-100 rounded-pill py-2.5">
                    Submit Ticket Request
                </button>
            </form>
        `;
        
        ui.openModal("Create Support Ticket Request", bodyHtml, '', 'lg');
        
        // Attach Submit Event
        safeAddSubmitListener('create-ticket-form', async (e) => {
            e.preventDefault();
            
            const formData = new FormData();
            formData.append('subject', document.getElementById('create-tkt-subject').value);
            formData.append('description', document.getElementById('create-tkt-desc').value);
            formData.append('category_id', document.getElementById('create-tkt-cat').value);
            formData.append('priority_id', document.getElementById('create-tkt-prio').value);
            formData.append('department_id', document.getElementById('create-tkt-dept').value);
            
            // Multiple attachments
            const fileInput = document.getElementById('create-tkt-file');
            for (let i = 0; i < fileInput.files.length; i++) {
                formData.append('attachments', fileInput.files[i]);
            }
            
            try {
                const headers = { 'Authorization': `Bearer ${api.getToken()}` };
                const res = await fetch('/api/tickets', { method: 'POST', body: formData, headers });
                
                if (!res.ok) {
                    const err = await res.json();
                    throw new Error(err.message);
                }
                
                ui.showToast('Ticket created successfully!');
                ui.closeModal();
                router.navigate('/tickets');
            } catch (err) {
                ui.showToast(err.message, 'danger');
            }
        });
    } catch (e) {
        ui.showToast(e.message, 'danger');
    }
}

let knownNotificationsUser = null;
let knownNotificationIds = null;

async function loadNotificationBadge() {
    try {
        const userObj = api.getUser();
        const username = userObj ? userObj.username : null;
        
        // Reset cached notifications if user changed
        if (username !== knownNotificationsUser) {
            knownNotificationsUser = username;
            knownNotificationIds = null;
        }

        const notifs = await api.get('/notifications');
        const unreadNotifs = notifs.filter(n => !n.is_read);
        const unread = unreadNotifs.length;
        
        // Show live toast alerts for newly arrived unread notifications
        if (knownNotificationIds !== null) {
            unreadNotifs.forEach(n => {
                if (!knownNotificationIds.has(n.id)) {
                    ui.showToast(`🔔 ${n.title}: ${n.message}`, 'info');
                }
            });
        }
        
        // Update cached notification IDs
        knownNotificationIds = new Set(notifs.map(n => n.id));
        
        const badge = document.getElementById('notif-badge');
        if (badge) {
            if (unread > 0) {
                badge.innerText = unread;
                badge.style.display = 'block';
            } else {
                badge.style.display = 'none';
            }
        }
    } catch (e) {
        console.warn("Failed to retrieve notifications count", e);
    }
}

async function loadNotifications() {
    try {
        const notifs = await api.get('/notifications');
        const list = document.getElementById('notifications-list');
        if (!list) return;
        
        let html = `<li><h6 class="dropdown-header text-dark">Notifications</h6></li>`;
        if (notifs.length === 0) {
            html += `<li class="text-center py-3 text-muted">No notifications.</li>`;
        } else {
            notifs.forEach(n => {
                html += `
                    <li class="p-2 border-bottom border-light ${n.is_read ? 'bg-transparent' : 'bg-light-accent-border'}">
                        <div class="fw-bold text-dark-theme-override">${n.title}</div>
                        <div class="text-muted small">${n.message}</div>
                        <div class="x-small text-muted text-end mt-1">${new Date(n.created_at).toLocaleString()}</div>
                    </li>
                `;
            });
            html += `
                <li class="text-center pt-2">
                    <button class="btn btn-link text-decoration-none btn-sm" onclick="markAllNotificationsRead()">Mark all read</button>
                </li>
            `;
        }
        list.innerHTML = html;
    } catch (e) {
        console.error("Failed to load notifications list", e);
    }
}

async function markAllNotificationsRead() {
    try {
        await api.post('/notifications/read');
        ui.showToast('All notifications marked as read.');
        loadNotificationBadge();
        loadNotifications();
    } catch (e) {
        ui.showToast(e.message, 'danger');
    }
}

// -------------------------------------------------------------
// ADMINISTRATIVE SYSTEM SETTINGS Tab Logic
// -------------------------------------------------------------

async function renderSettings(activeTab = 'depts') {
    const root = document.getElementById('app-root');
    const user = api.getUser();
    
    const path = router.getPath();
    let shellActiveMenu = 'settings';
    if (path.startsWith('/departments')) shellActiveMenu = 'departments';
    else if (path.startsWith('/users')) shellActiveMenu = 'users';
    else if (path.startsWith('/agents')) shellActiveMenu = 'agents';
    else if (path.startsWith('/categories')) shellActiveMenu = 'categories';
    else if (path.startsWith('/priorities')) shellActiveMenu = 'priorities';
    else if (path.startsWith('/reports')) shellActiveMenu = 'reports';
    
    root.innerHTML = ui.renderShell(user.role, shellActiveMenu, ui.renderSettingsView(user.role));
    loadNotificationBadge();
    
    // Show correct tab panel and load data for the active tab only (on-demand loading)
    let targetPaneId = 'v-pills-depts';
    if (activeTab === 'depts') {
        targetPaneId = 'v-pills-depts';
        loadSettingsDepts();
    } else if (activeTab === 'users' || activeTab === 'agents') {
        targetPaneId = 'v-pills-users';
        loadAdminUsers();
    } else if (activeTab === 'categories') {
        targetPaneId = 'v-pills-cats';
        loadSettingsCategories();
    } else if (activeTab === 'priorities') {
        targetPaneId = 'v-pills-prios';
        loadSettingsPriorities();
    } else if (activeTab === 'reports') {
        targetPaneId = 'v-pills-reports';
    } else if (activeTab === 'account') {
        targetPaneId = 'v-pills-account';
    }
    
    document.querySelectorAll('#settings-pills-tabContent .tab-pane').forEach(pane => {
        pane.classList.remove('show', 'active');
    });
    const targetPane = document.getElementById(targetPaneId);
    if (targetPane) {
        targetPane.classList.add('show', 'active');
    }
    
    // Attach form triggers
    safeAddSubmitListener('report-generate-form', async (e) => {
        e.preventDefault();
        const report_type = document.getElementById('report-select-type').value;
        const report_format = document.getElementById('report-select-format').value;
        
        try {
            ui.showToast('Generating report file...');
            // Binary report loading
            const blob = await api.request(`/reports?type=${report_type}&format=${report_format}`);
            
            // Trigger browser download
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `report_${report_type}_${new Date().toISOString().slice(0,10)}.${report_format === 'excel' ? 'xlsx' : report_format}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
            ui.showToast('Report downloaded!');
        } catch (err) {
            ui.showToast(err.message, 'danger');
        }
    });
}

// Settings: Departments
async function loadSettingsDepts() {
    try {
        const depts = await api.get('/departments');
        const tbody = document.getElementById('depts-tbody');
        if (!tbody) return;
        
        tbody.innerHTML = depts.map(d => `
            <tr>
                <td><strong>${d.name}</strong></td>
                <td>${d.description || '-'}</td>
                <td>
                    <button class="btn btn-xs btn-outline-primary me-1" onclick="openEditDeptModal(${d.id}, '${d.name}', '${d.description || ''}')"><i class="fa-solid fa-edit"></i></button>
                    <button class="btn btn-xs btn-outline-danger" onclick="deleteDept(${d.id})"><i class="fa-solid fa-trash"></i></button>
                </td>
            </tr>
        `).join('') || '<tr><td colspan="3" class="text-center text-muted">No departments configured.</td></tr>';
    } catch (e) {
        console.error(e);
    }
}

function openCreateDeptModal() {
    const body = `
        <form id="create-dept-form">
            <div class="mb-3">
                <label class="form-label text-muted small fw-bold">Department Name</label>
                <input type="text" class="form-control" id="create-dept-name" required>
            </div>
            <div class="mb-3">
                <label class="form-label text-muted small fw-bold">Description</label>
                <textarea class="form-control" id="create-dept-desc" rows="2"></textarea>
            </div>
            <button type="submit" class="btn btn-primary w-100 py-2.5 rounded-pill">Create Department</button>
        </form>
    `;
    ui.openModal("Add Department", body);
    safeAddSubmitListener('create-dept-form', async (e) => {
        e.preventDefault();
        const n = document.getElementById('create-dept-name').value;
        const d = document.getElementById('create-dept-desc').value;
        try {
            await api.post('/departments', { name: n, description: d });
            ui.showToast("Department created!");
            ui.closeModal();
            loadSettingsDepts();
        } catch (err) {
            ui.showToast(err.message, 'danger');
        }
    });
}

function openEditDeptModal(id, name, desc) {
    const body = `
        <form id="edit-dept-form">
            <div class="mb-3">
                <label class="form-label text-muted small fw-bold">Department Name</label>
                <input type="text" class="form-control" id="edit-dept-name" value="${name}" required>
            </div>
            <div class="mb-3">
                <label class="form-label text-muted small fw-bold">Description</label>
                <textarea class="form-control" id="edit-dept-desc" rows="2">${desc}</textarea>
            </div>
            <button type="submit" class="btn btn-primary w-100 py-2.5 rounded-pill">Update Department</button>
        </form>
    `;
    ui.openModal("Edit Department", body);
    safeAddSubmitListener('edit-dept-form', async (e) => {
        e.preventDefault();
        const n = document.getElementById('edit-dept-name').value;
        const d = document.getElementById('edit-dept-desc').value;
        try {
            await api.put(`/departments/${id}`, { name: n, description: d });
            ui.showToast("Department updated!");
            ui.closeModal();
            loadSettingsDepts();
        } catch (err) {
            ui.showToast(err.message, 'danger');
        }
    });
}

async function deleteDept(id) {
    if (!confirm("Delete this department? Agents and tickets in it will be unassigned.")) return;
    try {
        await api.delete(`/departments/${id}`);
        ui.showToast("Department deleted.");
        loadSettingsDepts();
    } catch (e) {
        ui.showToast(e.message, 'danger');
    }
}

// Settings: Categories
async function loadSettingsCategories() {
    try {
        const cats = await api.get('/categories');
        const tbody = document.getElementById('cats-tbody');
        if (!tbody) return;
        
        tbody.innerHTML = cats.map(c => `
            <tr>
                <td><strong>${c.name}</strong></td>
                <td>${c.description || '-'}</td>
                <td>
                    <button class="btn btn-xs btn-outline-primary me-1" onclick="openEditCategoryModal(${c.id}, '${c.name}', '${c.description || ''}')"><i class="fa-solid fa-edit"></i></button>
                    <button class="btn btn-xs btn-outline-danger" onclick="deleteCategory(${c.id})"><i class="fa-solid fa-trash"></i></button>
                </td>
            </tr>
        `).join('') || '<tr><td colspan="3" class="text-center text-muted">No categories configured.</td></tr>';
    } catch (e) {
        console.error(e);
    }
}

function openCreateCategoryModal() {
    const body = `
        <form id="create-cat-form">
            <div class="mb-3">
                <label class="form-label text-muted small fw-bold">Category Name</label>
                <input type="text" class="form-control" id="create-cat-name" required>
            </div>
            <div class="mb-3">
                <label class="form-label text-muted small fw-bold">Description</label>
                <textarea class="form-control" id="create-cat-desc" rows="2"></textarea>
            </div>
            <button type="submit" class="btn btn-primary w-100 py-2.5 rounded-pill">Create Category</button>
        </form>
    `;
    ui.openModal("Add Category", body);
    safeAddSubmitListener('create-cat-form', async (e) => {
        e.preventDefault();
        const n = document.getElementById('create-cat-name').value;
        const d = document.getElementById('create-cat-desc').value;
        try {
            await api.post('/categories', { name: n, description: d });
            ui.showToast("Category created!");
            ui.closeModal();
            loadSettingsCategories();
        } catch (err) {
            ui.showToast(err.message, 'danger');
        }
    });
}

function openEditCategoryModal(id, name, desc) {
    const body = `
        <form id="edit-cat-form">
            <div class="mb-3">
                <label class="form-label text-muted small fw-bold">Category Name</label>
                <input type="text" class="form-control" id="edit-cat-name" value="${name}" required>
            </div>
            <div class="mb-3">
                <label class="form-label text-muted small fw-bold">Description</label>
                <textarea class="form-control" id="edit-cat-desc" rows="2">${desc}</textarea>
            </div>
            <button type="submit" class="btn btn-primary w-100 py-2.5 rounded-pill">Update Category</button>
        </form>
    `;
    ui.openModal("Edit Category", body);
    safeAddSubmitListener('edit-cat-form', async (e) => {
        e.preventDefault();
        const n = document.getElementById('edit-cat-name').value;
        const d = document.getElementById('edit-cat-desc').value;
        try {
            await api.put(`/categories/${id}`, { name: n, description: d });
            ui.showToast("Category updated!");
            ui.closeModal();
            loadSettingsCategories();
        } catch (err) {
            ui.showToast(err.message, 'danger');
        }
    });
}

async function deleteCategory(id) {
    if (!confirm("Delete this category? This operation will fail if tickets are currently using it.")) return;
    try {
        await api.delete(`/categories/${id}`);
        ui.showToast("Category deleted.");
        loadSettingsCategories();
    } catch (e) {
        ui.showToast(e.message, 'danger');
    }
}

// Settings: Priorities
async function loadSettingsPriorities() {
    try {
        const prios = await api.get('/priorities');
        const tbody = document.getElementById('prios-tbody');
        if (!tbody) return;
        
        tbody.innerHTML = prios.map(p => `
            <tr>
                <td><strong>${p.name}</strong></td>
                <td><span class="badge bg-${p.color_code}">${p.color_code}</span></td>
                <td>
                    <button class="btn btn-xs btn-outline-primary me-1" onclick="openEditPrioModal(${p.id}, '${p.name}', '${p.color_code}')"><i class="fa-solid fa-edit"></i></button>
                    <button class="btn btn-xs btn-outline-danger" onclick="deletePrio(${p.id})"><i class="fa-solid fa-trash"></i></button>
                </td>
            </tr>
        `).join('') || '<tr><td colspan="3" class="text-center text-muted">No priorities configured.</td></tr>';
    } catch (e) {
        console.error(e);
    }
}

function openCreatePrioModal() {
    const body = `
        <form id="create-prio-form">
            <div class="mb-3">
                <label class="form-label text-muted small fw-bold">Priority Name</label>
                <input type="text" class="form-control" id="create-prio-name" required placeholder="e.g. Medium">
            </div>
            <div class="mb-3">
                <label class="form-label text-muted small fw-bold">Badge Color Class (Bootstrap)</label>
                <select class="form-select" id="create-prio-color" required>
                    <option value="info">Info (Cyan)</option>
                    <option value="warning">Warning (Amber)</option>
                    <option value="danger">Danger (Red)</option>
                    <option value="dark">Dark (Slate)</option>
                    <option value="secondary">Secondary (Gray)</option>
                </select>
            </div>
            <button type="submit" class="btn btn-primary w-100 py-2.5 rounded-pill">Create Priority</button>
        </form>
    `;
    ui.openModal("Add Priority", body);
    safeAddSubmitListener('create-prio-form', async (e) => {
        e.preventDefault();
        const n = document.getElementById('create-prio-name').value;
        const c = document.getElementById('create-prio-color').value;
        try {
            await api.post('/priorities', { name: n, color_code: c });
            ui.showToast("Priority level created!");
            ui.closeModal();
            loadSettingsPriorities();
        } catch (err) {
            ui.showToast(err.message, 'danger');
        }
    });
}

function openEditPrioModal(id, name, color) {
    const body = `
        <form id="edit-prio-form">
            <div class="mb-3">
                <label class="form-label text-muted small fw-bold">Priority Name</label>
                <input type="text" class="form-control" id="edit-prio-name" value="${name}" required>
            </div>
            <div class="mb-3">
                <label class="form-label text-muted small fw-bold">Badge Color Class</label>
                <select class="form-select" id="edit-prio-color" required>
                    <option value="info" ${color === 'info' ? 'selected' : ''}>Info (Cyan)</option>
                    <option value="warning" ${color === 'warning' ? 'selected' : ''}>Warning (Amber)</option>
                    <option value="danger" ${color === 'danger' ? 'selected' : ''}>Danger (Red)</option>
                    <option value="dark" ${color === 'dark' ? 'selected' : ''}>Dark (Slate)</option>
                    <option value="secondary" ${color === 'secondary' ? 'selected' : ''}>Secondary (Gray)</option>
                </select>
            </div>
            <button type="submit" class="btn btn-primary w-100 py-2.5 rounded-pill">Update Priority</button>
        </form>
    `;
    ui.openModal("Edit Priority", body);
    safeAddSubmitListener('edit-prio-form', async (e) => {
        e.preventDefault();
        const n = document.getElementById('edit-prio-name').value;
        const c = document.getElementById('edit-prio-color').value;
        try {
            await api.put(`/priorities/${id}`, { name: n, color_code: c });
            ui.showToast("Priority level updated!");
            ui.closeModal();
            loadSettingsPriorities();
        } catch (err) {
            ui.showToast(err.message, 'danger');
        }
    });
}

async function deletePrio(id) {
    if (!confirm("Delete this priority? This will fail if tickets are using it.")) return;
    try {
        await api.delete(`/priorities/${id}`);
        ui.showToast("Priority level deleted.");
        loadSettingsPriorities();
    } catch (e) {
        ui.showToast(e.message, 'danger');
    }
}

// Settings: Accounts & Users List
let usersTableInstance = null;
async function loadAdminUsers() {
    try {
        const users = await api.get('/users');
        
        // Destroy existing DataTables instance
        if (usersTableInstance) {
            usersTableInstance.destroy();
        }
        
        const tbody = document.getElementById('users-tbody');
        if (!tbody) return;
        
        tbody.innerHTML = users.map(u => `
            <tr>
                <td><strong>${u.username}</strong></td>
                <td>${u.email}</td>
                <td><span class="badge ${u.role === 'admin' ? 'bg-danger' : u.role === 'agent' ? 'bg-primary' : 'bg-secondary'}">${u.role}</span></td>
                <td>
                    <span class="badge-custom bg-light text-dark border border-${u.is_active ? 'success' : 'danger'}">${u.is_active ? 'Active' : 'Deactivated'}</span>
                </td>
                <td>${new Date(u.created_at).toLocaleDateString()}</td>
                <td>
                    <button class="btn btn-xs btn-outline-primary me-1" onclick="openEditUserModal(${u.id}, '${u.username}', '${u.email}', '${u.role}', ${u.is_active}, ${u.agent_info ? u.agent_info.department_id : 'null'})">
                        <i class="fa-solid fa-edit"></i>
                    </button>
                    <button class="btn btn-xs btn-outline-danger" onclick="deleteUserAccount(${u.id})">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
        
        // Initialize DataTables
        usersTableInstance = $('#settings-users-table').DataTable({
            retrieve: true,
            pageLength: 10
        });
    } catch (e) {
        ui.showToast(e.message, 'danger');
    }
}

async function openCreateUserModal() {
    try {
        const depts = await api.get('/departments');
        const deptOpts = depts.map(d => `<option value="${d.id}">${d.name}</option>`).join('');
        
        const body = `
            <form id="create-account-form">
                <div class="mb-3">
                    <label class="form-label text-muted small fw-bold">Username</label>
                    <input type="text" class="form-control" id="acc-username" required>
                </div>
                <div class="mb-3">
                    <label class="form-label text-muted small fw-bold">Email Address</label>
                    <input type="email" class="form-control" id="acc-email" required>
                </div>
                <div class="mb-3">
                    <label class="form-label text-muted small fw-bold">Password</label>
                    <input type="password" class="form-control" id="acc-password" required placeholder="Minimum 6 characters">
                </div>
                <div class="row g-3 mb-3">
                    <div class="col-6">
                        <label class="form-label text-muted small fw-bold">Role</label>
                        <select class="form-select" id="acc-role" onchange="toggleAgentDeptField(this.value)">
                            <option value="customer">Customer</option>
                            <option value="agent">Agent</option>
                            <option value="admin">Administrator</option>
                        </select>
                    </div>
                    <div class="col-6" id="agent-dept-container" style="display:none;">
                        <label class="form-label text-muted small fw-bold">Agent Department</label>
                        <select class="form-select" id="acc-dept">
                            <option value="">Unassigned</option>
                            ${deptOpts}
                        </select>
                    </div>
                </div>
                <button type="submit" class="btn btn-primary w-100 py-2.5 rounded-pill mt-2">Create Account</button>
            </form>
        `;
        ui.openModal("Create User Account", body);
        
        safeAddSubmitListener('create-account-form', async (e) => {
            e.preventDefault();
            const payload = {
                username: document.getElementById('acc-username').value,
                email: document.getElementById('acc-email').value,
                password: document.getElementById('acc-password').value,
                role: document.getElementById('acc-role').value,
                department_id: document.getElementById('acc-dept').value || null
            };
            try {
                await api.post('/users', payload);
                ui.showToast("User account created successfully!");
                ui.closeModal();
                loadAdminUsers();
            } catch (err) {
                ui.showToast(err.message, 'danger');
            }
        });
    } catch (e) {
        ui.showToast(e.message, 'danger');
    }
}

function toggleAgentDeptField(role) {
    const field = document.getElementById('agent-dept-container');
    if (field) {
        field.style.display = (role === 'agent') ? 'block' : 'none';
    }
}

async function openEditUserModal(id, username, email, role, is_active, department_id) {
    try {
        const depts = await api.get('/departments');
        const deptOpts = depts.map(d => `<option value="${d.id}" ${d.id === department_id ? 'selected' : ''}>${d.name}</option>`).join('');
        
        const body = `
            <form id="edit-account-form">
                <div class="mb-3">
                    <label class="form-label text-muted small fw-bold">Username</label>
                    <input type="text" class="form-control" id="edit-acc-username" value="${username}" required>
                </div>
                <div class="mb-3">
                    <label class="form-label text-muted small fw-bold">Email Address</label>
                    <input type="email" class="form-control" id="edit-acc-email" value="${email}" required>
                </div>
                <div class="mb-3">
                    <label class="form-label text-muted small fw-bold">Change Password</label>
                    <input type="password" class="form-control" id="edit-acc-password" placeholder="Leave empty to keep current password">
                </div>
                <div class="row g-3 mb-3">
                    <div class="col-6">
                        <label class="form-label text-muted small fw-bold">Role</label>
                        <select class="form-select" id="edit-acc-role" onchange="toggleAgentDeptField(this.value)">
                            <option value="customer" ${role === 'customer' ? 'selected' : ''}>Customer</option>
                            <option value="agent" ${role === 'agent' ? 'selected' : ''}>Agent</option>
                            <option value="admin" ${role === 'admin' ? 'selected' : ''}>Administrator</option>
                        </select>
                    </div>
                    <div class="col-6" id="agent-dept-container" style="display:${role === 'agent' ? 'block' : 'none'};">
                        <label class="form-label text-muted small fw-bold">Agent Department</label>
                        <select class="form-select" id="edit-acc-dept">
                            <option value="">Unassigned</option>
                            ${deptOpts}
                        </select>
                    </div>
                </div>
                <div class="form-check mb-4">
                    <input class="form-check-input" type="checkbox" id="edit-acc-active" ${is_active ? 'checked' : ''}>
                    <label class="form-check-label text-muted small fw-bold" for="edit-acc-active">
                        Account Active Status
                    </label>
                </div>
                <button type="submit" class="btn btn-primary w-100 py-2.5 rounded-pill">Update Account Settings</button>
            </form>
        `;
        ui.openModal("Modify Account Settings", body);
        
        safeAddSubmitListener('edit-account-form', async (e) => {
            e.preventDefault();
            const payload = {
                username: document.getElementById('edit-acc-username').value,
                email: document.getElementById('edit-acc-email').value,
                password: document.getElementById('edit-acc-password').value || undefined,
                role: document.getElementById('edit-acc-role').value,
                department_id: document.getElementById('edit-acc-dept').value || null,
                is_active: document.getElementById('edit-acc-active').checked
            };
            try {
                await api.put(`/users/${id}`, payload);
                ui.showToast("User account settings modified!");
                ui.closeModal();
                loadAdminUsers();
            } catch (err) {
                ui.showToast(err.message, 'danger');
            }
        });
    } catch (e) {
        ui.showToast(e.message, 'danger');
    }
}

async function deleteUserAccount(id) {
    if (!confirm("Permanently delete this user account? Tickets created by them will be deleted.")) return;
    try {
        const res = await api.delete(`/users/${id}`);
        ui.showToast(res.message);
        loadAdminUsers();
    } catch (e) {
        ui.showToast(e.message, 'danger');
    }
}

// Knowledge Base Articles list
const kbArticles = [
    {
        id: 1,
        title: "How to reset your account password",
        description: "Learn how to change or recover your password if you forgot it.",
        content: `
            <p>If you need to change your password or have forgotten it, you can follow these simple steps:</p>
            <ol class="lh-lg">
                <li>Go to the <strong>Settings</strong> page from your left sidebar.</li>
                <li>Click on the <strong>Change Password</strong> options card.</li>
                <li>Enter your current password, followed by your new password twice for confirmation.</li>
                <li>Click <strong>Update Password</strong> to save the changes.</li>
            </ol>
            <div class="alert alert-info py-2 small mt-3">
                <i class="fa-solid fa-circle-info me-1"></i> If you cannot log in, use the "Forgot Password?" link on the login screen to receive a verification email token.
            </div>
        `
    },
    {
        id: 2,
        title: "Understanding ticket status values",
        description: "A detailed guide on what Open, In Progress, Resolved, and Closed states mean.",
        content: `
            <p>Every support ticket moves through a structured lifecycle represented by status states:</p>
            <ul class="list-group list-group-flush mb-3">
                <li class="list-group-item bg-transparent py-2">
                    <span class="badge bg-primary me-2">Open</span> The ticket is created and waiting to be assigned to a support agent.
                </li>
                <li class="list-group-item bg-transparent py-2">
                    <span class="badge bg-warning text-dark me-2">In Progress</span> An agent has accepted the ticket and is actively researching or working on a resolution.
                </li>
                <li class="list-group-item bg-transparent py-2">
                    <span class="badge bg-success me-2">Resolved</span> The agent has provided a solution. The customer is invited to review it and submit feedback.
                </li>
                <li class="list-group-item bg-transparent py-2">
                    <span class="badge bg-secondary me-2">Closed</span> The ticket is completed. No further updates can be made.
                </li>
            </ul>
        `
    },
    {
        id: 3,
        title: "Uploading attachments size limits",
        description: "Check which file extensions (PDF, DOCX, PNG) and sizes (Max 16MB) are allowed.",
        content: `
            <p>When creating a ticket or writing comments, you can attach helper files or screenshots to assist the support agent:</p>
            <ul class="lh-lg">
                <li><strong>Max File Size:</strong> 16 Megabytes (16MB) per file.</li>
                <li><strong>Allowed Extensions:</strong> Image formats (<code>.jpg</code>, <code>.png</code>, <code>.gif</code>), documents (<code>.pdf</code>, <code>.docx</code>, <code>.xlsx</code>, <code>.txt</code>), and compressed archives (<code>.zip</code>).</li>
            </ul>
            <p class="text-danger small mt-2"><i class="fa-solid fa-triangle-exclamation me-1"></i> Files exceeding 16MB or containing executable extensions (like <code>.exe</code> or <code>.bat</code>) will be blocked automatically by the system for security reasons.</p>
        `
    },
    {
        id: 4,
        title: "Submitting satisfaction feedback",
        description: "Provide ratings (1 to 5 stars) and comments to support agents once tickets are closed.",
        content: `
            <p>Once your ticket is marked as <strong>Resolved</strong>, you can submit your satisfaction feedback:</p>
            <ol class="lh-lg">
                <li>Navigate to the resolved ticket's details page.</li>
                <li>Locate the <strong>Customer Feedback</strong> card.</li>
                <li>Select a star rating from 1 to 5 (with 5 being excellent).</li>
                <li>Provide optional written comments detailing your experience.</li>
                <li>Click <strong>Submit Feedback</strong>. This feedback is used to evaluate agent performance.</li>
            </ol>
        `
    }
];

function openKBArticleModal(id) {
    const article = kbArticles.find(a => a.id === id);
    if (!article) return;
    ui.openModal(
        article.title,
        `
        <div class="p-2 text-dark-theme-override">
            ${article.content}
        </div>
        `,
        `
        <button type="button" class="btn btn-secondary rounded-pill px-4" data-bs-dismiss="modal">Close</button>
        `,
        'lg'
    );
}
window.openKBArticleModal = openKBArticleModal;

// Knowledge Base Renderer
async function renderKB() {
    const root = document.getElementById('app-root');
    const user = api.getUser();
    root.innerHTML = ui.renderShell(user.role, 'kb', ui.renderKBView());
    loadNotificationBadge();

    const container = document.getElementById('kb-articles-container');
    const searchInput = document.getElementById('kb-search-input');

    function displayArticles(filtered) {
        if (!container) return;
        if (filtered.length === 0) {
            container.innerHTML = `
                <div class="col-12 text-center py-4">
                    <p class="text-muted">No articles found matching your search query.</p>
                </div>
            `;
            return;
        }
        container.innerHTML = filtered.map(a => `
            <div class="col-12 col-md-6">
                <div class="card p-3 border border-light rounded-4 bg-light-theme-override hover-shadow-sm cursor-pointer h-100 d-flex flex-column justify-content-between" onclick="openKBArticleModal(${a.id})">
                    <div>
                        <h6 class="fw-bold text-primary mb-2 font-heading"><i class="fa-solid fa-file-lines me-2"></i>${a.title}</h6>
                        <p class="text-muted small mb-0">${a.description}</p>
                    </div>
                    <div class="text-accent small mt-3 fw-semibold">
                        Read Article <i class="fa-solid fa-arrow-right ms-1"></i>
                    </div>
                </div>
            </div>
        `).join('');
    }

    displayArticles(kbArticles);

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();
            const filtered = kbArticles.filter(a => 
                a.title.toLowerCase().includes(query) || 
                a.description.toLowerCase().includes(query)
            );
            displayArticles(filtered);
        });
    }
}

// -------------------------------------------------------------
// ACCOUNT SETTINGS MODALS
// -------------------------------------------------------------

async function openProfileSettingsModal() {
    try {
        const profile = await api.get('/profile');
        const user = api.getUser();
        const isAdmin = user.role === 'admin';
        
        const body = `
            <form id="profile-settings-form">
                <div class="mb-3">
                    <label class="form-label text-muted small fw-bold">Username</label>
                    <input type="text" class="form-control" id="profile-username" value="${profile.username}" ${isAdmin ? 'required' : 'readonly disabled'}>
                    ${!isAdmin ? '<div class="form-text small text-muted">Only administrators can modify usernames.</div>' : ''}
                </div>
                <div class="mb-3">
                    <label class="form-label text-muted small fw-bold">Email Address</label>
                    <input type="email" class="form-control" id="profile-email" value="${profile.email}" required>
                </div>
                <button type="submit" class="btn btn-primary w-100 py-2.5 rounded-pill mt-2">Save Profile</button>
            </form>
        `;
        ui.openModal("Profile Settings", body);
        
        document.getElementById('profile-settings-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const payload = {
                email: document.getElementById('profile-email').value
            };
            if (isAdmin) {
                payload.username = document.getElementById('profile-username').value;
            }
            try {
                const res = await api.put(`/users/${profile.id}`, payload);
                // Update current user details in local storage
                const storedUser = api.getUser();
                storedUser.email = res.user.email;
                if (isAdmin) storedUser.username = res.user.username;
                localStorage.setItem('user', JSON.stringify(storedUser));
                localStorage.setItem('user_name', res.user.username);
                
                ui.showToast("Profile settings saved successfully!");
                ui.closeModal();
                renderSettings('account');
            } catch (err) {
                ui.showToast(err.message, 'danger');
            }
        });
    } catch (e) {
        ui.showToast(e.message, 'danger');
    }
}

async function openChangePasswordModal() {
    try {
        const profile = await api.get('/profile');
        const body = `
            <form id="password-settings-form">
                <div class="mb-3">
                    <label class="form-label text-muted small fw-bold">New Password</label>
                    <input type="password" class="form-control" id="password-new" required placeholder="Minimum 6 characters">
                </div>
                <div class="mb-3">
                    <label class="form-label text-muted small fw-bold">Confirm New Password</label>
                    <input type="password" class="form-control" id="password-confirm" required placeholder="Retype password">
                </div>
                <button type="submit" class="btn btn-primary w-100 py-2.5 rounded-pill mt-2">Change Password</button>
            </form>
        `;
        ui.openModal("Change Password", body);
        
        document.getElementById('password-settings-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const pNew = document.getElementById('password-new').value;
            const pConf = document.getElementById('password-confirm').value;
            
            if (pNew !== pConf) {
                ui.showToast("Passwords do not match.", "danger");
                return;
            }
            
            try {
                await api.put(`/users/${profile.id}`, { password: pNew });
                ui.showToast("Password updated successfully!");
                ui.closeModal();
            } catch (err) {
                ui.showToast(err.message, 'danger');
            }
        });
    } catch (e) {
        ui.showToast(e.message, 'danger');
    }
}

function openNotificationPreferencesModal() {
    const notifyUpdates = localStorage.getItem('pref-notify-updates') !== 'false';
    const notifyComments = localStorage.getItem('pref-notify-comments') !== 'false';
    
    const body = `
        <form id="notif-pref-form">
            <div class="form-check form-switch mb-3">
                <input class="form-check-input" type="checkbox" id="pref-notify-updates" ${notifyUpdates ? 'checked' : ''}>
                <label class="form-check-label fw-semibold text-dark-theme-override" for="pref-notify-updates">Ticket Status Updates</label>
                <div class="form-text small">Receive email notification when your ticket status transitions.</div>
            </div>
            <div class="form-check form-switch mb-4">
                <input class="form-check-input" type="checkbox" id="pref-notify-comments" ${notifyComments ? 'checked' : ''}>
                <label class="form-check-label fw-semibold text-dark-theme-override" for="pref-notify-comments">New Comments & Replies</label>
                <div class="form-text small">Receive email notification when someone replies to a ticket conversation.</div>
            </div>
            <button type="submit" class="btn btn-primary w-100 py-2.5 rounded-pill">Save Preferences</button>
        </form>
    `;
    ui.openModal("Notification Preferences", body);
    
    document.getElementById('notif-pref-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const pUpdates = document.getElementById('pref-notify-updates').checked;
        const pComments = document.getElementById('pref-notify-comments').checked;
        
        localStorage.setItem('pref-notify-updates', pUpdates);
        localStorage.setItem('pref-notify-comments', pComments);
        
        ui.showToast("Notification preferences updated!");
        ui.closeModal();
    });
}

function openLanguageRegionModal() {
    const lang = localStorage.getItem('pref-lang') || 'en';
    const tz = localStorage.getItem('pref-tz') || 'UTC';
    
    const body = `
        <form id="lang-region-form">
            <div class="mb-3">
                <label class="form-label text-muted small fw-bold">Preferred Language</label>
                <select class="form-select" id="pref-lang">
                    <option value="en" ${lang === 'en' ? 'selected' : ''}>English (US)</option>
                    <option value="es" ${lang === 'es' ? 'selected' : ''}>Español (Spanish)</option>
                    <option value="fr" ${lang === 'fr' ? 'selected' : ''}>Français (French)</option>
                    <option value="de" ${lang === 'de' ? 'selected' : ''}>Deutsch (German)</option>
                </select>
            </div>
            <div class="mb-4">
                <label class="form-label text-muted small fw-bold">Timezone</label>
                <select class="form-select" id="pref-tz">
                    <option value="UTC" ${tz === 'UTC' ? 'selected' : ''}>Coordinated Universal Time (UTC)</option>
                    <option value="EST" ${tz === 'EST' ? 'selected' : ''}>Eastern Standard Time (EST)</option>
                    <option value="CST" ${tz === 'CST' ? 'selected' : ''}>Central Standard Time (CST)</option>
                    <option value="PST" ${tz === 'PST' ? 'selected' : ''}>Pacific Standard Time (PST)</option>
                    <option value="IST" ${tz === 'IST' ? 'selected' : ''}>Indian Standard Time (IST)</option>
                </select>
            </div>
            <button type="submit" class="btn btn-primary w-100 py-2.5 rounded-pill">Save Language & Region</button>
        </form>
    `;
    ui.openModal("Language & Region Settings", body);
    
    document.getElementById('lang-region-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const pLang = document.getElementById('pref-lang').value;
        const pTz = document.getElementById('pref-tz').value;
        
        localStorage.setItem('pref-lang', pLang);
        localStorage.setItem('pref-tz', pTz);
        
        ui.showToast("Language and regional preferences updated!");
        ui.closeModal();
        setTimeout(() => {
            window.location.reload();
        }, 800);
    });
}

function openPrivacySettingsModal() {
    const visibility = localStorage.getItem('pref-privacy-visibility') !== 'false';
    const tracking = localStorage.getItem('pref-privacy-tracking') !== 'false';
    
    const body = `
        <form id="privacy-settings-form">
            <div class="form-check form-switch mb-3">
                <input class="form-check-input" type="checkbox" id="pref-privacy-visibility" ${visibility ? 'checked' : ''}>
                <label class="form-check-label fw-semibold text-dark-theme-override" for="pref-privacy-visibility">Public Profile Visibility</label>
                <div class="form-text small">Allow support agents to see your company details and ticket archives.</div>
            </div>
            <div class="form-check form-switch mb-4">
                <input class="form-check-input" type="checkbox" id="pref-privacy-tracking" ${tracking ? 'checked' : ''}>
                <label class="form-check-label fw-semibold text-dark-theme-override" for="pref-privacy-tracking">Analytical Tracking</label>
                <div class="form-text small">Allow system performance metrics to be collected anonymously.</div>
            </div>
            <button type="submit" class="btn btn-primary w-100 py-2.5 rounded-pill">Save Privacy Settings</button>
        </form>
    `;
    ui.openModal("Privacy Settings", body);
    
    document.getElementById('privacy-settings-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const pVis = document.getElementById('pref-privacy-visibility').checked;
        const pTrack = document.getElementById('pref-privacy-tracking').checked;
        
        localStorage.setItem('pref-privacy-visibility', pVis);
        localStorage.setItem('pref-privacy-tracking', pTrack);
        
        ui.showToast("Privacy settings saved successfully!");
        ui.closeModal();
    });
}

async function open2FASettingsModal() {
    try {
        const profile = await api.get('/profile');
        const is2FAEnabled = profile.two_factor_enabled;
        
        let body = '';
        if (is2FAEnabled) {
            body = `
                <div class="text-center mb-4">
                    <div class="d-inline-flex align-items-center justify-content-center text-success bg-light-accent rounded-circle mb-3" style="width: 64px; height: 64px; font-size: 2rem;">
                        <i class="fa-solid fa-shield-check text-success"></i>
                    </div>
                    <h5 class="fw-bold text-dark-theme-override">Two-Factor Authentication is Enabled</h5>
                    <p class="text-muted small">Your account is secured with a secondary verification code.</p>
                </div>
                <form id="disable-2fa-form">
                    <div class="mb-3">
                        <label class="form-label text-muted small fw-bold">Verification Code</label>
                        <input type="text" class="form-control text-center text-dark-theme-override" id="disable-2fa-code" placeholder="000000" maxlength="6" required style="font-size: 1.25rem; letter-spacing: 0.2rem; background-color: var(--bg-primary); border: 1px solid var(--border-color) !important;">
                        <div class="form-text small text-muted mt-1">Enter the 6-digit code from your authenticator app to disable 2FA.</div>
                    </div>
                    <button type="submit" class="btn btn-danger w-100 py-2.5 rounded-pill mt-2">Disable 2FA</button>
                </form>
            `;
            ui.openModal("Two-Factor Authentication (2FA)", body);
            
            document.getElementById('disable-2fa-form').addEventListener('submit', async (e) => {
                e.preventDefault();
                const code = document.getElementById('disable-2fa-code').value.trim();
                try {
                    await api.post('/2fa/disable', { code });
                    ui.showToast("Two-Factor Authentication disabled successfully.");
                    ui.closeModal();
                    renderSettings('account');
                } catch (err) {
                    ui.showToast(err.message || "Failed to disable 2FA.", "danger");
                }
            });
        } else {
            body = `
                <div class="text-center mb-4" id="setup-2fa-initial">
                    <div class="d-inline-flex align-items-center justify-content-center text-secondary bg-light-accent rounded-circle mb-3" style="width: 64px; height: 64px; font-size: 2rem;">
                        <i class="fa-solid fa-key text-muted"></i>
                    </div>
                    <h5 class="fw-bold text-dark-theme-override">Two-Factor Authentication is Disabled</h5>
                    <p class="text-muted small">Add an extra layer of security. Verify your identity with a unique 6-digit code from your authenticator app.</p>
                    <button class="btn btn-primary py-2.5 px-4 rounded-pill mt-2" onclick="start2FAConfig()">Enable 2FA</button>
                </div>
                <div id="setup-2fa-step2" style="display: none;">
                    <div class="text-center mb-4">
                        <p class="text-muted small mb-3">Scan the QR code below using your authenticator app (e.g. Google Authenticator, Microsoft Authenticator):</p>
                        <div class="d-inline-block p-3 bg-white rounded-3 shadow-sm mb-3">
                            <img id="setup-2fa-qr" src="" alt="2FA QR Code" style="width: 180px; height: 180px;">
                        </div>
                        <div class="mb-3">
                            <label class="form-label text-muted small fw-bold d-block">Key Secret (Manual Input)</label>
                            <code class="d-block p-2 bg-light text-dark font-monospace rounded-3 border select-all" id="setup-2fa-secret" style="font-size: 0.95rem; letter-spacing: 0.05rem;"></code>
                        </div>
                    </div>
                    <form id="verify-2fa-form">
                        <div class="mb-3">
                            <label class="form-label text-muted small fw-bold">Verification Code</label>
                            <input type="text" class="form-control text-center text-dark-theme-override" id="verify-2fa-code" placeholder="000000" maxlength="6" required style="font-size: 1.25rem; letter-spacing: 0.2rem; background-color: var(--bg-primary); border: 1px solid var(--border-color) !important;">
                            <div class="form-text small text-muted mt-1">Enter the 6-digit code shown in your authenticator app to complete activation.</div>
                        </div>
                        <button type="submit" class="btn btn-primary w-100 py-2.5 rounded-pill mt-2">Verify & Enable</button>
                    </form>
                </div>
            `;
            ui.openModal("Two-Factor Authentication (2FA)", body);
            
            window.start2FAConfig = async function() {
                try {
                    const data = await api.post('/2fa/setup');
                    document.getElementById('setup-2fa-qr').src = data.qr_url;
                    document.getElementById('setup-2fa-secret').innerText = data.secret;
                    document.getElementById('setup-2fa-initial').style.display = 'none';
                    document.getElementById('setup-2fa-step2').style.display = 'block';
                } catch (err) {
                    ui.showToast(err.message || "Failed to setup 2FA config.", "danger");
                }
            };
            
            document.getElementById('verify-2fa-form').addEventListener('submit', async (e) => {
                e.preventDefault();
                const code = document.getElementById('verify-2fa-code').value.trim();
                try {
                    await api.post('/2fa/verify', { code });
                    ui.showToast("Two-Factor Authentication enabled successfully!");
                    ui.closeModal();
                    renderSettings('account');
                } catch (err) {
                    ui.showToast(err.message || "Invalid verification code. Please try again.", "danger");
                }
            });
        }
    } catch (e) {
        ui.showToast(e.message || "Failed to load profile.", "danger");
    }
}

function handleGlobalSearch(event, query) {
    const path = router.getPath();
    const cleanQuery = query.toLowerCase().trim();
    
    // Prevent default form submission or page reload on Enter
    if (event && event.key === 'Enter') {
        event.preventDefault();
        event.stopPropagation();
    }
    
    if (path.startsWith('/tickets')) {
        // If on tickets list, filter the DataTable instantly
        if (typeof ticketsTableInstance !== 'undefined' && ticketsTableInstance) {
            ticketsTableInstance.search(cleanQuery).draw();
        }
        
        // Exact ticket number redirect on pressing Enter
        if (event && event.key === 'Enter' && cleanQuery) {
            const searchTerm = query.trim().toLowerCase();
            const rows = document.querySelectorAll('#tickets-datatable tbody tr');
            let matchedId = null;
            rows.forEach(row => {
                const strong = row.querySelector('strong'); // customer list reference
                const text = (strong ? strong.innerText : '').trim().toLowerCase();
                if (text === searchTerm) {
                    const btn = row.querySelector('button');
                    if (btn) {
                        const onclickAttr = btn.getAttribute('onclick') || '';
                        const m = onclickAttr.match(/\/tickets\/(\d+)/);
                        if (m) matchedId = m[1];
                    }
                }
            });
            if (matchedId) {
                router.navigate(`/tickets/${matchedId}`);
            }
        }
    } else if (path.startsWith('/dashboard')) {
        // If on dashboard, filter the recent tickets table rows instantly
        const tables = document.querySelectorAll('.table.custom-table tbody, #recent-tickets-table tbody');
        tables.forEach(tbody => {
            const rows = tbody.querySelectorAll('tr');
            rows.forEach(row => {
                if (row.innerText.includes('No recent') || row.innerText.includes('No tickets')) {
                    row.style.display = cleanQuery ? 'none' : '';
                    return;
                }
                const text = row.innerText.toLowerCase();
                if (text.includes(cleanQuery)) {
                    row.style.display = '';
                } else {
                    row.style.display = 'none';
                }
            });
        });
    } else if (path.startsWith('/users') || path.startsWith('/agents')) {
        // If on users/agents management list, filter the users DataTable instantly
        if (typeof usersTableInstance !== 'undefined' && usersTableInstance) {
            usersTableInstance.search(cleanQuery).draw();
        }
    } else if (path.startsWith('/departments')) {
        // Filter departments list instantly
        const tbody = document.getElementById('depts-tbody');
        if (tbody) {
            const rows = tbody.querySelectorAll('tr');
            rows.forEach(row => {
                const text = row.innerText.toLowerCase();
                row.style.display = text.includes(cleanQuery) ? '' : 'none';
            });
        }
    } else if (path.startsWith('/categories')) {
        // Filter categories list instantly
        const tbody = document.getElementById('cats-tbody');
        if (tbody) {
            const rows = tbody.querySelectorAll('tr');
            rows.forEach(row => {
                const text = row.innerText.toLowerCase();
                row.style.display = text.includes(cleanQuery) ? '' : 'none';
            });
        }
    } else if (path.startsWith('/priorities')) {
        // Filter priorities list instantly
        const tbody = document.getElementById('prios-tbody');
        if (tbody) {
            const rows = tbody.querySelectorAll('tr');
            rows.forEach(row => {
                const text = row.innerText.toLowerCase();
                row.style.display = text.includes(cleanQuery) ? '' : 'none';
            });
        }
    } else if (path.startsWith('/kb')) {
        // Filter Knowledge Base articles list instantly
        const kbInput = document.getElementById('kb-search-input');
        if (kbInput) {
            kbInput.value = query;
            kbInput.dispatchEvent(new Event('input'));
        }
    } else if (path.startsWith('/settings')) {
        // Filter the settings options cards list instantly
        const cards = document.querySelectorAll('#v-pills-account .card.cursor-pointer');
        cards.forEach(card => {
            const text = card.innerText.toLowerCase();
            card.style.display = text.includes(cleanQuery) ? '' : 'none';
        });
    } else {
        // Do nothing on other pages to prevent unexpected navigation/redirects
    }
}

// Expose functions globally for click triggers
window.openProfileSettingsModal = openProfileSettingsModal;
window.openChangePasswordModal = openChangePasswordModal;
window.openNotificationPreferencesModal = openNotificationPreferencesModal;
window.openLanguageRegionModal = openLanguageRegionModal;
window.openPrivacySettingsModal = openPrivacySettingsModal;
window.open2FASettingsModal = open2FASettingsModal;
window.handleGlobalSearch = handleGlobalSearch;
