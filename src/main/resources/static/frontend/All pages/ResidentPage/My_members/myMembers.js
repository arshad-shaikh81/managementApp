// ---------- Populate logged-in admin's info ----------
(function populateAdminInfo(){
    const name = sessionStorage.getItem('name') || 'Admin';
    const email = sessionStorage.getItem('email') || '';

    const initials = name
        .trim()
        .split(/\s+/)
        .map(part => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    const avatarEl = document.querySelector('#userBtn .avatar');
    const unameEl = document.querySelector('#userBtn .uname');
    const dropdownEmailEl = document.querySelector('.dropdown-email');

    if (avatarEl) avatarEl.textContent = initials || 'A';
    if (unameEl) unameEl.textContent = name;
    if (dropdownEmailEl && email) dropdownEmailEl.textContent = email;

    window.__loggedInFirstName = name.trim().split(/\s+/)[0] || name;

    const token = sessionStorage.getItem('token');
    if (avatarEl && token) {
        fetch('https://managementapp-38ex.onrender.com/api/auth/me', {
            method: 'GET',
            headers: { 'Authorization': 'Bearer ' + token }
        })
            .then(res => res.ok ? res.json() : null)
            .then(data => {
                if (data && data.avatar) {
                    avatarEl.innerHTML = `<img src="${data.avatar}" alt="Profile Photo">`;
                    avatarEl.style.padding = '0';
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
const membersData = [
    { name:"Amit Patel",    role:"Resident", phone:"+91 99870 33445", email:"amit.patel@yahoo.com",   flat:"B-302", occupation:"Business Owner",     joined:"20 Nov 2018", family:5, vehicle:"MH 43 EF 1290", emergency:"+91 99870 55667" },
    { name:"Anita Desai",   role:"Resident", phone:"+91 99303 77889", email:"anita.desai@gmail.com",  flat:"C-203", occupation:"Professor",          joined:"10 Apr 2022", family:3, vehicle:"MH 12 AB 4521", emergency:"+91 99303 77890" },
    { name:"Arjun Reddy",   role:"Resident", phone:"+91 98761 22345", email:"arjun.reddy@gmail.com",  flat:"B-201", occupation:"Product Manager",    joined:"14 Aug 2023", family:2, vehicle:"MH 04 CD 7788", emergency:"+91 98761 22346" },
    { name:"Divya Krishnan",role:"Resident", phone:"+91 99304 88990", email:"divya.k@gmail.com",      flat:"C-304", occupation:"HR Consultant",      joined:"22 Jan 2024", family:4, vehicle:"MH 43 GH 3345", emergency:"+91 99304 88991" },
    { name:"Kavita Iyer",   role:"Resident", phone:"+91 98330 99001", email:"kavita.iyer@gmail.com",  flat:"B-404", occupation:"Architect",          joined:"25 Sept 2020", family:3, vehicle:"MH 14 JK 9012", emergency:"+91 98330 99002" },
    { name:"Meera Joshi",   role:"Resident", phone:"+91 98195 44556", email:"meera.joshi@gmail.com",  flat:"A-405", occupation:"Interior Designer",  joined:"8 Nov 2021", family:2, vehicle:"MH 43 LM 5567", emergency:"+91 98195 44557" },
    { name:"Priya Menon",   role:"Resident", phone:"+91 98331 45678", email:"priya.menon@outlook.com",flat:"A-204", occupation:"Software Engineer",  joined:"1 Jul 2020", family:4, vehicle:"MH 02 NP 6634", emergency:"+91 98331 45679" },
    { name:"Rajesh Sharma", role:"Admin",    phone:"+91 98200 11223", email:"rajesh.sharma@gmail.com",flat:"A-101", occupation:"Chartered Accountant",joined:"12 Mar 2019", family:5, vehicle:"MH 43 QR 1123", emergency:"+91 98200 11224" },
    { name:"Sanjay Verma",  role:"Resident", phone:"+91 98111 22334", email:"sanjay.verma@gmail.com", flat:"C-102", occupation:"Doctor",             joined:"5 Feb 2021", family:3, vehicle:"MH 12 ST 2233", emergency:"+91 98111 22335" },
    { name:"Neha Kapoor",   role:"Resident", phone:"+91 97654 33221", email:"neha.kapoor@gmail.com",  flat:"B-303", occupation:"Marketing Manager",  joined:"19 Jun 2022", family:2, vehicle:"MH 43 UV 4432", emergency:"+91 97654 33222" },
    { name:"Vikram Malhotra",role:"Resident",phone:"+91 96543 21098", email:"vikram.malhotra@gmail.com", flat:"A-302", occupation:"Civil Engineer",  joined:"30 Sep 2019", family:4, vehicle:"MH 04 WX 1098", emergency:"+91 96543 21099" },
    { name:"Pooja Nair",    role:"Resident", phone:"+91 95432 10987", email:"pooja.nair@gmail.com",   flat:"C-401", occupation:"Teacher",            joined:"11 Dec 2023", family:3, vehicle:"MH 14 YZ 0987", emergency:"+91 95432 10988" }
];

// ================= HELPER FUNCTIONS =================
function getInitials(name){
    return name
        .trim()
        .split(/\s+/)
        .map(p => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
}

// ================= TABLE RENDER LOGIC =================
let currentSearch = "";

function getFilteredMembers(){
    const term = currentSearch.trim().toLowerCase();
    if (!term) return membersData;
    return membersData.filter(m =>
        m.name.toLowerCase().includes(term) ||
        m.email.toLowerCase().includes(term) ||
        m.phone.toLowerCase().includes(term) ||
        m.flat.toLowerCase().includes(term) ||
        (m.role && m.role.toLowerCase().includes(term))
    );
}

function renderMemberRow(m){
    const roleClass = m.role === 'Admin' ? 'role-admin' : 'role-resident';

    return `
        <tr>
            <td>
                <div class="member-cell">
                    <div class="member-avatar">${getInitials(m.name)}</div>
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
                <button class="action-icon-btn view-btn" title="View" data-name="${m.name}">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                    </svg>
                </button>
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
    document.getElementById('viewModalAvatar').textContent = getInitials(member.name);
    document.getElementById('viewModalName').textContent = member.name;

    const roleEl = document.getElementById('viewModalRole');
    roleEl.textContent = member.role || 'Resident';
    roleEl.className = 'member-role-tag ' + (member.role === 'Admin' ? 'role-admin' : 'role-resident');

    // Split into two spans so CSS can force "Member since ..." onto its own line on small screens
    const subEl = document.getElementById('viewModalSub');
    subEl.innerHTML =
        `<span class="sub-flat">Flat ${member.flat}</span>` +
        `<span class="sub-joined">Member since ${member.joined}</span>`;

    document.getElementById('viewModalEmail').textContent = member.email;
    document.getElementById('viewModalPhone').textContent = member.phone;
    document.getElementById('viewModalOccupation').textContent = member.occupation;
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
        const name = viewBtn.getAttribute('data-name');
        const member = membersData.find(m => m.name === name);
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

// Initial render
renderMembersTable();