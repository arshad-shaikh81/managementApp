// ---------- Populate logged-in resident's info ----------
(function populateAdminInfo(){
    const name = sessionStorage.getItem('name') || 'Admin';
    const email = sessionStorage.getItem('email') || '';

    // Strip emojis/symbols first so a name like "Salmon bhai 💪" gives "SB",
    // not a broken emoji character.
    function computeInitials(rawName) {
        const cleaned = (rawName || '').replace(/[^\p{L}\s]/gu, '').trim();
        if (!cleaned) return '?';
        return cleaned
            .split(/\s+/)
            .map(part => part[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();
    }

    const initials = computeInitials(name);

    const avatarEl = document.querySelector('#userBtn .avatar');
    const unameEl = document.querySelector('#userBtn .uname');
    const uroleEl = document.getElementById('topbarUserRole');
    const dropdownEmailEl = document.querySelector('.dropdown-email');

    if (avatarEl) {
        avatarEl.textContent = initials || 'A';
        avatarEl.style.padding = '';
    }
    if (unameEl) unameEl.textContent = name;
    if (dropdownEmailEl && email) dropdownEmailEl.textContent = email;

    window.__loggedInFirstName = name.trim().split(/\s+/)[0] || name;

    // Exposed so the inline onerror handler below can fall back to initials
    // if a saved photo URL fails to load, instead of showing a broken-image icon.
    window.showAvatarInitialsFallback = function (imgEl) {
        const container = imgEl.parentElement;
        if (!container) return;
        container.innerHTML = computeInitials(sessionStorage.getItem('name') || name);
        container.style.padding = '';
    };

    const token = sessionStorage.getItem('token');
    if (avatarEl && token) {
        fetch('https://managementapp-38ex.onrender.com/api/auth/me', {
            method: 'GET',
            headers: { 'Authorization': 'Bearer ' + token }
        })
            .then(res => res.ok ? res.json() : null)
            .then(data => {
                if (data && data.avatar) {
                    avatarEl.innerHTML = `<img src="${data.avatar}" alt="Profile Photo" onerror="window.showAvatarInitialsFallback(this)">`;
                    avatarEl.style.padding = '0';
                } else if (data && data.name) {
                    avatarEl.textContent = computeInitials(data.name);
                    avatarEl.style.padding = '';
                }
                if (data && data.role && uroleEl) {
                    uroleEl.textContent = data.role === 'Admin' ? 'Society Admin' : (data.role === 'Sub-Admin' ? 'Sub-Admin' : 'Society Resident');
                }
            })
            .catch(() => {});
    }
})();

// ---------- Mobile sidebar (hamburger) ----------
const sidebar = document.getElementById('sidebar');
const hamburgerBtn = document.getElementById('hamburgerBtn');
const sidebarOverlay = document.getElementById('sidebarOverlay');

function openSidebar(){
    sidebar.classList.add('open');
    sidebarOverlay.classList.add('show');
}
function closeSidebar(){
    sidebar.classList.remove('open');
    sidebarOverlay.classList.remove('show');
}

hamburgerBtn.addEventListener('click', function(e){
    e.stopPropagation();
    if (sidebar.classList.contains('open')) closeSidebar();
    else openSidebar();
});

sidebarOverlay.addEventListener('click', closeSidebar);

// ---------- Sidebar nav active state ----------
document.getElementById('nav').addEventListener('click', function(e){
    const link = e.target.closest('a');
    if(!link) return;

    const href = link.getAttribute('href');

    if (href && href !== '#') {
        e.preventDefault();
        document.body.classList.add('page-fade-out');
        closeSidebar();
        setTimeout(() => {
            window.location.href = href;
        }, 300);
        return;
    }

    e.preventDefault();
    document.querySelectorAll('.nav a').forEach(a => a.classList.remove('active'));
    link.classList.add('active');
    closeSidebar();
});
document.getElementById('logoutBtn').addEventListener('click', function(){
    window.location.href = "../../RagistrationPages/Login_page/loginPage.html";
});

// ---------- Bell & User dropdowns ----------
const bellBtn = document.getElementById('bellBtn');
const notifDropdown = document.getElementById('notifDropdown');
const userBtn = document.getElementById('userBtn');
const userDropdown = document.getElementById('userDropdown');

function closeDropdowns(except){
    if (except !== notifDropdown) notifDropdown.classList.remove('show');
    if (except !== userDropdown) userDropdown.classList.remove('show');
}

bellBtn.addEventListener('click', function(e){
    e.stopPropagation();
    const willShow = !notifDropdown.classList.contains('show');
    closeDropdowns();
    if (willShow) notifDropdown.classList.add('show');
});

userBtn.addEventListener('click', function(e){
    e.stopPropagation();
    const willShow = !userDropdown.classList.contains('show');
    closeDropdowns();
    if (willShow) userDropdown.classList.add('show');
});

document.getElementById('dropdownLogout').addEventListener('click', function(e){
    e.preventDefault();
    window.location.href = "../../RagistrationPages/Login_page/loginPage.html";
});

document.addEventListener('click', function(){
    closeDropdowns();
});

// ================= MEMBERS SECTION =================
const API_BASE = 'https://managementapp-38ex.onrender.com';
let membersData = [];

function authHeaders() {
    const token = sessionStorage.getItem('token');
    return token ? { 'Authorization': 'Bearer ' + token } : {};
}

async function fetchMembersFromAPI() {
    const token = sessionStorage.getItem('token');
    if (!token) {
        showResidentToast('Session expired. Please login again.');
        return;
    }
    try {
        const res = await fetch(`${API_BASE}/api/members`, {
            method: 'GET',
            headers: authHeaders()
        });
        if (!res.ok) {
            const msg = await res.text().catch(() => '');
            showResidentToast(msg || 'Failed to load members.');
            return;
        }
        membersData = await res.json();
    } catch (err) {
        showResidentToast('Could not reach the server. Please try again.');
    }
}

// Chhota toast helper — is page pe pehle se koi nahi tha
function showResidentToast(message) {
    let el = document.getElementById('residentToast');
    if (!el) {
        el = document.createElement('div');
        el.id = 'residentToast';
        el.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#1f2937;color:#fff;padding:10px 18px;border-radius:8px;font-size:14px;z-index:9999;box-shadow:0 4px 12px rgba(0,0,0,0.2);';
        document.body.appendChild(el);
    }
    el.textContent = message;
    el.style.opacity = '1';
    clearTimeout(el._timer);
    el._timer = setTimeout(() => { el.style.opacity = '0'; }, 3000);
}

async function loadMembers() {
    document.getElementById('membersTableBody').innerHTML =
        `<tr><td colspan="6" style="text-align:center;padding:32px;color:var(--text-soft);">Loading members...</td></tr>`;
    await fetchMembersFromAPI();
    renderMembersTable();
}

// ================= HELPER FUNCTIONS =================
function getInitials(name){
    const cleaned = (name || '').replace(/[^\p{L}\s]/gu, '').trim();
    if (!cleaned) return '?';
    return cleaned
        .split(/\s+/)
        .map(p => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
}

// ================= TABLE RENDER LOGIC =================
let currentSearch = "";

function getRoleClass(role){
    if (role === 'Admin') return 'role-owner';
    if (role === 'Sub-Admin') return 'role-admin';
    return 'role-resident';
}

// Sort priority: Admin (founder) first, then Sub-Admin, then Residents —
// so committee members are always pinned above regular residents.
function getRoleSortRank(role) {
    if (role === 'Admin') return 0;
    if (role === 'Sub-Admin') return 1;
    return 2;
}

// Ye row khud logged-in resident ki apni hai kya (email match se)
function isOwnRow(m){
    const myEmail = (sessionStorage.getItem('email') || '').toLowerCase();
    return !!myEmail && (m.email || '').toLowerCase() === myEmail;
}

function getFilteredMembers(){
    const term = currentSearch.trim().toLowerCase();
    const filtered = !term ? membersData : membersData.filter(m =>
        m.name.toLowerCase().includes(term) ||
        m.email.toLowerCase().includes(term) ||
        m.phone.toLowerCase().includes(term) ||
        m.flat.toLowerCase().includes(term) ||
        (m.role && m.role.toLowerCase().includes(term))
    );
    // Admin aur Sub-Admin ki rows hamesha sabse upar pinned, Residents ke baad
    return [...filtered].sort((a, b) => getRoleSortRank(a.role) - getRoleSortRank(b.role));
}

function renderMemberAvatar(m){
    if (m.avatar) {
        return `<div class="member-avatar" style="padding:0"><img src="${m.avatar}" alt="${m.name}" onerror="this.parentElement.textContent='${getInitials(m.name)}';this.parentElement.style.padding='';"></div>`;
    }
    return `<div class="member-avatar">${getInitials(m.name)}</div>`;
}

function renderMemberRow(m){
    const roleClass = getRoleClass(m.role);

    return `
        <tr>
            <td>
                <div class="member-cell">
                    ${renderMemberAvatar(m)}
                    <div>
                        <div class="member-name">${m.name}</div>
                        <div class="member-role-tag ${roleClass}">${m.role || 'Resident'}</div>
                    </div>
                </div>
            </td>
            <td>
                <div class="contact-cell">
                    <div class="contact-phone">${m.phone}</div>
                    <div class="contact-email">${m.email}</div>
                </div>
            </td>
            <td><span class="flat-badge">${m.flat}</span></td>
            <td class="joined-cell">${m.joined}</td>
            <td class="actions-cell">
                ${isOwnRow(m) ? '<span class="actions-you">You</span>' : `
                <button class="action-icon-btn view-btn" title="View" data-id="${m.id}">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                    </svg>
                </button>
                `}
            </td>
        </tr>
    `;
}

function renderMembersTable(){
    const tbody = document.getElementById('membersTableBody');
    const filtered = getFilteredMembers();

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:32px;color:var(--text-soft);">No members found.</td></tr>`;
    } else {
        tbody.innerHTML = filtered.map(renderMemberRow).join('');
    }

    document.getElementById('membersSubtitle').textContent =
        `${membersData.length} residents across all wings`;

    document.getElementById('membersCountInfo').textContent = `${filtered.length} members`;
}

// Search input
document.getElementById('memberSearchInput').addEventListener('input', function(e){
    currentSearch = e.target.value;
    renderMembersTable();
});

// ---------- View Member modal ----------
const viewMemberOverlay = document.getElementById('viewMemberOverlay');

function openViewMemberModal(member){
    const viewAvatarEl = document.getElementById('viewModalAvatar');
    if (member.avatar) {
        viewAvatarEl.innerHTML = `<img src="${member.avatar}" alt="${member.name}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;" onerror="this.parentElement.textContent='${getInitials(member.name)}';">`;
        viewAvatarEl.style.padding = '0';
    } else {
        viewAvatarEl.textContent = getInitials(member.name);
        viewAvatarEl.style.padding = '';
    }
    document.getElementById('viewModalName').textContent = member.name;

    const roleEl = document.getElementById('viewModalRole');
    roleEl.textContent = member.role || 'Resident';
    roleEl.className = 'member-role-tag ' + getRoleClass(member.role);

    document.getElementById('viewModalSub').textContent =
        `Flat ${member.flat} · Member since ${member.joined}`;
    document.getElementById('viewModalEmail').textContent = member.email;
    document.getElementById('viewModalPhone').textContent = member.phone;
    document.getElementById('viewModalEmergency').textContent = member.emergency || 'N/A';

    viewMemberOverlay.classList.add('show');
}

function closeViewMemberModal(){
    viewMemberOverlay.classList.remove('show');
}

// Event Delegation for Table Buttons (View only)
document.getElementById('membersTableBody').addEventListener('click', function(e){
    const viewBtn = e.target.closest('.view-btn');
    if (viewBtn) {
        const id = viewBtn.getAttribute('data-id');
        const member = membersData.find(m => String(m.id) === id);
        if (member) openViewMemberModal(member);
    }
});

document.getElementById('viewMemberCloseBtn').addEventListener('click', closeViewMemberModal);
viewMemberOverlay.addEventListener('click', function(e){
    if (e.target === viewMemberOverlay) closeViewMemberModal();
});

document.addEventListener('keydown', function(e){
    if (e.key === 'Escape'){
        closeViewMemberModal();
    }
});

// Initial load
loadMembers();