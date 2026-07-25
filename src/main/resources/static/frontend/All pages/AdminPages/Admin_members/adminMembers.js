// ---------- Populate logged-in admin's info ----------
(function populateAdminInfo(){
    const name = localStorage.getItem('name') || 'Admin';
    const email = localStorage.getItem('email') || '';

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

    const token = localStorage.getItem('token');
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
        const fromMembers = membersData.map(m => m.occupation).filter(Boolean);
        allAvailableOccupations = [...new Set([...apiOccupations, ...fromMembers])].sort((a, b) => a.localeCompare(b));
    } catch (error) {
        console.error("Error fetching occupations:", error);
    }
}
initializeOccupations();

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

// ---------- EDIT PHONE NUMBER AUTO-SPACE LOGIC ----------
document.getElementById('editPhone').addEventListener('input', function(e) {
    let digits = this.value.replace(/[^0-9]/g, '');

    if (digits.length > 10) {
        digits = digits.slice(0, 10);
    }

    let formatted = digits;
    if (digits.length > 5) {
        formatted = digits.slice(0, 5) + ' ' + digits.slice(5);
    }

    this.value = formatted;
});

// ================= INITIALIZE ALL AUTOCOMPLETE DROPDOWNS =================
setupOccupationAutocomplete('addOccupation', 'addOccupationList');
setupOccupationAutocomplete('editOccupation', 'editOccupationList');
setupEmailAutocomplete('addEmail', 'addEmailList');
setupEmailAutocomplete('editEmail', 'editEmailList');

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

function getAdminCount(excludeName = null) {
    return membersData.filter(m => m.role === 'Admin' && m.name !== excludeName).length;
}

// ================= TABLE RENDER LOGIC =================
let currentSearch = "";
let deletingMemberName = null;

function getInitials(name){
    return name
        .trim()
        .split(/\s+/)
        .map(p => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
}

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
                <button class="action-icon-btn edit-btn" title="Edit" data-name="${m.name}">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>
                    </svg>
                </button>
                <button class="action-icon-btn delete-btn" title="Delete" data-name="${m.name}">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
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

addMemberForm.addEventListener('submit', function(e){
    e.preventDefault();

    const isModeAdmin = document.getElementById('addRoleToggle').checked;
    if (isModeAdmin && getAdminCount() >= 3) {
        showToast("Only 4 admins are allowed.");
        return;
    }

    const fullName = document.getElementById('addFullName').value.trim();
    const email = document.getElementById('addEmail').value.trim() || 'N/A';
    const flat = document.getElementById('addFlatNumber').value.trim();
    const occupation = document.getElementById('addOccupation').value.trim() || 'Resident';

    const role = isModeAdmin ? 'Admin' : 'Resident';

    const phoneVal = document.getElementById('addPhone').value.trim();
    const phone = phoneVal ? `+91 ${phoneVal}` : 'N/A';

    const today = new Date();
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const formattedDate = `${today.getDate()} ${months[today.getMonth()]} ${today.getFullYear()}`;

    membersData.unshift({
        name: fullName,
        role: role,
        phone: phone,
        email: email,
        flat: flat,
        occupation: occupation,
        joined: formattedDate
    });

    if(occupation !== 'Resident' && !allAvailableOccupations.includes(occupation)){
        allAvailableOccupations.push(occupation);
        allAvailableOccupations.sort((a, b) => a.localeCompare(b));
    }

    closeAddMemberModal();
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

    document.getElementById('viewModalSub').textContent =
        `Flat ${member.flat} · Member since ${member.joined}`;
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
let editingMemberName = null;

function openEditMemberModal(member){
    editingMemberName = member.name;
    document.getElementById('editFullName').value = member.name;
    document.getElementById('editEmail').value = member.email === 'N/A' ? '' : member.email;

    document.getElementById('editRoleToggle').checked = (member.role === 'Admin');

    let cleanPhone = member.phone;
    if (cleanPhone.startsWith('+91 ')) cleanPhone = cleanPhone.replace('+91 ', '');
    else if (cleanPhone.startsWith('+91')) cleanPhone = cleanPhone.replace('+91', '');
    if (cleanPhone === 'N/A') cleanPhone = '';

    let digits = cleanPhone.replace(/[^0-9]/g, '');
    if (digits.length > 5) {
        digits = digits.slice(0, 5) + ' ' + digits.slice(5, 10);
    }
    document.getElementById('editPhone').value = digits.trim();

    document.getElementById('editFlatNumber').value = member.flat;
    document.getElementById('editOccupation').value = member.occupation;

    document.querySelectorAll('.autocomplete-list').forEach(l => l.classList.remove('show'));

    editMemberOverlay.classList.add('show');
}

function closeEditMemberModal(){
    editMemberOverlay.classList.remove('show');
    editingMemberName = null;
}

// ---------- Delete Member modal ----------
const deleteMemberOverlay = document.getElementById('deleteMemberOverlay');

function openDeleteMemberModal(name){
    deletingMemberName = name;
    document.getElementById('deleteModalTitle').textContent = `Remove ${name}?`;
    deleteMemberOverlay.classList.add('show');
}

function closeDeleteMemberModal(){
    deleteMemberOverlay.classList.remove('show');
    deletingMemberName = null;
}

document.getElementById('deleteMemberCancelBtn').addEventListener('click', closeDeleteMemberModal);
document.getElementById('deleteMemberConfirmBtn').addEventListener('click', function(){
    if (deletingMemberName) {
        const index = membersData.findIndex(m => m.name === deletingMemberName);
        if (index !== -1) {
            membersData.splice(index, 1);
            renderMembersTable();
        }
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
        const name = viewBtn.getAttribute('data-name');
        const member = membersData.find(m => m.name === name);
        if (member) openViewMemberModal(member);
        return;
    }

    const editBtn = e.target.closest('.edit-btn');
    if (editBtn) {
        const name = editBtn.getAttribute('data-name');
        const member = membersData.find(m => m.name === name);
        if (member) openEditMemberModal(member);
        return;
    }

    const deleteBtn = e.target.closest('.delete-btn');
    if (deleteBtn) {
        const name = deleteBtn.getAttribute('data-name');
        openDeleteMemberModal(name);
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

editMemberForm.addEventListener('submit', function(e){
    e.preventDefault();
    const member = membersData.find(m => m.name === editingMemberName);
    if (!member) return;

    const isModeAdmin = document.getElementById('editRoleToggle').checked;

    if (isModeAdmin && getAdminCount(editingMemberName) >= 3) {
        showToast("Only 4 admins are allowed.");
        return;
    }

    member.name = document.getElementById('editFullName').value.trim() || member.name;
    member.email = document.getElementById('editEmail').value.trim() || 'N/A';

    member.role = isModeAdmin ? 'Admin' : 'Resident';

    const phoneVal = document.getElementById('editPhone').value.trim();
    member.phone = phoneVal ? `+91 ${phoneVal}` : 'N/A';

    member.flat = document.getElementById('editFlatNumber').value.trim();
    member.occupation = document.getElementById('editOccupation').value.trim() || 'Resident';

    closeEditMemberModal();
    renderMembersTable();
});

// Initial render
renderMembersTable();

