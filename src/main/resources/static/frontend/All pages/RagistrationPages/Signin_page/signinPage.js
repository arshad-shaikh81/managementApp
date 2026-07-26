document.addEventListener('DOMContentLoaded', () => {

    // ===== DOM Elements =====
    const form = document.querySelector('form');
    const passwordInput = document.getElementById('password');
    const confirmInput = document.getElementById('confirm-password');
    const passwordHint = document.getElementById('password-hint');
    const confirmHint = document.getElementById('confirm-hint');
    const toggleButtons = document.querySelectorAll('.toggle-eye');
    const emailInput = document.getElementById('email');
    const emailHint = document.getElementById('email-hint');
    const phoneInput = document.getElementById('phone');
    const phoneHint = document.getElementById('phone-hint');

    // ============================================
    // Invite-link mode: ?token=xxx in the URL means someone opened a
    // one-time link shared by an Admin/Sub-Admin. Society + role are
    // already decided by that link — the person just fills in their own
    // details. Falls back to the normal "search your society" flow when
    // there's no token.
    // ============================================
    const urlParams = new URLSearchParams(window.location.search);
    const inviteToken = urlParams.get('token');
    let inviteRoleLabel = null; // "Resident" or "Sub-Admin", filled in once the token is validated
    const API_BASE_URL_INVITE = 'https://managementapp-38ex.onrender.com';

    const inviteBanner = document.getElementById('invite-banner');
    const societySearchField = document.getElementById('societySearchField');
    const inviteSocietyField = document.getElementById('inviteSocietyField');
    const inviteSocietyDisplay = document.getElementById('inviteSocietyDisplay');
    const registerSocietyFooterLink = document.querySelector('.footer-links a[href*="Society_registration"]');
    const mainForm = document.querySelector('form');
    const submitBtnEl = document.querySelector('.submit-btn');

    function showInviteError(message) {
        if (inviteBanner) {
            inviteBanner.textContent = message;
            inviteBanner.className = 'hint-msg error';
            inviteBanner.style.display = 'block';
        }
        // Invalid/used link — don't let them fill out and submit a dead form.
        if (mainForm) mainForm.style.display = 'none';
    }

    if (inviteToken) {
        // While validating, hide the normal society picker so it doesn't
        // flash before we know whether this is an invite flow.
        if (societySearchField) societySearchField.style.display = 'none';
        if (registerSocietyFooterLink) {
            const wrapper = registerSocietyFooterLink.closest('a') || registerSocietyFooterLink;
            wrapper.style.display = 'none';
        }
        if (submitBtnEl) {
            submitBtnEl.disabled = true;
            submitBtnEl.textContent = 'Checking invite link...';
        }

        fetch(API_BASE_URL_INVITE + '/api/auth/invite-info?token=' + encodeURIComponent(inviteToken))
            .then(res => res.json())
            .then(data => {
                if (!data || !data.valid) {
                    showInviteError((data && data.message) || 'This invite link is invalid or has already been used.');
                    return;
                }
                inviteRoleLabel = data.role;
                if (inviteSocietyField) inviteSocietyField.style.display = 'block';
                if (inviteSocietyDisplay) inviteSocietyDisplay.value = data.societyName + (data.role ? ` — joining as ${data.role}` : '');
                if (submitBtnEl) {
                    submitBtnEl.disabled = false;
                    submitBtnEl.textContent = 'Create Account';
                }
            })
            .catch(() => {
                showInviteError('Could not verify this invite link. Please check your connection and reload the page.');
            });
    }

    // ============================================
    // Phone field: digits only, max 10 digits + live hint
    // ============================================
    const phonePattern = /^[6-9]\d{9}$/;

    function isFakeNumber(value) {
        if (/^(\d)\1{9}$/.test(value)) return true;
        const ascending = '0123456789';
        const descending = '9876543210';
        if (ascending.includes(value) || descending.includes(value)) return true;
        return false;
    }

    function updatePhoneHint() {
        if (!phoneInput || !phoneHint) return true;
        const value = phoneInput.value;

        if (value.length === 0) {
            phoneHint.textContent = '';
            phoneHint.className = 'hint-msg';
            phoneInput.classList.remove('invalid');
            return false;
        }
        if (value.length < 10) {
            phoneHint.textContent = `${value.length}/10 digits entered`;
            phoneHint.className = 'hint-msg';
            phoneInput.classList.remove('invalid');
            return false;
        }
        if (!phonePattern.test(value)) {
            phoneHint.textContent = 'Enter a valid 10-digit phone number';
            phoneHint.className = 'hint-msg error';
            phoneInput.classList.add('invalid');
            return false;
        }
        if (isFakeNumber(value)) {
            phoneHint.textContent = 'This does not look like a real phone number';
            phoneHint.className = 'hint-msg error';
            phoneInput.classList.add('invalid');
            return false;
        }
        phoneHint.textContent = 'Valid phone number';
        phoneHint.className = 'hint-msg success';
        phoneInput.classList.remove('invalid');
        return true;
    }

    if (phoneInput) {
        phoneInput.addEventListener('input', () => {
            phoneInput.value = phoneInput.value.replace(/\D/g, '').slice(0, 10);
            updatePhoneHint();
        });
        phoneInput.addEventListener('blur', updatePhoneHint);
    }

    // ============================================
    // PIN fields: digits only + live hint
    // (Confirm PIN is checked AGAINST the Password
    //  field, not just its own digit count, so a
    //  mismatched PIN can no longer show "Valid PIN")
    // ============================================
    function updatePinHints() {
        const pass = passwordInput.value;
        const confirm = confirmInput.value;

        if (pass.length === 0) {
            passwordHint.textContent = 'Password must be exactly 4 digits';
            passwordHint.className = 'hint-msg';
        } else if (pass.length < 4) {
            passwordHint.textContent = `${pass.length}/4 digits entered`;
            passwordHint.className = 'hint-msg';
        } else {
            passwordHint.textContent = 'Valid PIN';
            passwordHint.className = 'hint-msg success';
        }

        if (confirm.length === 0) {
            confirmHint.textContent = 'Confirm your 4-digit PIN';
            confirmHint.className = 'hint-msg';
        } else if (confirm.length < 4) {
            confirmHint.textContent = `${confirm.length}/4 digits entered`;
            confirmHint.className = 'hint-msg';
        } else if (confirm === pass) {
            confirmHint.textContent = 'PINs match';
            confirmHint.className = 'hint-msg success';
        } else {
            confirmHint.textContent = "PINs don't match";
            confirmHint.className = 'hint-msg error';
        }
    }

    [passwordInput, confirmInput].forEach((input) => {
        if (!input) return;
        input.addEventListener('input', () => {
            input.value = input.value.replace(/\D/g, '').slice(0, 4);
            updatePinHints();
        });
    });

    // ============================================
    // Email field: live format validation
    // (exact "name@domain.tld" pattern, matching
    //  the error style used elsewhere in the app)
    // ============================================
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function validateEmail() {
        if (!emailInput || !emailHint) return true;
        const value = emailInput.value.trim();

        if (value.length === 0) {
            emailHint.textContent = '';
            emailHint.className = 'hint-msg';
            emailInput.classList.remove('invalid');
            return false;
        }
        if (!emailPattern.test(value)) {
            emailHint.textContent = 'Enter a valid email address';
            emailHint.className = 'hint-msg error';
            emailInput.classList.add('invalid');
            return false;
        }
        emailHint.textContent = '';
        emailHint.className = 'hint-msg';
        emailInput.classList.remove('invalid');
        return true;
    }

    if (emailInput) {
        emailInput.addEventListener('input', validateEmail);
        emailInput.addEventListener('blur', validateEmail);
    }

    // ============================================
    // Show/hide PIN (works for both password fields)
    // ============================================
    toggleButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const input = btn.previousElementSibling;
            if (!input) return;
            const isHidden = input.type === 'password';
            input.type = isHidden ? 'text' : 'password';
            btn.setAttribute('aria-label', isHidden ? 'Hide PIN' : 'Show PIN');

            const eyeSvg = btn.querySelector('.eye-svg');
            if (eyeSvg) {
                eyeSvg.innerHTML = isHidden
                    ? `<path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a20.94 20.94 0 0 1 5.06-6.06M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a20.9 20.9 0 0 1-3.22 4.44M14.12 14.12a3 3 0 1 1-4.24-4.24"></path>
                       <line x1="1" y1="1" x2="23" y2="23"></line>`
                    : `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z"></path>
                       <circle cx="12" cy="12" r="3"></circle>`;
            }
        });
    });

    // ============================================
    // Society Name: searchable, alphabetically
    // sorted custom dropdown (replaces native <select>)
    // ============================================
    const societySearchInput = document.getElementById('societySearch');
    const societyHiddenInput = document.getElementById('society');
    const societyList = document.getElementById('societyList');
    const societyOtherField = document.getElementById('societyOtherField');
    const societyOtherInput = document.getElementById('societyOther');
    const societyHint = document.getElementById('society-hint');

    // Master list of societies. Add more names here as needed —
    // they will always be sorted A→Z automatically. "Other" is
    // always shown last, regardless of alphabetical order.
    const SOCIETIES = ['Asalib Park'];

    function getSortedSocietyOptions(query) {
        const q = (query || '').trim().toLowerCase();
        const matches = SOCIETIES
            .filter((name) => name.toLowerCase().includes(q))
            .sort((a, b) => a.localeCompare(b));
        const otherMatches = 'other'.includes(q) || q === '';
        return { matches, showOther: otherMatches };
    }

    function closeSocietyList() {
        societyList.classList.remove('show');
    }

    function openSocietyList() {
        renderSocietyList(societySearchInput.value);
        societyList.classList.add('show');
    }

    function selectSociety(name, isOther) {
        if (isOther) {
            societyHiddenInput.value = '__other__';
            societySearchInput.value = 'Other';
            if (societyOtherField) societyOtherField.style.display = 'block';
            if (societyOtherInput) {
                societyOtherInput.required = true;
                societyOtherInput.focus();
            }
        } else {
            societyHiddenInput.value = name;
            societySearchInput.value = name;
            if (societyOtherField) societyOtherField.style.display = 'none';
            if (societyOtherInput) {
                societyOtherInput.required = false;
                societyOtherInput.value = '';
            }
        }
        if (societyHint) {
            societyHint.textContent = '';
            societyHint.className = 'hint-msg';
        }
        closeSocietyList();
    }

    function renderSocietyList(query) {
        const { matches, showOther } = getSortedSocietyOptions(query);
        societyList.innerHTML = '';

        if (matches.length === 0 && !showOther) {
            const li = document.createElement('li');
            li.className = 'autocomplete-empty';
            li.textContent = 'No society found';
            societyList.appendChild(li);
            return;
        }

        matches.forEach((name) => {
            const li = document.createElement('li');
            li.className = 'autocomplete-item';
            li.textContent = name;
            li.addEventListener('click', () => selectSociety(name, false));
            societyList.appendChild(li);
        });

        if (showOther) {
            const li = document.createElement('li');
            li.className = 'autocomplete-item autocomplete-item-other';
            li.textContent = 'Other';
            li.addEventListener('click', () => selectSociety('Other', true));
            societyList.appendChild(li);
        }
    }

    function getSelectedSocietyName() {
        if (!societyHiddenInput) return '';
        if (societyHiddenInput.value === '__other__') {
            return societyOtherInput ? societyOtherInput.value.trim() : '';
        }
        return societyHiddenInput.value;
    }

    if (societySearchInput) {
        societySearchInput.addEventListener('focus', openSocietyList);
        societySearchInput.addEventListener('input', () => {
            // Typing invalidates any previously confirmed selection
            // until the user picks an item from the list again.
            societyHiddenInput.value = '';
            if (societyOtherField) societyOtherField.style.display = 'none';
            if (societyOtherInput) societyOtherInput.required = false;
            renderSocietyList(societySearchInput.value);
            societyList.classList.add('show');
        });

        document.addEventListener('click', (e) => {
            const wrapper = societySearchInput.closest('.autocomplete-wrapper');
            if (wrapper && !wrapper.contains(e.target)) {
                closeSocietyList();
            }
        });
    }

    // ============================================
    // Form submission
    // ============================================
    const API_BASE_URL = 'https://managementapp-38ex.onrender.com';
    const submitBtn = document.querySelector('.submit-btn');
    const formMessage = document.getElementById('form-message');

    // How long to wait before assuming the Render server is asleep (ms)
    const WAKE_UP_THRESHOLD_MS = 3000;

    function clearMessages() {
        if (societyHint) {
            societyHint.textContent = '';
            societyHint.className = 'hint-msg';
        }
        if (formMessage) {
            formMessage.textContent = '';
            formMessage.className = 'hint-msg';
        }
    }

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            clearMessages();

            if (!validateEmail()) {
                emailInput.focus();
                return;
            }

            if (!phonePattern.test(phoneInput.value)) {
                phoneHint.textContent = 'Enter a valid 10-digit phone number';
                phoneHint.className = 'hint-msg error';
                phoneInput.classList.add('invalid');
                phoneInput.focus();
                return;
            }
            if (isFakeNumber(phoneInput.value)) {
                phoneHint.textContent = 'This does not look like a real phone number';
                phoneHint.className = 'hint-msg error';
                phoneInput.classList.add('invalid');
                phoneInput.focus();
                return;
            }

            // Invite-link mode: society already fixed by the token, so skip
            // the "pick your society" validation entirely.
            let selectedSociety = null;
            if (!inviteToken) {
                selectedSociety = getSelectedSocietyName();
                if (!selectedSociety) {
                    if (societyHint) {
                        societyHint.textContent = societyHiddenInput.value === '__other__'
                            ? 'Please type your society name'
                            : 'Please select your society from the list';
                        societyHint.className = 'hint-msg error';
                    }
                    if (societyHiddenInput.value === '__other__' && societyOtherInput) {
                        societyOtherInput.focus();
                    } else {
                        societySearchInput.focus();
                    }
                    return;
                }
            }

            if (!/^\d{4}$/.test(passwordInput.value)) {
                passwordHint.textContent = 'Password must be exactly 4 digits';
                passwordHint.className = 'hint-msg error';
                return;
            }

            if (confirmInput.value !== passwordInput.value) {
                confirmHint.textContent = "PINs don't match";
                confirmHint.className = 'hint-msg error';
                return;
            }

            const flatNumber = document.getElementById('flat').value.trim();

            const payload = inviteToken
                ? {
                    token: inviteToken,
                    name: document.getElementById('fullname').value.trim(),
                    email: document.getElementById('email').value.trim(),
                    phoneNumber: document.getElementById('phone').value.trim(),
                    password: passwordInput.value,
                    flatNumber: flatNumber
                }
                : {
                    name: document.getElementById('fullname').value.trim(),
                    email: document.getElementById('email').value.trim(),
                    phoneNumber: document.getElementById('phone').value.trim(),
                    password: passwordInput.value,
                    societyName: selectedSociety,
                    flatNumber: flatNumber
                };

            const submitEndpoint = inviteToken ? '/api/auth/register-via-invite' : '/api/auth/register-resident';

            const originalBtnText = submitBtn ? submitBtn.textContent : '';
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Creating account...';
            }

            // If the backend doesn't respond within WAKE_UP_THRESHOLD_MS,
            // assume the Render free-tier server was asleep and let the
            // user know instead of leaving them staring at a stuck button.
            const wakeUpTimer = setTimeout(() => {
                if (formMessage) {
                    formMessage.innerHTML = '<span class="spinner"></span><span>Just a moment — our server is waking up from idle. This can take up to a minute on your first try.</span>';
                    formMessage.className = 'hint-msg info';
                }
            }, WAKE_UP_THRESHOLD_MS);

            fetch(API_BASE_URL + submitEndpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            })
                .then(async (response) => {
                    const data = await response.text();
                    if (response.ok) {
                        if (formMessage) {
                            formMessage.textContent = data || 'Account created successfully! Redirecting to login...';
                            formMessage.className = 'hint-msg success';
                        }
                        // Redirect to login page after a short pause so the message is visible
                        setTimeout(() => {
                            window.location.href = '../Login_page/loginPage.html';
                        }, 1200);
                    } else if (data && data.toLowerCase().includes('society not found')) {
                        // Show this specific error right under the Society Name field
                        if (societyHint) {
                            societyHint.textContent = "This society isn't registered yet. Please check the name or register your society first.";
                            societyHint.className = 'hint-msg error';
                        }
                    } else {
                        if (formMessage) {
                            formMessage.textContent = data || 'Something went wrong. Please try again.';
                            formMessage.className = 'hint-msg error';
                        }
                    }
                })
                .catch((error) => {
                    if (formMessage) {
                        formMessage.textContent = `Could not reach server. Is the backend running on ${API_BASE_URL}?`;
                        formMessage.className = 'hint-msg error';
                    }
                    console.error('Fetch error:', error);
                })
                .finally(() => {
                    // Whatever happened, the "waking up" message no longer applies
                    clearTimeout(wakeUpTimer);
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.textContent = originalBtnText;
                    }
                });
        });
    }

    // ============================================
    // Pre-warm the server as soon as the signup page
    // loads, so by the time the user finishes filling
    // the form the server is often already awake.
    // ============================================
    fetch(API_BASE_URL + '/actuator/health').catch(() => {
        // Silently ignore - this is just a best-effort warm-up ping.
        // If /actuator/health isn't exposed on your backend, replace
        // this with any lightweight GET endpoint that exists.
    });

    // ============================================
    // Footer links ("Register your society" / "Log in")
    // No JS needed -- each <a href="..."> already
    // navigates to its own correct page normally.
    // ============================================

});

// ============================================
// Floating particles (crystal live background)
// Self-contained: runs independently of the
// form logic above.
// ============================================
(function () {
    function spawnParticles(id, count, colors) {
        var container = document.getElementById(id);
        if (!container) return;
        var travel = window.innerHeight + 80;
        for (var i = 0; i < count; i++) {
            var p = document.createElement('span');
            p.className = 'particle';
            var size = (Math.random() * 6 + 3).toFixed(1);
            var left = (Math.random() * 100).toFixed(1);
            var speed = Math.random() * 25 + 40;
            var duration = (travel / speed).toFixed(1);
            var delay = (Math.random() * duration).toFixed(1);
            var drift = (Math.random() * 60 - 30).toFixed(0);
            var color = colors[i % colors.length];
            p.style.width = size + 'px';
            p.style.height = size + 'px';
            p.style.left = left + '%';
            p.style.background = 'radial-gradient(circle, ' + color + ' 0%, rgba(59,130,246,0) 72%)';
            p.style.animationDuration = duration + 's';
            p.style.animationDelay = '-' + delay + 's';
            p.style.setProperty('--drift', drift + 'px');
            p.style.setProperty('--travel', travel + 'px');
            container.appendChild(p);
        }
    }

    function init() {
        var narrow = window.innerWidth < 600;
        spawnParticles('signinParticles', narrow ? 14 : 24, [
            'rgba(59,130,246,0.55)', 'rgba(37,99,235,0.5)', 'rgba(14,165,233,0.45)'
        ]);
    }

    if (document.readyState === 'complete') {
        init();
    } else {
        window.addEventListener('load', init);
    }
})();