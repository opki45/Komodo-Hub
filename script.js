const formOpenBtn = document.querySelector('#form-open'),
    home = document.querySelector('.home'),
    formContainer = document.querySelector('.form_container'),
    formCloseBtn = document.querySelector('.form_close'),
    signupBtns = document.querySelectorAll('.signup-link'),
    loginBtns = document.querySelectorAll('.login-link'),
    studentLoginBtn = document.querySelector('#student-login'),
    staffLoginBtn = document.querySelector('#staff-login'),
    pwShowHide = document.querySelectorAll('.pw_hide');



// Track login mode: 'student' | 'staff'
let loginMode = 'student';

formOpenBtn.addEventListener('click', () => home.classList.add('show'));

formCloseBtn.addEventListener('click', () => {
    home.classList.remove('show');
    formContainer.classList.remove('active', 'signup-mode', 'student', 'staff');
    // Reset role selector if present
    const roleSelect = document.getElementById('staffRoleSelect');
    if (roleSelect) roleSelect.value = '';
    clearFormErrors();
});

pwShowHide.forEach(icon => {
    icon.addEventListener('click', () => {
        let getPwInput = icon.parentElement.querySelector('input');
        if (getPwInput.type === 'password') {
            getPwInput.type = 'text';
            icon.classList.replace('uil-eye-slash', 'uil-eye');
        } else {
            getPwInput.type = 'password';
            icon.classList.replace('uil-eye', 'uil-eye-slash');
        }
    });
});

studentLoginBtn.addEventListener('click', (e) => {
    e.preventDefault();
    loginMode = 'student';
    formContainer.classList.add('active', 'student');
    formContainer.classList.remove('signup-mode');
    // Hide staff role row if visible
    const roleRow = document.getElementById('staffRoleRow');
    if (roleRow) roleRow.style.display = 'none';
    // Show access code hint
    const codeHint = document.getElementById('studentCodeHint');
    if (codeHint) codeHint.style.display = 'block';
});

staffLoginBtn.addEventListener('click', (e) => {
    e.preventDefault();
    loginMode = 'staff';
    formContainer.classList.add('active');
    formContainer.classList.remove('signup-mode', 'student');
    // Show staff role selector
    const roleRow = document.getElementById('staffRoleRow');
    if (roleRow) roleRow.style.display = 'block';
    // Hide student code hint
    const codeHint = document.getElementById('studentCodeHint');
    if (codeHint) codeHint.style.display = 'none';
});

signupBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        formContainer.classList.add('active', 'signup-mode');
    });
});

loginBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        formContainer.classList.remove('signup-mode');
        formContainer.classList.remove('active');
    });
});

// LOGIN FORM SUBMIT 
const loginForm = document.querySelector('.login_form form');

if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const emailInput = loginForm.querySelector('input[type="email"]');
        const passwordInput = loginForm.querySelectorAll('.input_box input')[1];

        const email = emailInput.value.trim();
        const password = passwordInput.value.trim();

        clearFormErrors();

        let hasError = false;

        if (!email) {
            showFieldError(emailInput, 'Please enter your email address.');
            hasError = true;
        }

        if (!password) {
            showFieldError(passwordInput, 'Please enter your password.');
            hasError = true;
        }

        if (hasError) return;

        let selectedRole = 'student';

        if (loginMode === 'staff') {
            const roleSelect = document.getElementById('staffRoleSelect');

            if (!roleSelect || !roleSelect.value) {
                if (roleSelect) {
                    showFieldError(roleSelect, 'Please select your staff role before logging in.');
                } else {
                    alert('Staff role selector is missing.');
                }
                return;
            }

            selectedRole = roleSelect.value;
        }

        try {
            const res = await fetch("http://localhost:5000/api/users/login", {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email,
                    password,
                    role: selectedRole
                })
            });

            console.log('status:', res.status);


            const data = await res.json();
            console.log('response data:', data);

            if (data.success) {
                if (data.role === 'student') {
                    window.location.href = 'student-dashboard.html';
                } else if (data.role === 'teacher') {
                    window.location.href = 'teacher-dashboard.html';
                } else {
                    window.location.href = 'admin-dashboard.html';
                }
            } else {
                alert(data.message || 'Invalid email or password!');
            }
        } catch (err) {
            console.error(err);
            alert("An error occurred while trying to log in. Please try again later.");
        }
    });
}

//SIGNUP FORM SUBMIT
const signupForm = document.querySelector('.signup_form form');

if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const nameInput = document.getElementById('signup-name');
        const emailInput = document.getElementById('signup-email');
        const roleInput = document.getElementById('signup-role');
        const accessCodeInput = document.getElementById('signup-access-code');
        const passwordInput = document.getElementById('signup-password');
        const confirmPasswordInput = document.getElementById('signup-confirm-password');

        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const role = roleInput.value;
        const access_code = accessCodeInput.value.trim();
        const password = passwordInput.value.trim();
        const confirmPassword = confirmPasswordInput.value.trim();

        clearFormErrors();

        let hasError = false;

        if (!name) {
            showFieldError(nameInput, 'Please enter your full name.');
            hasError = true;
        }

        if (!email) {
            showFieldError(emailInput, 'Please enter your email address.');
            hasError = true;
        }

        if (!password || password.length < 8) {
            showFieldError(passwordInput, 'Password must be at least 8 characters.');
            hasError = true;
        }

        if (password !== confirmPassword) {
            showFieldError(confirmPasswordInput, 'Passwords do not match.');
            hasError = true;
        }

        if (role === 'student' && !access_code) {
            showFieldError(accessCodeInput, 'Students must enter an access code.');
            hasError = true;
        }

        if (hasError) return;

        try {
            const res = await fetch('http://localhost:5000/api/users/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name,
                    email,
                    password,
                    role,
                    access_code
                })
            });

            const data = await res.json();

            if (res.ok) {
                alert(data.message || 'Registration successful!');
                signupForm.reset();
                home.classList.remove('show');
                formContainer.classList.remove('active', 'signup-mode');
            } else {
                alert(data.error || data.message || 'Registration failed.');
            }
        } catch (err) {
            console.error('Signup error:', err);
            alert('Could not connect to the server.');
        }
    });
}

//HELPERS
function showFieldError(field, message) {
    field.style.borderBottom = '1.5px solid #c0392b';
    field.style.borderColor = '#c0392b';
    // Create or reuse error span
    let err = field.parentElement.querySelector('.field-error-msg');
    if (!err) {
        err = document.createElement('span');
        err.className = 'field-error-msg';
        err.style.cssText = 'color:#c0392b;font-size:11px;display:block;margin-top:4px;';
        field.parentElement.appendChild(err);
    }
    err.textContent = message;
    field.focus();
}

function clearFormErrors() {
    document.querySelectorAll('.field-error-msg').forEach(e => e.remove());
    document.querySelectorAll('input, select').forEach(el => {
        el.style.borderBottom = '';
        el.style.borderColor = '';
    });
}

// STAFF ROLE SELECTOR into login form 
// Runs after DOM is loaded adds the role selector row and student code hint
document.addEventListener('DOMContentLoaded', () => {
    const loginFormEl = document.querySelector('.login_form form');
    if (!loginFormEl) return;

    // Staff role selector row (hidden by default)
    const roleRow = document.createElement('div');
    roleRow.id = 'staffRoleRow';
    roleRow.style.cssText = 'display:none; margin-top:16px;';
    roleRow.innerHTML = `
        <label for="staffRoleSelect" style="font-size:12px;font-weight:600;color:#555;display:block;margin-bottom:6px;">
            Select your role <span style="color:#c0392b;">*</span>
        </label>
        <select id="staffRoleSelect" title="Select your staff role to be directed to the correct dashboard"
            style="width:100%;padding:8px 10px;border:1.5px solid #aaa;border-radius:6px;font-size:14px;font-family:'Poppins',sans-serif;outline:none;background:#fff;">
            <option value="">— Select role —</option>
            <option value="teacher">Teacher</option>
            <option value="admin">School Admin / Principal</option>
            <option value="sysadmin">System Admin (Komodo Hub)</option>
            <option value="management">Management / Project Director</option>
        </select>`;

    // Student access code hint
    const codeHint = document.createElement('div');
    codeHint.id = 'studentCodeHint';
    codeHint.style.cssText = 'display:none; margin-top:12px; background:#e8f5e9; border-left:3px solid #4a7c59; padding:8px 12px; font-size:12px; color:#2d5a27; border-radius:4px;';
    codeHint.innerHTML = '🔑 Students use their school-issued access code to register. Already registered? Log in with your email and password.';

    // Insert before the submit button
    const submitBtn = loginFormEl.querySelector('.button');
    loginFormEl.insertBefore(roleRow, submitBtn);
    loginFormEl.insertBefore(codeHint, submitBtn);
});


document.addEventListener('DOMContentLoaded', () => {
    const signupRole = document.getElementById('signup-role');
    const accessCodeRow = document.getElementById('access-code-row');

    if (signupRole && accessCodeRow) {
        const toggleAccessCode = () => {
            accessCodeRow.style.display = signupRole.value === 'student' ? 'block' : 'none';
        };

        signupRole.addEventListener('change', toggleAccessCode);
        toggleAccessCode();
    }
});