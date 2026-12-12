// =====================================================================
// CONFIG — please confirm/adjust these two lines, I could not see the
// files that define them (InviteLinkResponse.java and your signup page):
// =====================================================================
// 1) Where should the invite link point? Change this to the actual path
//    of the page that reads ?token=... and calls
//    /api/auth/register-via-invite (or whatever your RegisterViaInviteRequest
//    endpoint is).
//    FIXED: was '/ResidentPage/Signin_page/signinPage.html' — but per your
//    project tree, Signin_page actually lives under RagistrationPages, not
//    ResidentPage. Updated below.
const INVITE_SIGNUP_PATH = '/RagistrationPages/Signin_page/signinPage.html';

// 2) Field name of the token in InviteLinkResponse's JSON. Your controller
//    returns `new InviteLinkResponse(invite.getToken(), ...)` — if that
//    DTO has no @JsonProperty override, the JSON key will just be "token".
//    Change this if your actual DTO serializes it under a different name.
const INVITE_TOKEN_JSON_KEY = 'token';
// =====================================================================

const API_BASE = 'https://managementapp-38ex.onrender.com';

// ---------- Warm up the backend as early as possible ----------
// Render free tier sleeps the server after ~15 min idle; the first request
// after that can take 20-50s. Firing a harmless GET the instant the page
// loads means that cold-start delay happens while the admin is looking at
// the table, not when they click "Generate Link" later.
(function warmUpBackend(){
    const token = sessionStorage.getItem('token');
    if (!token) return;
    fetch(`${API_BASE}/api/members`, {
        method: 'GET',
        headers: { 'Authorization': 'Bearer ' + token }
    }).catch(() => {});
})();

// ---------- Populate logged-in admin's info ----------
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
        fetch(`${API_BASE}/api/auth/me`, {
            method: 'GET',
            headers: { 'Authorization': 'Bearer ' + token }
        })
            .then(res => res.ok ? res.json() : null)
            .then(data => {
                if (data && data.name) {
                    avatarEl.dataset.name = data.name;
                }
                if (data && data.avatar) {
                    // Photo ab CSS (.avatar img) ki wajah se hamesha round dikhegi
                    avatarEl.innerHTML = `<img src="${data.avatar}" alt="Profile Photo" onerror="window.showAvatarInitialsFallback(this)">`;
                    avatarEl.style.padding = '0';
                } else if (data && data.name) {
                    avatarEl.textContent = computeInitials(data.name);
                    avatarEl.style.padding = '';
                }
                if (data && data.role && uroleEl) {
                    uroleEl.textContent = data.role === 'Admin' ? 'Society Admin' : data.role;
                }
                // Purani class compatible rakhi hai (ab har role ke liye round hai)
                if (data && data.role === 'Sub-Admin') {
                    avatarEl.classList.add('avatar-subadmin');
                } else {
                    avatarEl.classList.remove('avatar-subadmin');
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
// Real data ab yahan se aati hai: GET /api/members (backed by MemberController +
// UserRepository, scoped to the logged-in admin's society via JWT).
let membersData = [];
let currentUserRole = null; // 'Admin' | 'Sub-Admin' | 'Resident' — of the logged-in user

// FIX: jab tak data load nahi hota tab tak true rahega, taaki spinner dikhe
let isLoading = true;

function authHeaders() {
    const token = sessionStorage.getItem('token');
    return token ? { 'Authorization': 'Bearer ' + token } : {};
}

async function fetchMembersFromAPI() {
    const token = sessionStorage.getItem('token');
    if (!token) {
        showToast('Session expired. Please login again.');
        return;
    }
    try {
        const res = await fetch(`${API_BASE}/api/members`, {
            method: 'GET',
            headers: authHeaders()
        });
        if (!res.ok) {
            const msg = await res.text().catch(() => '');
            showToast(msg || 'Failed to load members.');
            return;
        }
        membersData = await res.json();

        // Apna row dhoondh ke apna display role yaad rakho — isse decide hoga
        // ke is user ko kis-kis row pe edit/delete dikhana hai.
        const myEmail = (sessionStorage.getItem('email') || '').toLowerCase();
        const me = membersData.find(m => (m.email || '').toLowerCase() === myEmail);
        currentUserRole = me ? me.role : null;
    } catch (err) {
        showToast('Could not reach the server. Please try again.');
    }
}

// Members list ko real data se load karke table render karta hai
async function loadMembers() {
    isLoading = true;
    renderMembersTable();          // pehle loading state dikhao
    try {
        await fetchMembersFromAPI();
    } finally {
        isLoading = false;         // success ho ya fail, loading band
        renderMembersTable();
    }
}

// ================= HELPER FUNCTIONS (TOAST & ADMIN LIMIT) =================
// type: 'error' (default, red) or 'success' (green) — so a "Link copied"
// confirmation doesn't look like a failure message.
function showToast(message, type = 'error') {
    const toast = document.getElementById('toastNotification');
    if (!toast) return;

    toast.textContent = message;
    toast.classList.remove('show', 'toast-success', 'toast-error');
    void toast.offsetWidth;

    toast.classList.add(type === 'success' ? 'toast-success' : 'toast-error');
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3500);
}

function getAdminCount(excludeId = null) {
    return membersData.filter(m => m.role === 'Sub-Admin' && m.id !== excludeId).length;
}

// ================= TABLE RENDER LOGIC =================
let currentSearch = "";
let deletingMemberId = null;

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

// Sort priority: Admin (founder) first, then Sub-Admin, then Residents —
// so committee members are always pinned above regular residents.
function getRoleSortRank(role) {
    if (role === 'Admin') return 0;
    if (role === 'Sub-Admin') return 1;
    return 2;
}

function getFilteredMembers(){
    // Founder khud apni row members list mein nahi dekhta (khud ko edit/delete
    // nahi kar sakta), lekin sub-admin aur resident ko founder ki row dikhti
    // hai — bas woh hamesha list ke sabse upar pinned rehti hai.
    const visible = membersData.filter(m => !(m.role === 'Admin' && isOwnRow(m)));

    const term = currentSearch.trim().toLowerCase();
    const filtered = !term ? visible : visible.filter(m =>
        m.name.toLowerCase().includes(term) ||
        m.email.toLowerCase().includes(term) ||
        m.phone.toLowerCase().includes(term) ||
        m.flat.toLowerCase().includes(term) ||
        (m.role && m.role.toLowerCase().includes(term))
    );

    // Admin aur Sub-Admin ki rows hamesha sabse upar pinned, Residents ke baad
    return [...filtered].sort((a, b) => getRoleSortRank(a.role) - getRoleSortRank(b.role));
}

// Admin (society founder) -> gold, Sub-Admin (promoted) -> green, Resident -> blue
function getRoleClass(role){
    if (role === 'Admin') return 'role-owner';
    if (role === 'Sub-Admin') return 'role-admin';
    return 'role-resident';
}

// Kisko is member ki row edit/delete karne ki permission hai (logged-in user
// ke hisaab se): founder Admin ki row kabhi editable nahi (khud bhi nahi).
// Sub-Admin apni ya kisi doosre Sub-Admin ki row edit/delete nahi kar sakta —
// sirf founder Admin sub-admins ko manage kar sakta hai.
function canManageRow(m){
    if (m.role === 'Admin') return false;
    if (m.role === 'Sub-Admin' && currentUserRole === 'Sub-Admin') return false;
    return true;
}

// Ye row khud logged-in user ki apni hai kya (email match se)
function isOwnRow(m){
    const myEmail = (sessionStorage.getItem('email') || '').toLowerCase();
    return !!myEmail && (m.email || '').toLowerCase() === myEmail;
}

function renderMemberAvatar(m){
    // Sub-Admin ki avatar image kabhi kabhi square dikh rahi thi, isliye
    // sirf Sub-Admin rows ke liye ek extra class daal rahe hain jo
    // border-radius ko forcefully circle rakhti hai (Admin/Resident untouched).
    const subAdminClass = (m.role === 'Sub-Admin') ? ' member-avatar-subadmin' : '';
    if (m.avatar) {
        return `<div class="member-avatar${subAdminClass}" style="padding:0"><img src="${m.avatar}" alt="${m.name}" onerror="this.parentElement.textContent='${getInitials(m.name)}';this.parentElement.style.padding='';"></div>`;
    }
    return `<div class="member-avatar${subAdminClass}">${getInitials(m.name)}</div>`;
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
                ${canManageRow(m) ? `
                <button class="action-icon-btn edit-btn" title="Edit" data-id="${m.id}">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>
                    </svg>
                </button>
                <button class="action-icon-btn delete-btn" title="Delete" data-id="${m.id}">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    </svg>
                </button>
                ` : ''}
                `}
            </td>
        </tr>
    `;
}

function renderMembersTable(){
    const tbody = document.getElementById('membersTableBody');
    const subtitleEl = document.getElementById('membersSubtitle');
    const countEl = document.getElementById('membersCountInfo');

    // Jab tak data nahi aata, numbers ki jagah loading dikhao
    if (isLoading) {
        tbody.innerHTML = `<tr><td colspan="5" class="table-loading"><span class="loader-spinner"></span> Loading members...</td></tr>`;
        subtitleEl.innerHTML = `<span class="loader-spinner small"></span> Loading members...`;
        countEl.innerHTML = `<span class="loader-spinner small"></span> Loading...`;
        return;
    }

    const filtered = getFilteredMembers();

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="table-loading">No members found.</td></tr>`;
    } else {
        tbody.innerHTML = filtered.map(renderMemberRow).join('');
    }

    subtitleEl.textContent =
        `${membersData.filter(m => !(m.role === 'Admin' && isOwnRow(m))).length} residents across all wings`;
    countEl.textContent = `${filtered.length} members`;
}

// Search input
document.getElementById('memberSearchInput').addEventListener('input', function(e){
    currentSearch = e.target.value;
    renderMembersTable();
});

// ---------- Add Member Modal Logic (INVITE-LINK VERSION) ----------
// NOTE: the old manual-entry fields (addFullName, addEmail, addPhone,
// addFlatNumber) no longer exist in the HTML — this modal now only
// generates a one-time invite link.
const addMemberOverlay = document.getElementById('addMemberOverlay');
const addMemberForm = document.getElementById('addMemberForm');
const addRoleToggle = document.getElementById('addRoleToggle');
const inviteLinkResultWrap = document.getElementById('inviteLinkResultWrap');
const inviteLinkOutput = document.getElementById('inviteLinkOutput');
const inviteLinkRoleNote = document.getElementById('inviteLinkRoleNote');
const inviteLinkCopyBtn = document.getElementById('inviteLinkCopyBtn');
const inviteLinkShareBtn = document.getElementById('inviteLinkShareBtn');
const generateLinkBtn = document.getElementById('generateLinkBtn');

// Saved so we can restore the button's original label after a spinner state.
const GENERATE_LABEL_DEFAULT = 'Generate Link';
const GENERATE_LABEL_AGAIN = 'Generate Another';

function setGenerateBtnLoading(isLoading){
    if (isLoading) {
        generateLinkBtn.disabled = true;
        generateLinkBtn.innerHTML = `<span class="btn-spinner"></span> Generating…`;
    } else {
        generateLinkBtn.disabled = false;
    }
}

// Sub-admin toggle ke paas ek chhota inline note dikhata hai jab 3/3 cap
// already reach ho chuki ho, aur toggle ko wapas Resident pe force kar deta
// hai — isse "Only 3 sub-admins are allowed" wala surprise error kabhi nahi
// aata, limit pehle hi UI mein saaf dikh jaati hai.
function refreshRoleToggleLimit(){
    const capReached = getAdminCount() >= 3;
    let note = document.getElementById('subAdminCapNote');

    if (capReached) {
        addRoleToggle.checked = false; // force back to Resident
        if (!note) {
            note = document.createElement('div');
            note.id = 'subAdminCapNote';
            note.className = 'hint-msg sub-admin-cap-note';
            note.textContent = 'Sub-Admin limit reached (3/3) — new links can only be for Resident.';

            // Fallback: agar '.mode-toggle-wrap' na mile to toggle ke parent ke baad
            // insert karo, taaki modal kabhi open hone se na ruke.
            const wrap = addRoleToggle.closest('.mode-toggle-wrap')
                || addRoleToggle.parentElement
                || addRoleToggle;
            wrap.insertAdjacentElement('afterend', note);
        }
        addRoleToggle.disabled = true;
    } else {
        if (note) note.remove();
        addRoleToggle.disabled = false;
    }
}

function openAddMemberModal(){
    addMemberForm.reset();
    addRoleToggle.checked = false;
    inviteLinkResultWrap.style.display = 'none';
    inviteLinkOutput.value = '';
    generateLinkBtn.disabled = false;
    generateLinkBtn.textContent = GENERATE_LABEL_DEFAULT;
    refreshRoleToggleLimit();
    addMemberOverlay.classList.add('show');
}

function closeAddMemberModal(){
    addMemberOverlay.classList.remove('show');
}

document.getElementById('addMemberBtn').addEventListener('click', openAddMemberModal);
document.getElementById('addMemberCloseBtn').addEventListener('click', closeAddMemberModal);
document.getElementById('addMemberCancelBtn').addEventListener('click', closeAddMemberModal);

addMemberOverlay.addEventListener('click', function(e){
    if (e.target === addMemberOverlay) closeAddMemberModal();
});

addMemberForm.addEventListener('submit', async function(e){
    e.preventDefault();

    const isModeAdmin = addRoleToggle.checked;
    if (isModeAdmin && getAdminCount() >= 3) {
        showToast("Only 3 sub-admins are allowed.");
        return;
    }

    const role = isModeAdmin ? 'Sub-Admin' : 'Resident';

    setGenerateBtnLoading(true);

    try {
        const res = await fetch(`${API_BASE}/api/members/invite-link`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...authHeaders() },
            body: JSON.stringify({ role })
        });

        if (!res.ok) {
            const msg = await res.text().catch(() => '');
            showToast(msg || 'Failed to generate invite link.');
            setGenerateBtnLoading(false);
            generateLinkBtn.textContent = GENERATE_LABEL_DEFAULT;
            return;
        }

        const data = await res.json();
        const token = data[INVITE_TOKEN_JSON_KEY];
        const returnedRole = data.role || role;

        const fullLink = `${window.location.origin}${INVITE_SIGNUP_PATH}?token=${encodeURIComponent(token)}`;

        inviteLinkOutput.value = fullLink;
        inviteLinkRoleNote.textContent = returnedRole;
        inviteLinkResultWrap.style.display = 'block';
        setGenerateBtnLoading(false);
        generateLinkBtn.textContent = GENERATE_LABEL_AGAIN;
    } catch (err) {
        showToast('Could not reach the server. Please try again.');
        setGenerateBtnLoading(false);
        generateLinkBtn.textContent = GENERATE_LABEL_DEFAULT;
    }
});

inviteLinkCopyBtn.addEventListener('click', async function(){
    if (!inviteLinkOutput.value) return;
    try {
        await navigator.clipboard.writeText(inviteLinkOutput.value);
        showToast('Link copied to clipboard.', 'success');
    } catch (err) {
        inviteLinkOutput.select();
        document.execCommand('copy');
        showToast('Link copied to clipboard.', 'success');
    }
});

inviteLinkShareBtn.addEventListener('click', async function(){
    if (!inviteLinkOutput.value) return;
    if (navigator.share) {
        try {
            await navigator.share({
                title: 'Join our society on Management Hub',
                text: 'Use this link to sign up:',
                url: inviteLinkOutput.value
            });
        } catch (err) {
            // user cancelled the share sheet — no-op
        }
    } else {
        try {
            await navigator.clipboard.writeText(inviteLinkOutput.value);
            showToast('Sharing not supported on this browser — link copied instead.', 'success');
        } catch (err) {
            showToast('Sharing not supported on this browser.');
        }
    }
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

    document.getElementById('viewModalSub').innerHTML =
        `<span class="sub-flat">Flat ${member.flat}</span><span class="sub-dot"> · </span><span class="sub-joined">Member since ${member.joined}</span>`;
    document.getElementById('viewModalEmail').textContent = member.email;
    document.getElementById('viewModalPhone').textContent = member.phone;

    viewMemberOverlay.classList.add('show');
}

function closeViewMemberModal(){
    viewMemberOverlay.classList.remove('show');
}

// ---------- Edit Member modal ----------
const editMemberOverlay = document.getElementById('editMemberOverlay');
const editMemberForm = document.getElementById('editMemberForm');
let editingMemberId = null;

function openEditMemberModal(member){
    editingMemberId = member.id;

    document.getElementById('editModalMemberContext').textContent =
        `${member.name} · Flat ${member.flat}`;

    document.getElementById('editRoleToggle').checked = (member.role === 'Sub-Admin');

    editMemberOverlay.classList.add('show');
}

function closeEditMemberModal(){
    editMemberOverlay.classList.remove('show');
    editingMemberId = null;
}

// ---------- Delete Member modal ----------
const deleteMemberOverlay = document.getElementById('deleteMemberOverlay');

function openDeleteMemberModal(id, name){
    deletingMemberId = id;
    document.getElementById('deleteModalTitle').textContent = `Remove ${name}?`;
    deleteMemberOverlay.classList.add('show');
}

function closeDeleteMemberModal(){
    deleteMemberOverlay.classList.remove('show');
    deletingMemberId = null;
}

document.getElementById('deleteMemberCancelBtn').addEventListener('click', closeDeleteMemberModal);
document.getElementById('deleteMemberConfirmBtn').addEventListener('click', async function(){
    if (deletingMemberId == null) {
        closeDeleteMemberModal();
        return;
    }
    const idToDelete = deletingMemberId;
    try {
        const res = await fetch(`${API_BASE}/api/members/${idToDelete}`, {
            method: 'DELETE',
            headers: authHeaders()
        });
        if (!res.ok) {
            const msg = await res.text().catch(() => '');
            showToast(msg || 'Failed to remove member.');
            closeDeleteMemberModal();
            return;
        }
        const index = membersData.findIndex(m => m.id === idToDelete);
        if (index !== -1) {
            membersData.splice(index, 1);
            renderMembersTable();
        }
        showToast('Member removed.');
    } catch (err) {
        showToast('Could not reach the server. Please try again.');
    }
    closeDeleteMemberModal();
});

deleteMemberOverlay.addEventListener('click', function(e){
    if (e.target === deleteMemberOverlay) closeDeleteMemberModal();
});

// Event Delegation for Table Buttons
document.getElementById('membersTableBody').addEventListener('click', function(e){
    const viewBtn = e.target.closest('.view-btn');
    if (viewBtn) {
        const id = Number(viewBtn.getAttribute('data-id'));
        const member = membersData.find(m => m.id === id);
        if (member) openViewMemberModal(member);
        return;
    }

    const editBtn = e.target.closest('.edit-btn');
    if (editBtn) {
        const id = Number(editBtn.getAttribute('data-id'));
        const member = membersData.find(m => m.id === id);
        if (member) openEditMemberModal(member);
        return;
    }

    const deleteBtn = e.target.closest('.delete-btn');
    if (deleteBtn) {
        const id = Number(deleteBtn.getAttribute('data-id'));
        const member = membersData.find(m => m.id === id);
        openDeleteMemberModal(id, member ? member.name : 'this member');
    }
});

document.getElementById('viewMemberCloseBtn').addEventListener('click', closeViewMemberModal);
viewMemberOverlay.addEventListener('click', function(e){
    if (e.target === viewMemberOverlay) closeViewMemberModal();
});

document.getElementById('editMemberCloseBtn').addEventListener('click', closeEditMemberModal);
document.getElementById('editMemberCancelBtn').addEventListener('click', closeEditMemberModal);
editMemberOverlay.addEventListener('click', function(e){
    if (e.target === editMemberOverlay) closeEditMemberModal();
});

document.addEventListener('keydown', function(e){
    if (e.key === 'Escape'){
        closeAddMemberModal();
        closeViewMemberModal();
        closeEditMemberModal();
        closeDeleteMemberModal();
    }
});

editMemberForm.addEventListener('submit', async function(e){
    e.preventDefault();
    const member = membersData.find(m => m.id === editingMemberId);
    if (!member) return;

    const isModeAdmin = document.getElementById('editRoleToggle').checked;

    if (isModeAdmin && getAdminCount(editingMemberId) >= 3) {
        showToast("Only 3 sub-admins are allowed.");
        return;
    }

    const role = isModeAdmin ? 'Sub-Admin' : 'Resident';

    try {
        const res = await fetch(`${API_BASE}/api/members/${editingMemberId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', ...authHeaders() },
            body: JSON.stringify({ role })
        });

        if (!res.ok) {
            const msg = await res.text().catch(() => '');
            showToast(msg || 'Failed to update member.');
            return;
        }

        const updated = await res.json();
        const index = membersData.findIndex(m => m.id === editingMemberId);
        if (index !== -1) membersData[index] = updated;

        closeEditMemberModal();
        renderMembersTable();
    } catch (err) {
        showToast('Could not reach the server. Please try again.');
    }
});

// Initial load — fetch real members from the backend and render them
loadMembers().then(() => {
    // If the Add Member modal happens to already be open (unlikely on
    // initial load, but harmless to guard for), keep the toggle limit in sync.
    if (addMemberOverlay.classList.contains('show')) refreshRoleToggleLimit();
});