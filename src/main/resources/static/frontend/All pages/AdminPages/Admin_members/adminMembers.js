// =====================================================================
// adminMembers.js - Member Management & Role Toggle Limit Logic
// =====================================================================

document.addEventListener('DOMContentLoaded', () => {
    // --- State & Mock Data ---
    let membersList = [
        { id: '1', name: 'Amit Patel', email: 'amit.patel@yahoo.com', phone: '+91 99870 33445', flat: 'Flat 302', role: 'Resident', joined: '20 Nov 2018' },
        { id: '2', name: 'Neha Sharma', email: 'neha.sharma@gmail.com', phone: '+91 98201 11223', flat: 'Flat 104', role: 'Sub-Admin', joined: '15 Jan 2021' },
        { id: '3', name: 'Rohan Mehta', email: 'rohan.mehta@outlook.com', phone: '+91 97690 44556', flat: 'Flat 501', role: 'Sub-Admin', joined: '10 Mar 2022' },
        { id: '4', name: 'Priya Verma', email: 'priya.v@gmail.com', phone: '+91 98199 88776', flat: 'Flat 202', role: 'Sub-Admin', joined: '01 Jun 2023' }
    ];

    const SUB_ADMIN_CAP = 3;

    // --- DOM Elements ---
    const sidebar = document.getElementById('sidebar');
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const sidebarOverlay = document.getElementById('sidebarOverlay');
    const userBtn = document.getElementById('userBtn');
    const userDropdown = document.getElementById('userDropdown');
    const bellBtn = document.getElementById('bellBtn');
    const notifDropdown = document.getElementById('notifDropdown');
    const membersTableBody = document.getElementById('membersTableBody');
    const memberSearchInput = document.getElementById('memberSearchInput');
    const membersCountInfo = document.getElementById('membersCountInfo');
    const membersSubtitle = document.getElementById('membersSubtitle');

    // Add Member Modal Elements
    const addMemberBtn = document.getElementById('addMemberBtn');
    const addMemberOverlay = document.getElementById('addMemberOverlay');
    const addMemberCloseBtn = document.getElementById('addMemberCloseBtn');
    const addMemberCancelBtn = document.getElementById('addMemberCancelBtn');
    const addMemberForm = document.getElementById('addMemberForm');
    const addRoleToggle = document.getElementById('addRoleToggle');
    const generateLinkBtn = document.getElementById('generateLinkBtn');
    const inviteLinkResultWrap = document.getElementById('inviteLinkResultWrap');
    const inviteLinkOutput = document.getElementById('inviteLinkOutput');
    const inviteLinkCopyBtn = document.getElementById('inviteLinkCopyBtn');
    const inviteLinkShareBtn = document.getElementById('inviteLinkShareBtn');
    const inviteLinkRoleNote = document.getElementById('inviteLinkRoleNote');

    // View Member Modal Elements
    const viewMemberOverlay = document.getElementById('viewMemberOverlay');
    const viewMemberCloseBtn = document.getElementById('viewMemberCloseBtn');
    const viewModalAvatar = document.getElementById('viewModalAvatar');
    const viewModalName = document.getElementById('viewModalName');
    const viewModalRole = document.getElementById('viewModalRole');
    const viewModalSub = document.getElementById('viewModalSub');
    const viewModalEmail = document.getElementById('viewModalEmail');
    const viewModalPhone = document.getElementById('viewModalPhone');

    // Edit Member Modal Elements
    const editMemberOverlay = document.getElementById('editMemberOverlay');
    const editMemberCloseBtn = document.getElementById('editMemberCloseBtn');
    const editMemberCancelBtn = document.getElementById('editMemberCancelBtn');
    const editMemberForm = document.getElementById('editMemberForm');
    const editRoleToggle = document.getElementById('editRoleToggle');
    const editModalMemberContext = document.getElementById('editModalMemberContext');

    // Delete Member Modal Elements
    const deleteMemberOverlay = document.getElementById('deleteMemberOverlay');
    const deleteMemberCancelBtn = document.getElementById('deleteMemberCancelBtn');
    const deleteMemberConfirmBtn = document.getElementById('deleteMemberConfirmBtn');
    const deleteModalTitle = document.getElementById('deleteModalTitle');

    // Toast Element
    const toastNotification = document.getElementById('toastNotification');

    let activeMemberIdForEdit = null;
    let activeMemberIdForDelete = null;

    // =====================================================================
    // 1. HELPER FUNCTIONS
    // =====================================================================

    function getAdminCount() {
        return membersList.filter(m => m.role === 'Sub-Admin').length;
    }

    function showToast(message, type = 'error') {
        if (!toastNotification) return;

        toastNotification.textContent = message;
        toastNotification.className = `toast-notification toast-${type} show`;

        setTimeout(() => {
            toastNotification.classList.remove('show');
        }, 3500);
    }

    function refreshRoleToggleLimit() {
        const capReached = getAdminCount() >= SUB_ADMIN_CAP;
        let note = document.getElementById('subAdminCapNote');

        // Cleanup inline cream note if it exists
        if (note) note.remove();

        if (capReached) {
            if (addRoleToggle) {
                addRoleToggle.checked = false; // Force back to Resident
                addRoleToggle.disabled = true;  // Disable switch
            }
            // Trigger red error toast popup
            showToast('Sub-Admin limit reached (3/3) — new links can only be generated for Resident.', 'error');
        } else {
            if (addRoleToggle) addRoleToggle.disabled = false;
        }

        if (inviteLinkRoleNote) {
            inviteLinkRoleNote.textContent = (addRoleToggle && addRoleToggle.checked) ? 'Sub-Admin' : 'Resident';
        }
    }

    // =====================================================================
    // 2. RENDER TABLE & SEARCH
    // =====================================================================

    function renderMembersTable(filterText = '') {
        if (!membersTableBody) return;

        const query = filterText.trim().toLowerCase();
        const filtered = membersList.filter(m =>
            m.name.toLowerCase().includes(query) ||
            m.role.toLowerCase().includes(query) ||
            m.email.toLowerCase().includes(query) ||
            m.phone.toLowerCase().includes(query) ||
            m.flat.toLowerCase().includes(query)
        );

        membersTableBody.innerHTML = '';

        if (filtered.length === 0) {
            membersTableBody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; padding: 32px; color: var(--text-soft);">
                        No members found.
                    </td>
                </tr>`;
        } else {
            filtered.forEach(member => {
                const tr = document.createElement('tr');

                const initials = member.name
                    .split(' ')
                    .map(n => n[0])
                    .join('')
                    .toUpperCase()
                    .slice(0, 2);

                const isSubAdmin = member.role === 'Sub-Admin';
                const roleClass = isSubAdmin ? 'role-admin' : 'role-resident';
                const avatarSubAdminClass = isSubAdmin ? 'member-avatar-subadmin' : '';

                tr.innerHTML = `
                    <td>
                        <div class="member-cell">
                            <div class="member-avatar ${avatarSubAdminClass}">${initials}</div>
                            <div>
                                <div class="member-name">${member.name}</div>
                                <span class="member-role-tag ${roleClass}">${member.role}</span>
                            </div>
                        </div>
                    </td>
                    <td>
                        <div class="contact-cell">
                            <div class="contact-phone">${member.phone}</div>
                            <div class="contact-email">${member.email}</div>
                        </div>
                    </td>
                    <td><span class="flat-badge">${member.flat}</span></td>
                    <td class="joined-cell">${member.joined}</td>
                    <td class="actions-cell">
                        <button class="action-icon-btn view-btn" data-id="${member.id}" title="View Details">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                                <circle cx="12" cy="12" r="3"/>
                            </svg>
                        </button>
                        <button class="action-icon-btn edit-btn" data-id="${member.id}" title="Edit Role">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                            </svg>
                        </button>
                        <button class="action-icon-btn delete-btn" data-id="${member.id}" title="Remove Member">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <polyline points="3 6 5 6 21 6"/>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                            </svg>
                        </button>
                    </td>
                `;
                membersTableBody.appendChild(tr);
            });
        }

        if (membersCountInfo) membersCountInfo.textContent = `${filtered.length} member${filtered.length === 1 ? '' : 's'}`;
        if (membersSubtitle) membersSubtitle.textContent = `${membersList.length} residents across all wings`;
    }

    if (memberSearchInput) {
        memberSearchInput.addEventListener('input', (e) => {
            renderMembersTable(e.target.value);
        });
    }

    // =====================================================================
// 3. ADD MEMBER & INVITE LINK GENERATION (STRICT CAP ENFORCED)
// =====================================================================

    function refreshRoleToggleLimit() {
        const capReached = getAdminCount() >= SUB_ADMIN_CAP;

        if (capReached) {
            if (addRoleToggle) {
                addRoleToggle.checked = false; // Always force back to Resident
                addRoleToggle.disabled = true;  // Lock the toggle
            }
        } else {
            if (addRoleToggle) {
                addRoleToggle.disabled = false;
            }
        }

        if (inviteLinkRoleNote) {
            inviteLinkRoleNote.textContent = (addRoleToggle && addRoleToggle.checked) ? 'Sub-Admin' : 'Resident';
        }
    }

// 1. Open Modal Setup
    if (addMemberBtn) {
        addMemberBtn.addEventListener('click', () => {
            if (inviteLinkResultWrap) inviteLinkResultWrap.style.display = 'none';
            if (inviteLinkOutput) inviteLinkOutput.value = '';

            // Force reset toggle to Resident first
            if (addRoleToggle) addRoleToggle.checked = false;

            // Apply limit check
            refreshRoleToggleLimit();

            // Show error toast if limit is reached when modal opens
            if (getAdminCount() >= SUB_ADMIN_CAP) {
                showToast('Sub-Admin limit reached (3/3) — new links can only be for Resident.', 'error');
            }

            if (addMemberOverlay) addMemberOverlay.classList.add('show');
        });
    }

    const closeAddModal = () => {
        if (addMemberOverlay) addMemberOverlay.classList.remove('show');
    };

    if (addMemberCloseBtn) addMemberCloseBtn.addEventListener('click', closeAddModal);
    if (addMemberCancelBtn) addMemberCancelBtn.addEventListener('click', closeAddModal);

// 2. Lock Toggle Interaction
    if (addRoleToggle) {
        addRoleToggle.addEventListener('change', () => {
            // If cap is reached and someone tries to toggle it on:
            if (addRoleToggle.checked && getAdminCount() >= SUB_ADMIN_CAP) {
                addRoleToggle.checked = false; // Revert immediately
                showToast('Sub-Admin limit reached (3/3). Cannot assign more Sub-Admins.', 'error');
            }

            if (inviteLinkRoleNote) {
                inviteLinkRoleNote.textContent = addRoleToggle.checked ? 'Sub-Admin' : 'Resident';
            }
        });
    }

// 3. Hard Stop On Form Submit
    if (addMemberForm) {
        addMemberForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Re-calculate admin count dynamically
            const currentAdmins = getAdminCount();
            const isSubAdminRequested = addRoleToggle ? addRoleToggle.checked : false;

            // BLOCK 4TH SUB-ADMIN CREATION STRICTLY
            if (isSubAdminRequested && currentAdmins >= SUB_ADMIN_CAP) {
                addRoleToggle.checked = false; // Force back to resident
                refreshRoleToggleLimit();
                showToast('Cannot generate link: Maximum limit of 3 Sub-Admins reached!', 'error');
                return; // STOP execution completely!
            }

            // Proceed to generate link if valid
            if (generateLinkBtn) {
                generateLinkBtn.disabled = true;
                generateLinkBtn.innerHTML = `<span class="btn-spinner"></span> Generating...`;
            }

            setTimeout(() => {
                const selectedRole = (addRoleToggle && addRoleToggle.checked) ? 'subadmin' : 'resident';
                const token = Math.random().toString(36).substring(2, 10);
                const generatedUrl = `${window.location.origin}/signup?role=${selectedRole}&token=${token}`;

                if (inviteLinkOutput) inviteLinkOutput.value = generatedUrl;
                if (inviteLinkResultWrap) inviteLinkResultWrap.style.display = 'block';

                if (generateLinkBtn) {
                    generateLinkBtn.disabled = false;
                    generateLinkBtn.textContent = 'Generate Link';
                }

                showToast('Signup link generated successfully!', 'success');
            }, 600);
        });
    }
    // =====================================================================
    // 4. VIEW, EDIT & DELETE MEMBER MODALS
    // =====================================================================

    if (membersTableBody) {
        membersTableBody.addEventListener('click', (e) => {
            const btn = e.target.closest('.action-icon-btn');
            if (!btn) return;

            const memberId = btn.getAttribute('data-id');
            const member = membersList.find(m => m.id === memberId);
            if (!member) return;

            // --- VIEW ACTION ---
            if (btn.classList.contains('view-btn')) {
                const initials = member.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
                if (viewModalAvatar) viewModalAvatar.textContent = initials;
                if (viewModalName) viewModalName.textContent = member.name;
                if (viewModalRole) {
                    viewModalRole.textContent = member.role;
                    viewModalRole.className = `member-role-tag ${member.role === 'Sub-Admin' ? 'role-admin' : 'role-resident'}`;
                }
                if (viewModalSub) viewModalSub.textContent = `${member.flat} · Member since ${member.joined}`;
                if (viewModalEmail) viewModalEmail.textContent = member.email;
                if (viewModalPhone) viewModalPhone.textContent = member.phone;

                if (viewMemberOverlay) viewMemberOverlay.classList.add('show');
            }

            // --- EDIT ACTION ---
            if (btn.classList.contains('edit-btn')) {
                activeMemberIdForEdit = memberId;
                if (editModalMemberContext) {
                    editModalMemberContext.textContent = `Changing role for ${member.name} (${member.flat})`;
                }

                const capReached = getAdminCount() >= SUB_ADMIN_CAP;

                if (editRoleToggle) {
                    editRoleToggle.checked = member.role === 'Sub-Admin';

                    // Disable toggle & show red toast if cap is reached and member is not currently a Sub-Admin
                    if (capReached && member.role !== 'Sub-Admin') {
                        editRoleToggle.disabled = true;
                        showToast('Sub-Admin limit reached (3/3). Cannot assign more Sub-Admins.', 'error');
                    } else {
                        editRoleToggle.disabled = false;
                    }
                }

                if (editMemberOverlay) editMemberOverlay.classList.add('show');
            }

            // --- DELETE ACTION ---
            if (btn.classList.contains('delete-btn')) {
                activeMemberIdForDelete = memberId;
                if (deleteModalTitle) {
                    deleteModalTitle.textContent = `Remove ${member.name}?`;
                }
                if (deleteMemberOverlay) deleteMemberOverlay.classList.add('show');
            }
        });
    }

    if (viewMemberCloseBtn) {
        viewMemberCloseBtn.addEventListener('click', () => {
            if (viewMemberOverlay) viewMemberOverlay.classList.remove('show');
        });
    }

    const closeEditModal = () => {
        if (editMemberOverlay) editMemberOverlay.classList.remove('show');
        activeMemberIdForEdit = null;
    };

    if (editMemberCloseBtn) editMemberCloseBtn.addEventListener('click', closeEditModal);
    if (editMemberCancelBtn) editMemberCancelBtn.addEventListener('click', closeEditModal);

    if (editMemberForm) {
        editMemberForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!activeMemberIdForEdit) return;

            const member = membersList.find(m => m.id === activeMemberIdForEdit);
            if (!member) return;

            const willBeSubAdmin = editRoleToggle ? editRoleToggle.checked : false;

            if (willBeSubAdmin && member.role !== 'Sub-Admin' && getAdminCount() >= SUB_ADMIN_CAP) {
                showToast('Cannot promote to Sub-Admin: Maximum limit (3/3) reached.', 'error');
                return;
            }

            member.role = willBeSubAdmin ? 'Sub-Admin' : 'Resident';
            renderMembersTable(memberSearchInput ? memberSearchInput.value : '');
            showToast(`Role updated for ${member.name}`, 'success');
            closeEditModal();
        });
    }

    const closeDeleteModal = () => {
        if (deleteMemberOverlay) deleteMemberOverlay.classList.remove('show');
        activeMemberIdForDelete = null;
    };

    if (deleteMemberCancelBtn) deleteMemberCancelBtn.addEventListener('click', closeDeleteModal);

    if (deleteMemberConfirmBtn) {
        deleteMemberConfirmBtn.addEventListener('click', () => {
            if (!activeMemberIdForDelete) return;

            const targetMember = membersList.find(m => m.id === activeMemberIdForDelete);
            membersList = membersList.filter(m => m.id !== activeMemberIdForDelete);

            renderMembersTable(memberSearchInput ? memberSearchInput.value : '');
            showToast(`${targetMember ? targetMember.name : 'Member'} has been removed.`, 'success');
            closeDeleteModal();
        });
    }

    // =====================================================================
    // 5. SIDEBAR & DROPDOWN NAVIGATION TOGGLES
    // =====================================================================

    if (hamburgerBtn && sidebar && sidebarOverlay) {
        hamburgerBtn.addEventListener('click', () => {
            sidebar.classList.toggle('open');
            sidebarOverlay.classList.toggle('show');
        });

        sidebarOverlay.addEventListener('click', () => {
            sidebar.classList.remove('open');
            sidebarOverlay.classList.remove('show');
        });
    }

    if (userBtn && userDropdown) {
        userBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (notifDropdown) notifDropdown.classList.remove('show');
            userDropdown.classList.toggle('show');
        });
    }

    if (bellBtn && notifDropdown) {
        bellBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (userDropdown) userDropdown.classList.remove('show');
            notifDropdown.classList.toggle('show');
        });
    }

    document.addEventListener('click', (e) => {
        if (userDropdown && !userBtn.contains(e.target)) {
            userDropdown.classList.remove('show');
        }
        if (notifDropdown && !bellBtn.contains(e.target)) {
            notifDropdown.classList.remove('show');
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeAddModal();
            if (viewMemberOverlay) viewMemberOverlay.classList.remove('show');
            closeEditModal();
            closeDeleteModal();
        }
    });

    renderMembersTable();
});