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
        fetch('https://managementapp-38ex.onrender.com/api/auth/me', {
            method: 'GET',
            headers: { 'Authorization': 'Bearer ' + token }
        })
            .then(res => res.ok ? res.json() : null)
            .then(data => {
                if (data && data.name) {
                    avatarEl.dataset.name = data.name;
                }
                if (data && data.avatar) {
                    avatarEl.innerHTML = `<img src="${data.avatar}" alt="Profile Photo" onerror="window.showAvatarInitialsFallback(this)">`;
                    avatarEl.style.padding = '0';
                } else if (data && data.name) {
                    avatarEl.textContent = computeInitials(data.name);
                    avatarEl.style.padding = '';
                }
                if (data && data.role && uroleEl) {
                    uroleEl.textContent = data.role === 'Admin' ? 'Society Admin' : data.role;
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
const API_BASE = 'https://managementapp-38ex.onrender.com';
let membersData = [];
let currentUserRole = null; // 'Admin' | 'Sub-Admin' | 'Resident' — of the logged-in user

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
    await fetchMembersFromAPI();
    await occupationsReadyPromise; // race na ho isliye — occupation list overwrite hone se pehle wait
    mergeMemberOccupationsIntoAutocomplete();
    renderMembersTable();
}

// ================= API SIMULATION FOR OCCUPATIONS & EMAIL =================
let allAvailableOccupations = [];
const emailDomains = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com'];

async function fetchOccupationsAPI() {
    return new Promise((resolve) => {
        setTimeout(() => {
            const exhaustiveList = [
                "Accountant","Actor","Advocate","Aerospace Engineer","Air Force Officer","Air Hostess",
                "Animator","Architect","Army Officer","Artist","Auto Driver","Ayurvedic Doctor",
                "Bank Employee","Bank Manager","Barber","Beautician","Blogger","BPO Executive",
                "Business Analyst","Business Owner","CA Article","Cabin Crew","Cameraman","Carpenter",
                "Cashier","Caterer","CEO","CFO","Chartered Accountant (CA)","Chef","Civil Engineer",
                "Civil Servant","Clerk","Co-founder","Company Secretary (CS)","Computer Operator",
                "Conductor","Consultant","Content Creator","Content Writer","Contractor","CTO",
                "Data Analyst","Data Entry Operator","Data Scientist","Delivery Executive","Dentist",
                "Dietician","Digital Marketer","Doctor","Driver","Economist","Editor","Electrical Engineer",
                "Electrician","Electronics Engineer","Event Manager","Factory Worker","Farmer",
                "Fashion Designer","Film Director","Financial Advisor","Firefighter","Fitness Trainer",
                "Founder","Freelancer","Game Developer","Goldsmith","Government Officer","Graphic Designer",
                "Gym Trainer","Hardware Engineer","Homemaker","Hotel Manager","HR Consultant","HR Manager",
                "IAS Officer","IPS Officer","Insurance Agent","Interior Designer","Investment Banker",
                "Journalist","Judge","Lawyer","Lecturer","Librarian","Makeup Artist","Marketing Manager",
                "Mason","Mechanic","Mechanical Engineer","Model","Musician","Navy Officer","NGO Worker",
                "Nurse","Nutritionist","Office Assistant","Painter","Pharmacist","Photographer",
                "Physiotherapist","Pilot","Plumber","Police Officer","Politician","Priest/Pandit",
                "Principal","Product Manager","Professor","Project Manager","Psychiatrist","Psychologist",
                "Railway Employee","Real Estate Agent","Receptionist","Researcher","Restaurant Owner",
                "Retired","Sales Executive","Sales Manager","Scientist","Security Guard","SEO Specialist",
                "Shopkeeper","Singer","Social Media Manager","Social Worker","Software Developer",
                "Software Engineer","Sound Engineer","Sports Coach","Stock Broker","Student","Supervisor",
                "Surgeon","System Administrator","Tailor","Tax Consultant","Teacher","Technician",
                "Telecaller","Tour Guide","Translator","Travel Agent","Tuition Teacher","Typist",
                "UI/UX Designer","Veterinarian","Videographer","Watchman","Web Developer","Wedding Planner",
                "Writer","Yoga Instructor","Youtuber"
            ];
            resolve(exhaustiveList);
        }, 100);
    });
}

async function initializeOccupations() {
    try {
        const apiOccupations = await fetchOccupationsAPI();
        allAvailableOccupations = [...new Set(apiOccupations)].sort((a, b) => a.localeCompare(b));
    } catch (error) {
        console.error("Error fetching occupations:", error);
    }
}
const occupationsReadyPromise = initializeOccupations();

// membersData load hone ke baad unke occupations bhi autocomplete list mein
// merge kar deta hai (pehle ye sync hardcoded array se hota tha, ab async
// fetch ke baad karna padta hai)
function mergeMemberOccupationsIntoAutocomplete() {
    const fromMembers = membersData.map(m => m.occupation).filter(Boolean);
    allAvailableOccupations = [...new Set([...allAvailableOccupations, ...fromMembers])].sort((a, b) => a.localeCompare(b));
}

// Setup Occupation Autocomplete
function setupOccupationAutocomplete(inputId, listId) {
    const input = document.getElementById(inputId);
    const list = document.getElementById(listId);

    function renderList(items) {
        list.innerHTML = '';
        const displayItems = items.slice(0, 5);

        if (displayItems.length === 0) {
            list.innerHTML = `<li class="autocomplete-empty">No match found</li>`;
        } else {
            displayItems.forEach(item => {
                const li = document.createElement('li');
                li.className = 'autocomplete-item';
                li.textContent = item;
                li.addEventListener('mousedown', function(e) {
                    e.preventDefault();
                    input.value = item;
                    list.classList.remove('show');
                });
                list.appendChild(li);
            });
        }
    }

    input.addEventListener('input', function() {
        const val = this.value.toLowerCase();
        const filtered = allAvailableOccupations.filter(occ => occ.toLowerCase().includes(val));
        renderList(filtered);
        list.classList.add('show');
    });

    input.addEventListener('focus', function() {
        const val = this.value.toLowerCase();
        const filtered = allAvailableOccupations.filter(occ => occ.toLowerCase().includes(val));
        renderList(filtered);
        list.classList.add('show');
    });
}

// Setup Email Domain Autocomplete
function setupEmailAutocomplete(inputId, listId) {
    const input = document.getElementById(inputId);
    const list = document.getElementById(listId);

    input.addEventListener('input', function() {
        const val = this.value.trim();
        list.innerHTML = '';

        if (!val) {
            list.classList.remove('show');
            return;
        }

        let prefix = val;
        let suffix = '';

        if (val.includes('@')) {
            const parts = val.split('@');
            prefix = parts[0];
            suffix = parts[1];
        }

        const matchedDomains = emailDomains.filter(d => d.startsWith(suffix.toLowerCase()));

        if (matchedDomains.length === 0 || (matchedDomains.length === 1 && matchedDomains[0] === suffix)) {
            list.classList.remove('show');
            return;
        }

        matchedDomains.forEach(domain => {
            const li = document.createElement('li');
            li.className = 'autocomplete-item';
            li.textContent = `${prefix}@${domain}`;

            li.addEventListener('mousedown', function(e) {
                e.preventDefault();
                input.value = `${prefix}@${domain}`;
                list.classList.remove('show');
            });
            list.appendChild(li);
        });

        list.classList.add('show');
    });
}

// Apply restrictions to phone numbers (Add Member)
function restrictToNumbers(e) {
    this.value = this.value.replace(/[^0-9]/g, '');
}
document.getElementById('addPhone').addEventListener('input', restrictToNumbers);

// ================= INITIALIZE ALL AUTOCOMPLETE DROPDOWNS =================
// (Edit modal ab sirf role toggle karta hai, isliye editOccupation/editEmail
// autocomplete setup ki zaroorat nahi — wo fields modal se hata di gayi hain.)
setupOccupationAutocomplete('addOccupation', 'addOccupationList');
setupEmailAutocomplete('addEmail', 'addEmailList');

// Close dropdown when clicking outside
document.addEventListener('click', function(e) {
    if (!e.target.closest('.autocomplete-wrapper')) {
        document.querySelectorAll('.autocomplete-list').forEach(el => el.classList.remove('show'));
    }
});


// ================= HELPER FUNCTIONS (TOAST & ADMIN LIMIT) =================
function showToast(message) {
    const toast = document.getElementById('toastNotification');
    if (!toast) return;

    toast.textContent = message;
    toast.classList.remove('show');
    void toast.offsetWidth;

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
            <td class="occupation-cell">${m.occupation}</td>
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
    const filtered = getFilteredMembers();

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:32px;color:var(--text-soft);">No members found.</td></tr>`;
    } else {
        tbody.innerHTML = filtered.map(renderMemberRow).join('');
    }

    document.getElementById('membersSubtitle').textContent =
        `${membersData.filter(m => !(m.role === 'Admin' && isOwnRow(m))).length} residents across all wings`;

    document.getElementById('membersCountInfo').textContent = `${filtered.length} members`;
}

// Search input
document.getElementById('memberSearchInput').addEventListener('input', function(e){
    currentSearch = e.target.value;
    renderMembersTable();
});

// ---------- Add Member Modal Logic ----------
const addMemberOverlay = document.getElementById('addMemberOverlay');
const addMemberForm = document.getElementById('addMemberForm');

function openAddMemberModal(){
    addMemberForm.reset();
    document.getElementById('addRoleToggle').checked = false;
    document.querySelectorAll('.autocomplete-list').forEach(l => l.classList.remove('show'));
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

    const isModeAdmin = document.getElementById('addRoleToggle').checked;
    if (isModeAdmin && getAdminCount() >= 3) {
        showToast("Only 3 sub-admins are allowed.");
        return;
    }

    const fullName = document.getElementById('addFullName').value.trim();
    const email = document.getElementById('addEmail').value.trim();
    const flat = document.getElementById('addFlatNumber').value.trim();
    const occupation = document.getElementById('addOccupation').value.trim() || 'Resident';

    const role = isModeAdmin ? 'Sub-Admin' : 'Resident';

    const phoneVal = document.getElementById('addPhone').value.trim();
    const phone = phoneVal ? `+91 ${phoneVal}` : '';

    try {
        const res = await fetch(`${API_BASE}/api/members`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...authHeaders() },
            body: JSON.stringify({ name: fullName, email, phone, flatNumber: flat, occupation, role })
        });

        if (!res.ok) {
            const msg = await res.text().catch(() => '');
            showToast(msg || 'Failed to add member.');
            return;
        }

        const created = await res.json();
        membersData.unshift(created);

        if (occupation !== 'Resident' && !allAvailableOccupations.includes(occupation)) {
            allAvailableOccupations.push(occupation);
            allAvailableOccupations.sort((a, b) => a.localeCompare(b));
        }

        closeAddMemberModal();
        renderMembersTable();
    } catch (err) {
        showToast('Could not reach the server. Please try again.');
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
    document.getElementById('viewModalOccupation').textContent = member.occupation;
    document.getElementById('viewModalEmergency').textContent = member.emergency || 'N/A';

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
loadMembers();