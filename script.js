// ============================================
// AUTHENTICATION FUNCTIONS
// ============================================

function switchForm(event) {
    if (event) event.preventDefault();

    const loginForm = document.querySelector('.login-form');
    const signupForm = document.querySelector('.signup-form');

    loginForm.classList.toggle('active');
    signupForm.classList.toggle('active');
}

function switchToAdminLogin(event) {
    if (event) event.preventDefault();

    const loginForm = document.querySelector('.login-form');
    const adminForm = document.querySelector('.admin-form');

    loginForm.classList.remove('active');
    adminForm.classList.add('active');
}

function switchToUserLogin(event) {
    if (event) event.preventDefault();

    const adminForm = document.querySelector('.admin-form');
    const loginForm = document.querySelector('.login-form');

    adminForm.classList.remove('active');
    loginForm.classList.add('active');
}

function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
    input.setAttribute('type', type);
}

// Validate email format
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Enhanced password strength validation
function validatePasswordStrength(password) {
    const requirements = {
        length: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /\d/.test(password),
        special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
    };

    const score = Object.values(requirements).filter(Boolean).length;

    let strength = 'weak';
    if (score >= 4) strength = 'strong';
    else if (score >= 3) strength = 'medium';

    return { isValid: score >= 5, strength, requirements };
}

// Simple hash function for password storage (not secure for production)
function hashPassword(password) {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
        const char = password.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString();
}

// Check if email is unique
function isEmailUnique(email) {
    const users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    return !users.some(user => user.email === email);
}

// Update password strength indicator
function updatePasswordStrength(password) {
    const strengthResult = validatePasswordStrength(password);
    const strengthFill = document.getElementById('strengthFill');
    const strengthText = document.getElementById('strengthText');

    if (strengthFill && strengthText) {
        // Update strength bar
        strengthFill.className = 'strength-fill ' + strengthResult.strength;
        strengthText.textContent = `Password strength: ${strengthResult.strength}`;

        // Update requirements
        const requirements = strengthResult.requirements;
        document.getElementById('req-length').className = requirements.length ? 'valid' : 'invalid';
        document.getElementById('req-uppercase').className = requirements.uppercase ? 'valid' : 'invalid';
        document.getElementById('req-lowercase').className = requirements.lowercase ? 'valid' : 'invalid';
        document.getElementById('req-number').className = requirements.number ? 'valid' : 'invalid';
        document.getElementById('req-special').className = requirements.special ? 'valid' : 'invalid';
    }
}

// Validate password strength (legacy function)
function validatePassword(password) {
    return validatePasswordStrength(password).isValid;
}

// Login Form Submission
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            const rememberMe = document.getElementById('rememberMe').checked;

            // Validation
            let isValid = true;

            if (!validateEmail(email)) {
                showError('loginEmail', 'Please enter a valid email address');
                isValid = false;
            } else {
                clearError('loginEmail');
            }

            if (!password) {
                showError('loginPassword', 'Password is required');
                isValid = false;
            } else {
                clearError('loginPassword');
            }

            if (isValid) {
                // Check if user exists and password matches
                const users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
                const user = users.find(u => u.email === email);

                if (user && user.passwordHash === hashPassword(password)) {
                    // Store data in localStorage
                    localStorage.setItem('userEmail', email);
                    localStorage.setItem('userName', user.firstName + ' ' + user.lastName);
                    localStorage.setItem('userPhone', user.phone);
                    localStorage.setItem('userFirstName', user.firstName);
                    localStorage.setItem('userLastName', user.lastName);
                    if (rememberMe) {
                        localStorage.setItem('rememberMe', 'true');
                    }

                    // Track user login
                    trackUserAction(email, 'user_login', { rememberMe });

                    // Redirect to dashboard
                    window.location.href = 'dashboard.html';
                } else {
                    showError('loginEmail', 'Invalid email or password');
                    showError('loginPassword', 'Invalid email or password');
                }
            }
        });
    }

    // Admin Login Form Submission
    const adminLoginForm = document.getElementById('adminLoginForm');
    if (adminLoginForm) {
        adminLoginForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const username = document.getElementById('adminUsername').value;
            const password = document.getElementById('adminPassword').value;
            const accessCode = document.getElementById('adminCode').value;

            // Admin credentials (in production, this should be server-side)
            const adminUsername = 'admin';
            const adminPassword = 'AdminPass2024!';
            const adminAccessCode = 'ADMIN2024';

            let isValid = true;

            if (username !== adminUsername) {
                showError('adminUsername', 'Invalid admin username');
                isValid = false;
            } else {
                clearError('adminUsername');
            }

            if (password !== adminPassword) {
                showError('adminPassword', 'Invalid admin password');
                isValid = false;
            } else {
                clearError('adminPassword');
            }

            if (accessCode !== adminAccessCode) {
                showError('adminCode', 'Invalid access code');
                isValid = false;
            } else {
                clearError('adminCode');
            }

            if (isValid) {
                // Store admin session
                localStorage.setItem('isAdmin', 'true');
                localStorage.setItem('adminUsername', username);
                localStorage.setItem('userName', 'Administrator');

                // Track admin login
                trackUserAction('admin', 'admin_login', { username });

                // Redirect to admin dashboard
                window.location.href = 'dashboard.html?admin=true';
            }
        });
    }

    // Signup Form Submission
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        // Add password strength listener
        const passwordInput = document.getElementById('signupPassword');
        if (passwordInput) {
            passwordInput.addEventListener('input', function() {
                updatePasswordStrength(this.value);
            });
        }

        signupForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const firstName = document.getElementById('firstName').value;
            const lastName = document.getElementById('lastName').value;
            const email = document.getElementById('signupEmail').value;
            const phone = document.getElementById('phone').value;
            const password = document.getElementById('signupPassword').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            const agreeTerms = document.getElementById('agreeTerms').checked;

            let isValid = true;

            // Name validation
            if (!firstName || firstName.length < 2) {
                showError('firstName', 'Please enter a valid first name');
                isValid = false;
            } else {
                clearError('firstName');
            }

            if (!lastName || lastName.length < 2) {
                showError('lastName', 'Please enter a valid last name');
                isValid = false;
            } else {
                clearError('lastName');
            }

            // Email validation
            if (!validateEmail(email)) {
                showError('signupEmail', 'Please enter a valid email address');
                isValid = false;
            } else if (!isEmailUnique(email)) {
                showError('signupEmail', 'This email is already registered');
                isValid = false;
            } else {
                clearError('signupEmail');
            }

            // Phone validation
            if (!phone || phone.length < 10) {
                showError('phone', 'Please enter a valid phone number');
                isValid = false;
            } else {
                clearError('phone');
            }

            // Password validation
            const passwordStrength = validatePasswordStrength(password);
            if (!passwordStrength.isValid) {
                showError('signupPassword', 'Password does not meet security requirements');
                isValid = false;
            } else {
                clearError('signupPassword');
            }

            // Confirm password
            if (password !== confirmPassword) {
                showError('confirmPassword', 'Passwords do not match');
                isValid = false;
            } else {
                clearError('confirmPassword');
            }

            // Terms agreement
            if (!agreeTerms) {
                showError('agreeTerms', 'You must agree to the terms');
                isValid = false;
            }

            if (isValid) {
                // Create new user
                const newUser = {
                    firstName: firstName,
                    lastName: lastName,
                    email: email,
                    phone: phone,
                    passwordHash: hashPassword(password),
                    createdAt: new Date().toISOString(),
                    isActive: true
                };

                // Store user in registered users
                const users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
                users.push(newUser);
                localStorage.setItem('registeredUsers', JSON.stringify(users));

                // Store current user session
                localStorage.setItem('userEmail', email);
                localStorage.setItem('userName', firstName + ' ' + lastName);
                localStorage.setItem('userPhone', phone);
                localStorage.setItem('userFirstName', firstName);
                localStorage.setItem('userLastName', lastName);

                // Track user signup
                trackUserAction(email, 'user_signup', { firstName, lastName });

                // Set a flag that user just signed up
                localStorage.setItem('justSignedUp', 'true');

                // Show success message
                alert('Account created successfully! Welcome to InternHub.');

                // Redirect to dashboard
                window.location.href = 'dashboard.html';
            }
        });
    }
});

function showError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const errorMessage = field.parentElement.querySelector('.error-message');
    
    if (errorMessage) {
        errorMessage.textContent = message;
        field.parentElement.classList.add('error');
    }
}

function clearError(fieldId) {
    const field = document.getElementById(fieldId);
    const errorMessage = field.parentElement.querySelector('.error-message');
    
    if (errorMessage) {
        errorMessage.textContent = '';
        field.parentElement.classList.remove('error');
    }
}

// ============================================
// DASHBOARD FUNCTIONS
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    // Check if user is admin
    const isAdmin = localStorage.getItem('isAdmin') === 'true';
    const userName = localStorage.getItem('userName') || 'User';
    const userEmail = localStorage.getItem('userEmail') || '';
    const userFirstName = localStorage.getItem('userFirstName') || 'User';

    // Update UI with user data
    const userNameElements = document.querySelectorAll('#userName, #profileName');
    userNameElements.forEach(el => {
        el.textContent = userName;
    });

    // Check if user is logged in (admin or regular user)
    if (!userEmail && !isAdmin && window.location.pathname.includes('dashboard')) {
        window.location.href = 'index.html';
    }

    // Initialize admin features if admin
    if (isAdmin) {
        initializeAdminDashboard();
    } else {
        // Initialize regular user features
        loadInternshipForm();
        loadPortfolio();

        // Set up form submission
        const internshipForm = document.getElementById('internshipForm');
        if (internshipForm) {
            internshipForm.addEventListener('submit', function(e) {
                e.preventDefault();
                submitInternshipApplication();
            });
        }
    }
});

// Initialize admin dashboard features
function initializeAdminDashboard() {
    // Show admin-only navigation items
    const adminNavItems = document.querySelectorAll('.admin-only');
    adminNavItems.forEach(item => item.classList.add('show'));

    // Add admin-specific menu items to the existing sidebar
    const sidebarNav = document.querySelector('.sidebar-nav ul');
    if (sidebarNav) {
        // Check if admin items already exist to avoid duplicates
        const existingAdminItems = sidebarNav.querySelectorAll('[href^="#admin-"]');
        if (existingAdminItems.length === 0) {
            // Add admin menu items
            const adminItems = `
                <li><a href="#admin-users" class="nav-link" onclick="switchTab(event, 'admin-users')">👥 Manage Users</a></li>
                <li><a href="#admin-applications" class="nav-link" onclick="switchTab(event, 'admin-applications')">📋 Applications</a></li>
                <li><a href="#admin-analytics" class="nav-link" onclick="switchTab(event, 'admin-analytics')">📊 Analytics</a></li>
            `;
            sidebarNav.insertAdjacentHTML('beforeend', adminItems);
        }
    }

    // Load admin dashboard content
    loadAdminDashboard();
}

// Toggle Sidebar
function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    sidebar.classList.toggle('active');
}

// Switch tabs
function switchTab(event, tabName) {
    if (event) {
        event.preventDefault();
    }
    
    // Hide all tabs
    const tabs = document.querySelectorAll('.tab-content');
    tabs.forEach(tab => tab.classList.remove('active'));
    
    // Remove active class from all nav links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => link.classList.remove('active'));
    
    // Show selected tab
    const tab = document.getElementById(tabName);
    if (tab) {
        tab.classList.add('active');
        
        // Load content for specific tabs
        if (tabName === 'accounts') {
            loadAccountsManagement();
        }
    }
    
    // Add active class to clicked link
    if (event && event.target) {
        event.target.classList.add('active');
    }
}

// ============================================
// INTERNSHIP FORM FUNCTIONS
// ============================================

let skills = [];

function addSkill() {
    const skillsInput = document.getElementById('skillsInput');
    const skill = skillsInput.value.trim();
    
    if (skill && !skills.includes(skill)) {
        skills.push(skill);
        skillsInput.value = '';
        renderSkills();
    }
}

function removeSkill(skill) {
    skills = skills.filter(s => s !== skill);
    renderSkills();
}

function renderSkills() {
    const skillsList = document.getElementById('skillsList');
    skillsList.innerHTML = '';
    
    skills.forEach(skill => {
        const skillTag = document.createElement('div');
        skillTag.className = 'skill-tag';
        skillTag.innerHTML = `
            ${skill}
            <button type="button" class="remove-skill" onclick="removeSkill('${skill}')">×</button>
        `;
        skillsList.appendChild(skillTag);
    });
}

function saveDraft() {
    const formData = new FormData(document.getElementById('internshipForm'));
    const data = {
        personalInfo: {
            fullName: formData.get('fullName'),
            dob: formData.get('dob'),
            gender: formData.get('gender'),
            nationality: formData.get('nationality')
        },
        contactInfo: {
            email: formData.get('email'),
            mobilePhone: formData.get('mobilePhone'),
            address: formData.get('address'),
            city: formData.get('city'),
            state: formData.get('state'),
            zipcode: formData.get('zipcode')
        },
        educationalBackground: {
            institution: formData.get('institution'),
            degree: formData.get('degree'),
            major: formData.get('major'),
            gpa: formData.get('gpa'),
            expectedGraduation: formData.get('expectedGraduation')
        },
        skills: skills,
        languages: formData.get('languages'),
        certifications: formData.get('certifications'),
        experience: {
            previousRole: formData.get('previousRole'),
            companyName: formData.get('companyName'),
            duration: formData.get('experienceDuration'),
            description: formData.get('experienceDescription')
        },
        internshipPreferences: {
            desiredRole: formData.get('desiredRole'),
            internshipType: formData.get('internshipType'),
            startDate: formData.get('startDate'),
            duration: formData.get('duration'),
            industries: formData.get('industries')
        },
        motivation: formData.get('motivation'),
        achievements: formData.get('achievements'),
        additionalInfo: formData.get('question')
    };
    
    localStorage.setItem('internshipApplicationDraft', JSON.stringify(data));
    alert('Application saved as draft!');
}

function loadInternshipForm() {
    const savedDraft = localStorage.getItem('internshipApplicationDraft');
    if (!savedDraft) return;
    
    const data = JSON.parse(savedDraft);
    
    // Fill personal info
    if (data.personalInfo) {
        document.getElementById('fullName').value = data.personalInfo.fullName || '';
        document.getElementById('dob').value = data.personalInfo.dob || '';
        document.getElementById('gender').value = data.personalInfo.gender || '';
        document.getElementById('nationality').value = data.personalInfo.nationality || '';
    }
    
    // Fill contact info
    if (data.contactInfo) {
        document.getElementById('email').value = data.contactInfo.email || '';
        document.getElementById('mobilePhone').value = data.contactInfo.mobilePhone || '';
        document.getElementById('address').value = data.contactInfo.address || '';
        document.getElementById('city').value = data.contactInfo.city || '';
        document.getElementById('state').value = data.contactInfo.state || '';
        document.getElementById('zipcode').value = data.contactInfo.zipcode || '';
    }
    
    // Fill educational background
    if (data.educationalBackground) {
        document.getElementById('institution').value = data.educationalBackground.institution || '';
        document.getElementById('degree').value = data.educationalBackground.degree || '';
        document.getElementById('major').value = data.educationalBackground.major || '';
        document.getElementById('gpa').value = data.educationalBackground.gpa || '';
        document.getElementById('expectedGraduation').value = data.educationalBackground.expectedGraduation || '';
    }
    
    // Load skills
    if (data.skills) {
        skills = data.skills;
        renderSkills();
    }
    
    // Load other info
    if (data.languages) document.getElementById('languages').value = data.languages;
    if (data.certifications) document.getElementById('certifications').value = data.certifications;
    
    // Load experience
    if (data.experience) {
        document.getElementById('previousRole').value = data.experience.previousRole || '';
        document.getElementById('companyName').value = data.experience.companyName || '';
        document.getElementById('experienceDuration').value = data.experience.duration || '';
        document.getElementById('experienceDescription').value = data.experience.description || '';
    }
    
    // Load internship preferences
    if (data.internshipPreferences) {
        document.getElementById('desiredRole').value = data.internshipPreferences.desiredRole || '';
        document.getElementById('internshipType').value = data.internshipPreferences.internshipType || '';
        document.getElementById('startDate').value = data.internshipPreferences.startDate || '';
        document.getElementById('duration').value = data.internshipPreferences.duration || '';
        document.getElementById('industries').value = data.internshipPreferences.industries || '';
    }
    
    if (data.motivation) document.getElementById('motivation').value = data.motivation;
    if (data.achievements) document.getElementById('achievements').value = data.achievements;
    if (data.additionalInfo) document.getElementById('question').value = data.additionalInfo;
}

function submitInternshipApplication() {
    const form = document.getElementById('internshipForm');
    
    // Validate required fields
    const requiredFields = [
        'fullName', 'dob', 'gender', 'nationality',
        'email', 'mobilePhone', 'address', 'city', 'state', 'zipcode',
        'institution', 'degree', 'major', 'gpa', 'expectedGraduation',
        'languages', 'desiredRole', 'internshipType', 'startDate', 'duration',
        'industries', 'motivation', 'achievements'
    ];
    
    for (let field of requiredFields) {
        const element = document.getElementById(field);
        if (!element.value.trim()) {
            element.style.borderColor = '#ef4444';
        } else {
            element.style.borderColor = '';
        }
    }
    
    // Collect form data
    const formData = new FormData(form);
    const applicationData = {
        timestamp: new Date().toISOString(),
        personalInfo: {
            fullName: formData.get('fullName'),
            dob: formData.get('dob'),
            gender: formData.get('gender'),
            nationality: formData.get('nationality')
        },
        contactInfo: {
            email: formData.get('email'),
            mobilePhone: formData.get('mobilePhone'),
            address: formData.get('address'),
            city: formData.get('city'),
            state: formData.get('state'),
            zipcode: formData.get('zipcode')
        },
        educationalBackground: {
            institution: formData.get('institution'),
            degree: formData.get('degree'),
            major: formData.get('major'),
            gpa: formData.get('gpa'),
            expectedGraduation: formData.get('expectedGraduation')
        },
        skills: skills,
        languages: formData.get('languages'),
        certifications: formData.get('certifications'),
        experience: {
            previousRole: formData.get('previousRole'),
            companyName: formData.get('companyName'),
            duration: formData.get('experienceDuration'),
            description: formData.get('experienceDescription')
        },
        internshipPreferences: {
            desiredRole: formData.get('desiredRole'),
            internshipType: formData.get('internshipType'),
            startDate: formData.get('startDate'),
            duration: formData.get('duration'),
            industries: formData.get('industries')
        },
        motivation: formData.get('motivation'),
        achievements: formData.get('achievements'),
        additionalInfo: formData.get('question'),
        agreeData: formData.get('agreeData'),
        agreeTerms: formData.get('agreeTerms')
    };
    
    // Store application
    let applications = JSON.parse(localStorage.getItem('internshipApplications') || '[]');
    applications.push(applicationData);
    localStorage.setItem('internshipApplications', JSON.stringify(applications));
    
    // Track user action
    trackUserAction(currentUser.email, 'Submitted internship application', 'Internship Application');
    
    // Clear draft
    localStorage.removeItem('internshipApplicationDraft');
    
    // Show success message
    alert('Application submitted successfully! Application ID: APP-' + Date.now());
    
    // Reset form
    form.reset();
    skills = [];
    renderSkills();
}

// ============================================
// ADMIN DASHBOARD FUNCTIONS
// ============================================

function loadAdminDashboard() {
    // Check admin access
    if (!checkAdminAccess()) return;
    
    // Show admin-only navigation items
    const adminNavItems = document.querySelectorAll('.admin-only');
    adminNavItems.forEach(item => item.classList.add('show'));

    // Add admin tabs to the dashboard
    const mainContent = document.querySelector('.main-content');
    if (mainContent) {
        const adminTabs = `
            <div id="admin-users" class="tab-content">
                <div class="admin-section">
                    <h2>User Management</h2>
                    <div class="admin-controls">
                        <button class="btn btn-primary" onclick="exportUsers()">Export Users</button>
                        <button class="btn btn-secondary" onclick="refreshUsers()">Refresh</button>
                    </div>
                    <div id="usersTable" class="admin-table">
                        <!-- Users will be loaded here -->
                    </div>
                </div>
            </div>

            <div id="admin-applications" class="tab-content">
                <div class="admin-section">
                    <h2>Application Management</h2>
                    <div class="admin-controls">
                        <button class="btn btn-primary" onclick="exportApplications()">Export Applications</button>
                        <button class="btn btn-secondary" onclick="refreshApplications()">Refresh</button>
                    </div>
                    <div id="applicationsTable" class="admin-table">
                        <!-- Applications will be loaded here -->
                    </div>
                </div>
            </div>

            <div id="admin-analytics" class="tab-content">
                <div class="admin-section">
                    <h2>Analytics Dashboard</h2>
                    <div class="analytics-grid">
                        <div class="analytics-card">
                            <h3>Total Users</h3>
                            <p id="totalUsers" class="analytics-number">0</p>
                        </div>
                        <div class="analytics-card">
                            <h3>Total Applications</h3>
                            <p id="totalApplications" class="analytics-number">0</p>
                        </div>
                        <div class="analytics-card">
                            <h3>Active Users</h3>
                            <p id="activeUsers" class="analytics-number">0</p>
                        </div>
                        <div class="analytics-card">
                            <h3>Completion Rate</h3>
                            <p id="completionRate" class="analytics-number">0%</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
        mainContent.insertAdjacentHTML('beforeend', adminTabs);

        // Load admin data
        loadAdminUsers();
        loadAdminApplications();
        loadAdminAnalytics();
        loadAccountsManagement();
        displayAdminAnalytics();
    }
}

function loadAdminUsers() {
    const users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    const usersTable = document.getElementById('usersTable');

    if (usersTable) {
        let html = `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Joined</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
        `;

        users.forEach(user => {
            const joinDate = new Date(user.createdAt).toLocaleDateString();
            html += `
                <tr>
                    <td>${user.firstName} ${user.lastName}</td>
                    <td>${user.email}</td>
                    <td>${user.phone}</td>
                    <td>${joinDate}</td>
                    <td><span class="status ${user.isActive ? 'active' : 'inactive'}">${user.isActive ? 'Active' : 'Inactive'}</span></td>
                    <td>
                        <button class="btn-small" onclick="viewUser('${user.email}')">View</button>
                        <button class="btn-small btn-danger" onclick="deleteUser('${user.email}')">Delete</button>
                    </td>
                </tr>
            `;
        });

        html += `
                </tbody>
            </table>
        `;

        usersTable.innerHTML = html;
    }
}

function loadAdminApplications() {
    const applications = JSON.parse(localStorage.getItem('internshipApplications') || '[]');
    const applicationsTable = document.getElementById('applicationsTable');

    if (applicationsTable) {
        let html = `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Applicant</th>
                        <th>Email</th>
                        <th>Position</th>
                        <th>Submitted</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
        `;

        applications.forEach(app => {
            const submitDate = new Date(app.timestamp).toLocaleDateString();
            html += `
                <tr>
                    <td>${app.personalInfo.fullName}</td>
                    <td>${app.contactInfo.email}</td>
                    <td>${app.internshipPreferences.desiredRole}</td>
                    <td>${submitDate}</td>
                    <td><span class="status pending">Pending</span></td>
                    <td>
                        <button class="btn-small" onclick="viewApplication('${app.timestamp}')">View</button>
                        <button class="btn-small" onclick="downloadApplication('${app.timestamp}')">Download</button>
                    </td>
                </tr>
            `;
        });

        html += `
                </tbody>
            </table>
        `;

        applicationsTable.innerHTML = html;
    }
}

function loadAdminAnalytics() {
    const users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    const applications = JSON.parse(localStorage.getItem('internshipApplications') || '[]');

    document.getElementById('totalUsers').textContent = users.length;
    document.getElementById('totalApplications').textContent = applications.length;
    document.getElementById('activeUsers').textContent = users.filter(u => u.isActive).length;
    document.getElementById('completionRate').textContent = applications.length > 0 ? Math.round((applications.length / users.length) * 100) + '%' : '0%';
}

function exportUsers() {
    const users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    const csv = [
        ['Name', 'Email', 'Phone', 'Joined', 'Status'],
        ...users.map(u => [
            `${u.firstName} ${u.lastName}`,
            u.email,
            u.phone,
            new Date(u.createdAt).toLocaleDateString(),
            u.isActive ? 'Active' : 'Inactive'
        ])
    ].map(row => row.join(',')).join('\n');

    downloadCSV(csv, 'users.csv');
}

function exportApplications() {
    const applications = JSON.parse(localStorage.getItem('internshipApplications') || '[]');
    const csv = [
        ['Name', 'Email', 'Position', 'Submitted', 'Status'],
        ...applications.map(app => [
            app.personalInfo.fullName,
            app.contactInfo.email,
            app.internshipPreferences.desiredRole,
            new Date(app.timestamp).toLocaleDateString(),
            'Pending'
        ])
    ].map(row => row.join(',')).join('\n');

    downloadCSV(csv, 'applications.csv');
}

function downloadCSV(csv, filename) {
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
}

function viewUser(email) {
    const users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    const user = users.find(u => u.email === email);
    if (user) {
        alert(`User Details:\n\nName: ${user.firstName} ${user.lastName}\nEmail: ${user.email}\nPhone: ${user.phone}\nJoined: ${new Date(user.createdAt).toLocaleDateString()}\nStatus: ${user.isActive ? 'Active' : 'Inactive'}`);
    }
}

function deleteUser(email) {
    if (confirm(`Are you sure you want to delete user ${email}?`)) {
        let users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
        users = users.filter(u => u.email !== email);
        localStorage.setItem('registeredUsers', JSON.stringify(users));
        loadAdminUsers();
        loadAdminAnalytics();
    }
}

function viewApplication(timestamp) {
    const applications = JSON.parse(localStorage.getItem('internshipApplications') || '[]');
    const app = applications.find(a => a.timestamp === timestamp);
    if (app) {
        const details = `
Application Details:

Personal Info:
- Name: ${app.personalInfo.fullName}
- DOB: ${app.personalInfo.dob}
- Gender: ${app.personalInfo.gender}
- Nationality: ${app.personalInfo.nationality}

Contact Info:
- Email: ${app.contactInfo.email}
- Phone: ${app.contactInfo.mobilePhone}
- Address: ${app.contactInfo.address}, ${app.contactInfo.city}, ${app.contactInfo.state} ${app.contactInfo.zipcode}

Education:
- Institution: ${app.educationalBackground.institution}
- Degree: ${app.educationalBackground.degree}
- Major: ${app.educationalBackground.major}
- GPA: ${app.educationalBackground.gpa}

Skills: ${app.skills.join(', ')}

Position: ${app.internshipPreferences.desiredRole}
Type: ${app.internshipPreferences.internshipType}
Duration: ${app.internshipPreferences.duration}

Submitted: ${new Date(app.timestamp).toLocaleString()}
        `;
        alert(details);
    }
}

function downloadApplication(timestamp) {
    const applications = JSON.parse(localStorage.getItem('internshipApplications') || '[]');
    const app = applications.find(a => a.timestamp === timestamp);
    if (app) {
        const json = JSON.stringify(app, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `application_${app.personalInfo.fullName.replace(/\s+/g, '_')}.json`;
        a.click();
        window.URL.revokeObjectURL(url);
    }
}

function refreshUsers() {
    loadAdminUsers();
    loadAdminAnalytics();
}

function refreshApplications() {
    loadAdminApplications();
    loadAdminAnalytics();
}

// ============================================
// ENHANCED PORTFOLIO FUNCTIONS
// ============================================

function addProjectModal() {
    // Create modal for adding project
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Add New Project</h3>
                <button class="modal-close" onclick="closeModal()">&times;</button>
            </div>
            <div class="modal-body">
                <form id="projectForm">
                    <div class="form-group">
                        <label for="projectName">Project Name *</label>
                        <input type="text" id="projectName" placeholder="Enter project name" required>
                    </div>

                    <div class="form-group">
                        <label for="projectDescription">Description *</label>
                        <textarea id="projectDescription" placeholder="Describe your project" rows="4" required></textarea>
                    </div>

                    <div class="form-group">
                        <label for="projectTags">Technologies/Skills *</label>
                        <input type="text" id="projectTags" placeholder="e.g., JavaScript, React, Node.js" required>
                        <small class="form-hint">Separate with commas</small>
                    </div>

                    <div class="form-group">
                        <label for="projectUrl">Project URL (Optional)</label>
                        <input type="url" id="projectUrl" placeholder="https://github.com/username/project">
                    </div>

                    <div class="form-group">
                        <label for="projectImage">Project Image (Optional)</label>
                        <input type="file" id="projectImage" accept="image/*">
                        <small class="form-hint">Upload an image or leave blank for default</small>
                    </div>

                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
                        <button type="submit" class="btn btn-primary">Add Project</button>
                    </div>
                </form>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    // Handle form submission
    const form = document.getElementById('projectForm');
    form.addEventListener('submit', function(e) {
        e.preventDefault();

        const projectName = document.getElementById('projectName').value;
        const projectDescription = document.getElementById('projectDescription').value;
        const projectTags = document.getElementById('projectTags').value;
        const projectUrl = document.getElementById('projectUrl').value;
        const projectImage = document.getElementById('projectImage').files[0];

        // Create project object
        const project = {
            id: Date.now(),
            name: projectName,
            description: projectDescription,
            tags: projectTags.split(',').map(tag => tag.trim()),
            url: projectUrl,
            image: 'https://via.placeholder.com/300x200',
            createdAt: new Date().toISOString()
        };

        // Handle image upload (basic implementation)
        if (projectImage) {
            const reader = new FileReader();
            reader.onload = function(e) {
                project.image = e.target.result;
                saveProject(project);
            };
            reader.readAsDataURL(projectImage);
        } else {
            saveProject(project);
        }
    });
}

function saveProject(project) {
    // Get current user
    const currentUser = localStorage.getItem('userEmail');

    // Store project with user association
    let allProjects = JSON.parse(localStorage.getItem('userProjects') || '{}');
    if (!allProjects[currentUser]) {
        allProjects[currentUser] = [];
    }

    allProjects[currentUser].push(project);
    localStorage.setItem('userProjects', JSON.stringify(allProjects));

    // Track user action
    trackUserAction(currentUser, 'Added new portfolio project', 'Portfolio Management');
    
    // Reload portfolio
    loadPortfolio();
    closeModal();
    alert('Project added successfully!');
}

function loadPortfolio() {
    const portfolioGrid = document.getElementById('portfolioGrid');
    if (!portfolioGrid) return;

    const currentUser = localStorage.getItem('userEmail');
    const isAdmin = localStorage.getItem('isAdmin') === 'true';

    let projects = [];

    if (isAdmin) {
        // Admin sees all projects
        const allProjects = JSON.parse(localStorage.getItem('userProjects') || '{}');
        Object.values(allProjects).forEach(userProjects => {
            projects = projects.concat(userProjects);
        });
    } else {
        // Regular user sees only their projects
        const allProjects = JSON.parse(localStorage.getItem('userProjects') || '{}');
        projects = allProjects[currentUser] || [];
    }

    // Clear existing projects (keep default ones if no custom projects)
    if (projects.length > 0) {
        portfolioGrid.innerHTML = '';

        projects.forEach(project => {
            const projectCard = document.createElement('div');
            projectCard.className = 'portfolio-card';
            projectCard.innerHTML = `
                <div class="portfolio-image">
                    <img src="${project.image}" alt="${project.name}">
                </div>
                <div class="portfolio-content">
                    <h3>${project.name}</h3>
                    <p>${project.description}</p>
                    <div class="portfolio-tags">
                        ${project.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                    </div>
                    <div class="portfolio-actions">
                        ${project.url ? `<a href="${project.url}" target="_blank" class="btn-small">View Project</a>` : ''}
                        <button class="btn-small" onclick="editProject(${project.id})">Edit</button>
                        <button class="btn-small btn-danger" onclick="deleteProject(${project.id})">Delete</button>
                    </div>
                </div>
            `;
            portfolioGrid.appendChild(projectCard);
        });
    }
}

function editProject(projectId) {
    const currentUser = localStorage.getItem('userEmail');
    const isAdmin = localStorage.getItem('isAdmin') === 'true';

    let projects, userEmail;

    if (isAdmin) {
        // Find project across all users
        const allProjects = JSON.parse(localStorage.getItem('userProjects') || '{}');
        for (const [email, userProjects] of Object.entries(allProjects)) {
            const project = userProjects.find(p => p.id === projectId);
            if (project) {
                projects = userProjects;
                userEmail = email;
                break;
            }
        }
    } else {
        const allProjects = JSON.parse(localStorage.getItem('userProjects') || '{}');
        projects = allProjects[currentUser] || [];
        userEmail = currentUser;
    }

    const project = projects.find(p => p.id === projectId);
    if (!project) return;

    // Create edit modal
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Edit Project</h3>
                <button class="modal-close" onclick="closeModal()">&times;</button>
            </div>
            <div class="modal-body">
                <form id="editProjectForm">
                    <div class="form-group">
                        <label for="editProjectName">Project Name *</label>
                        <input type="text" id="editProjectName" value="${project.name}" required>
                    </div>

                    <div class="form-group">
                        <label for="editProjectDescription">Description *</label>
                        <textarea id="editProjectDescription" rows="4" required>${project.description}</textarea>
                    </div>

                    <div class="form-group">
                        <label for="editProjectTags">Technologies/Skills *</label>
                        <input type="text" id="editProjectTags" value="${project.tags.join(', ')}" required>
                    </div>

                    <div class="form-group">
                        <label for="editProjectUrl">Project URL (Optional)</label>
                        <input type="url" id="editProjectUrl" value="${project.url || ''}">
                    </div>

                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
                        <button type="submit" class="btn btn-primary">Update Project</button>
                    </div>
                </form>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    // Handle form submission
    const form = document.getElementById('editProjectForm');
    form.addEventListener('submit', function(e) {
        e.preventDefault();

        project.name = document.getElementById('editProjectName').value;
        project.description = document.getElementById('editProjectDescription').value;
        project.tags = document.getElementById('editProjectTags').value.split(',').map(tag => tag.trim());
        project.url = document.getElementById('editProjectUrl').value;

        // Update project
        const projectIndex = projects.findIndex(p => p.id === projectId);
        if (projectIndex !== -1) {
            projects[projectIndex] = project;

            const allProjects = JSON.parse(localStorage.getItem('userProjects') || '{}');
            allProjects[userEmail] = projects;
            localStorage.setItem('userProjects', JSON.stringify(allProjects));
            
            // Track user action
            trackUserAction(userEmail, 'Updated portfolio project', 'Portfolio Management');

            loadPortfolio();
            closeModal();
            alert('Project updated successfully!');
        }
    });
}

function deleteProject(projectId) {
    if (!confirm('Are you sure you want to delete this project?')) return;

    const currentUser = localStorage.getItem('userEmail');
    const isAdmin = localStorage.getItem('isAdmin') === 'true';

    let projects, userEmail;

    if (isAdmin) {
        // Find and delete project across all users
        const allProjects = JSON.parse(localStorage.getItem('userProjects') || '{}');
        for (const [email, userProjects] of Object.entries(allProjects)) {
            const projectIndex = userProjects.findIndex(p => p.id === projectId);
            if (projectIndex !== -1) {
                userProjects.splice(projectIndex, 1);
                allProjects[email] = userProjects;
                localStorage.setItem('userProjects', JSON.stringify(allProjects));
                
                // Track admin action
                trackUserAction('admin', `Deleted project for user ${email}`, 'Admin Portfolio Management');
                break;
            }
        }
    } else {
        const allProjects = JSON.parse(localStorage.getItem('userProjects') || '{}');
        projects = allProjects[currentUser] || [];
        const projectIndex = projects.findIndex(p => p.id === projectId);
        if (projectIndex !== -1) {
            projects.splice(projectIndex, 1);
            allProjects[currentUser] = projects;
            localStorage.setItem('userProjects', JSON.stringify(allProjects));
            
            // Track user action
            trackUserAction(currentUser, 'Deleted portfolio project', 'Portfolio Management');
        }
    }

    loadPortfolio();
}

function closeModal() {
    const modal = document.querySelector('.modal-overlay');
    if (modal) {
        modal.remove();
    }
}

function loadPortfolio() {
    const portfolioGrid = document.getElementById('portfolioGrid');
    const projects = JSON.parse(localStorage.getItem('portfolioProjects') || '[]');
    
    if (projects.length === 0) {
        return; // Keep default projects if no custom projects
    }
    
    // Note: In real implementation, you would append new projects
    // For now, keeping the default ones visible
}

function editProject(projectId) {
    alert('Edit functionality for project ' + projectId);
}

function deleteProject(projectId) {
    if (confirm('Are you sure you want to delete this project?')) {
        let projects = JSON.parse(localStorage.getItem('portfolioProjects') || '[]');
        projects = projects.filter(p => p.id !== projectId);
        localStorage.setItem('portfolioProjects', JSON.stringify(projects));
        loadPortfolio();
    }
}

// ============================================
// PROFILE FUNCTIONS
// ============================================

function toggleProfileMenu() {
    console.log('Profile menu toggled');
}

// ============================================
// LOGOUT FUNCTION
// ============================================

function logout(event) {
    if (event) event.preventDefault();
    
    if (confirm('Are you sure you want to logout?')) {
        // Track logout before clearing session
        const currentUser = localStorage.getItem('userEmail') || 'admin';
        trackUserAction(currentUser, 'user_logout', {});
        
        localStorage.removeItem('userEmail');
        localStorage.removeItem('userName');
        localStorage.removeItem('userPhone');
        localStorage.removeItem('rememberMe');
        window.location.href = 'index.html';
    }
}

// Admin Security and Analytics Functions
// ============================================

function checkAdminAccess() {
    const isAdmin = localStorage.getItem('isAdmin') === 'true';
    if (!isAdmin) {
        // Redirect to login if not admin
        window.location.href = 'index.html';
        return false;
    }
    return true;
}

function trackUserAction(userEmail, action, details = {}) {
    const actions = JSON.parse(localStorage.getItem('userActions') || '[]');
    actions.push({
        userEmail,
        action,
        details,
        timestamp: new Date().toISOString()
    });
    
    // Keep only last 1000 actions to prevent storage bloat
    if (actions.length > 1000) {
        actions.splice(0, actions.length - 1000);
    }
    
    localStorage.setItem('userActions', JSON.stringify(actions));
}

function getUserActionStats() {
    const actions = JSON.parse(localStorage.getItem('userActions') || '[]');
    const accounts = JSON.parse(localStorage.getItem('userAccounts') || '[]');
    
    const stats = {
        totalUsers: accounts.length,
        activeUsers: accounts.filter(acc => acc.status === 'active').length,
        totalActions: actions.length,
        userStats: {}
    };

    // Group actions by user
    actions.forEach(action => {
        if (!stats.userStats[action.userEmail]) {
            stats.userStats[action.userEmail] = {
                totalActions: 0,
                actionsByType: {},
                lastActivity: null
            };
        }
        
        stats.userStats[action.userEmail].totalActions++;
        stats.userStats[action.userEmail].lastActivity = action.timestamp;
        
        if (!stats.userStats[action.userEmail].actionsByType[action.action]) {
            stats.userStats[action.userEmail].actionsByType[action.action] = 0;
        }
        stats.userStats[action.userEmail].actionsByType[action.action]++;
    });

    return stats;
}

function displayAdminAnalytics() {
    const stats = getUserActionStats();
    const accounts = JSON.parse(localStorage.getItem('userAccounts') || '[]');
    
    // Update existing analytics
    const totalUsersEl = document.getElementById('totalUsers');
    const activeUsersEl = document.getElementById('activeUsers');
    const totalApplicationsEl = document.getElementById('totalApplications');
    
    if (totalUsersEl) totalUsersEl.textContent = stats.totalUsers;
    if (activeUsersEl) activeUsersEl.textContent = stats.activeUsers;
    if (totalApplicationsEl) totalApplicationsEl.textContent = stats.totalActions;
    
    // Add user action breakdown
    const analyticsGrid = document.querySelector('.analytics-grid');
    if (analyticsGrid) {
        const actionCard = document.createElement('div');
        actionCard.className = 'analytics-card';
        actionCard.innerHTML = `
            <h3>User Actions</h3>
            <p id="totalActions" class="analytics-number">${stats.totalActions}</p>
        `;
        analyticsGrid.appendChild(actionCard);
    }
}

// Enhanced account card to show user activity
function createAccountCard(account, index) {
    const stats = getUserActionStats();
    const userStats = stats.userStats[account.email] || { totalActions: 0, lastActivity: null };
    
    const card = document.createElement('div');
    card.className = 'account-card';

    const assignmentsCount = account.assignments ? account.assignments.length : 0;
    const testsCount = account.tests ? account.tests.length : 0;
    const completedAssignments = account.assignments ? account.assignments.filter(a => a.status === 'completed').length : 0;
    const passedTests = account.tests ? account.tests.filter(t => t.status === 'passed').length : 0;

    const lastActivity = userStats.lastActivity ? new Date(userStats.lastActivity).toLocaleDateString() : 'Never';

    card.innerHTML = `
        <div class="account-header">
            <div>
                <h3 class="account-name">${account.firstName} ${account.lastName}</h3>
                <p class="account-email">${account.email}</p>
            </div>
            <span class="account-status ${account.status || 'active'}">${account.status || 'active'}</span>
        </div>

        <div class="account-details">
            <div class="account-detail">
                <span class="account-detail-label">Role:</span>
                <span class="account-detail-value">${account.role || 'Student'}</span>
            </div>
            <div class="account-detail">
                <span class="account-detail-label">Phone:</span>
                <span class="account-detail-value">${account.phone || 'Not provided'}</span>
            </div>
            <div class="account-detail">
                <span class="account-detail-label">Selection:</span>
                <span class="account-detail-value">${account.selectionStatus || 'Not selected'}</span>
            </div>
            <div class="account-detail">
                <span class="account-detail-label">Actions:</span>
                <span class="account-detail-value">${userStats.totalActions}</span>
            </div>
            <div class="account-detail">
                <span class="account-detail-label">Last Activity:</span>
                <span class="account-detail-value">${lastActivity}</span>
            </div>
        </div>

        <div class="account-blocks">
            ${assignmentsCount > 0 ? `
            <div class="account-block">
                <div class="account-block-title">📝 Assignments</div>
                <div class="account-block-content">
                    ${assignmentsCount} total, ${completedAssignments} completed
                </div>
            </div>
            ` : ''}
            ${testsCount > 0 ? `
            <div class="account-block">
                <div class="account-block-title">📋 Tests</div>
                <div class="account-block-content">
                    ${testsCount} total, ${passedTests} passed
                </div>
            </div>
            ` : ''}
            ${account.tags && account.tags.length > 0 ? `
            <div class="account-block">
                <div class="account-block-title">🏷️ Tags</div>
                <div class="account-block-content">
                    ${account.tags.join(', ')}
                </div>
            </div>
            ` : ''}
            ${userStats.totalActions > 0 ? `
            <div class="account-block">
                <div class="account-block-title">📊 Activity Summary</div>
                <div class="account-block-content">
                    ${Object.entries(userStats.actionsByType || {}).map(([action, count]) => `${action}: ${count}`).join(', ')}
                </div>
            </div>
            ` : ''}
        </div>

        <div class="account-actions">
            <button class="btn btn-secondary btn-small" onclick="viewUserDetails('${account.email}')">View Details</button>
            <button class="btn btn-secondary btn-small" onclick="editAccount(${index})">Edit</button>
            <button class="btn btn-danger btn-small" onclick="deleteAccount(${index})">Delete</button>
        </div>
    `;

    return card;
}

function viewUserDetails(userEmail) {
    const actions = JSON.parse(localStorage.getItem('userActions') || '[]');
    const userActions = actions.filter(action => action.userEmail === userEmail);
    
    let detailsHtml = `<h3>User Activity Details: ${userEmail}</h3>`;
    detailsHtml += '<div style="max-height: 400px; overflow-y: auto;">';
    
    if (userActions.length === 0) {
        detailsHtml += '<p>No activity recorded for this user.</p>';
    } else {
        userActions.reverse().forEach(action => {
            const time = new Date(action.timestamp).toLocaleString();
            detailsHtml += `
                <div style="border: 1px solid #ddd; padding: 10px; margin: 5px 0; border-radius: 5px;">
                    <strong>${action.action}</strong> - ${time}
                    ${action.details ? `<br><small>${JSON.stringify(action.details)}</small>` : ''}
                </div>
            `;
        });
    }
    
    detailsHtml += '</div>';
    
    // Create modal to show details
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 600px;">
            <div class="modal-header">
                <h3>User Activity Details</h3>
                <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">&times;</button>
            </div>
            <div class="modal-body">
                ${detailsHtml}
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    modal.style.display = 'flex';
}

function loadAccountsManagement() {
    const accountsGrid = document.getElementById('accountsGrid');
    if (!accountsGrid) return;

    // Get all user accounts
    const accounts = JSON.parse(localStorage.getItem('userAccounts') || '[]');

    accountsGrid.innerHTML = '';

    if (accounts.length === 0) {
        accountsGrid.innerHTML = `
            <div class="empty-state">
                <h3>No Accounts Created</h3>
                <p>Create your first account to get started with managing user profiles.</p>
                <button class="btn btn-primary" onclick="openCreateAccountModal()">Create First Account</button>
            </div>
        `;
        return;
    }

    accounts.forEach((account, index) => {
        const accountCard = createAccountCard(account, index);
        accountsGrid.appendChild(accountCard);
    });
}

function createAccountCard(account, index) {
    const card = document.createElement('div');
    card.className = 'account-card';

    const assignmentsCount = account.assignments ? account.assignments.length : 0;
    const testsCount = account.tests ? account.tests.length : 0;
    const completedAssignments = account.assignments ? account.assignments.filter(a => a.status === 'completed').length : 0;
    const passedTests = account.tests ? account.tests.filter(t => t.status === 'passed').length : 0;

    card.innerHTML = `
        <div class="account-header">
            <div>
                <h3 class="account-name">${account.firstName} ${account.lastName}</h3>
                <p class="account-email">${account.email}</p>
            </div>
            <span class="account-status ${account.status || 'active'}">${account.status || 'active'}</span>
        </div>

        <div class="account-details">
            <div class="account-detail">
                <span class="account-detail-label">Role:</span>
                <span class="account-detail-value">${account.role || 'Student'}</span>
            </div>
            <div class="account-detail">
                <span class="account-detail-label">Phone:</span>
                <span class="account-detail-value">${account.phone || 'Not provided'}</span>
            </div>
            <div class="account-detail">
                <span class="account-detail-label">Selection:</span>
                <span class="account-detail-value">${account.selectionStatus || 'Not selected'}</span>
            </div>
        </div>

        <div class="account-blocks">
            <div class="account-block">
                <div class="account-block-title">📝 Assignments</div>
                <div class="account-block-content">
                    ${assignmentsCount} total, ${completedAssignments} completed
                </div>
            </div>
            <div class="account-block">
                <div class="account-block-title">📋 Tests</div>
                <div class="account-block-content">
                    ${testsCount} total, ${passedTests} passed
                </div>
            </div>
            ${account.tags ? `
            <div class="account-block">
                <div class="account-block-title">🏷️ Tags</div>
                <div class="account-block-content">
                    ${account.tags.join(', ')}
                </div>
            </div>
            ` : ''}
        </div>

        <div class="account-actions">
            <button class="btn btn-secondary btn-small" onclick="editAccount(${index})">Edit</button>
            <button class="btn btn-danger btn-small" onclick="deleteAccount(${index})">Delete</button>
        </div>
    `;

    return card;
}

function openCreateAccountModal() {
    document.getElementById('accountModalTitle').textContent = 'Create New Account';
    document.getElementById('accountForm').reset();
    
    // Clear existing assignments and tests - NO DEFAULT ITEMS
    document.getElementById('assignmentsContainer').innerHTML = '';
    document.getElementById('testsContainer').innerHTML = '';
    
    // Remove any edit index
    document.getElementById('accountForm').removeAttribute('data-edit-index');

    // NO DEFAULT ASSIGNMENT/TEST ADDED - User must explicitly add them

    document.getElementById('accountModal').style.display = 'flex';
}

function closeAccountModal() {
    document.getElementById('accountModal').style.display = 'none';
}

function addAssignment() {
    const container = document.getElementById('assignmentsContainer');
    const assignmentItem = document.createElement('div');
    assignmentItem.className = 'assignment-item';
    assignmentItem.innerHTML = `
        <div class="form-row">
            <div class="form-group">
                <label>Assignment Title</label>
                <input type="text" placeholder="Enter assignment title">
            </div>
            <div class="form-group">
                <label>Due Date</label>
                <input type="date">
            </div>
            <div class="form-group">
                <label>Status</label>
                <select>
                    <option value="pending">Pending</option>
                    <option value="completed">Completed</option>
                    <option value="overdue">Overdue</option>
                </select>
            </div>
            <button type="button" class="btn-small btn-danger" onclick="removeAssignment(this)">Remove</button>
        </div>
    `;
    container.appendChild(assignmentItem);
}

function removeAssignment(button) {
    button.closest('.assignment-item').remove();
}

function addTest() {
    const container = document.getElementById('testsContainer');
    const testItem = document.createElement('div');
    testItem.className = 'test-item';
    testItem.innerHTML = `
        <div class="form-row">
            <div class="form-group">
                <label>Test Name</label>
                <input type="text" placeholder="Enter test name">
            </div>
            <div class="form-group">
                <label>Test Date</label>
                <input type="date">
            </div>
            <div class="form-group">
                <label>Score</label>
                <input type="number" placeholder="0-100" min="0" max="100">
            </div>
            <div class="form-group">
                <label>Status</label>
                <select>
                    <option value="scheduled">Scheduled</option>
                    <option value="completed">Completed</option>
                    <option value="passed">Passed</option>
                    <option value="failed">Failed</option>
                </select>
            </div>
            <button type="button" class="btn-small btn-danger" onclick="removeTest(this)">Remove</button>
        </div>
    `;
    container.appendChild(testItem);
}

function removeTest(button) {
    button.closest('.test-item').remove();
}

function editAccount(index) {
    const accounts = JSON.parse(localStorage.getItem('userAccounts') || '[]');
    const account = accounts[index];

    if (!account) return;

    // Populate form
    document.getElementById('accountFirstName').value = account.firstName || '';
    document.getElementById('accountLastName').value = account.lastName || '';
    document.getElementById('accountEmail').value = account.email || '';
    document.getElementById('accountPhone').value = account.phone || '';
    document.getElementById('accountStatus').value = account.status || 'active';
    document.getElementById('accountRole').value = account.role || 'student';
    document.getElementById('selectionStatus').value = account.selectionStatus || 'not_selected';
    document.getElementById('selectionDate').value = account.selectionDate || '';
    document.getElementById('selectionNotes').value = account.selectionNotes || '';
    document.getElementById('accountNotes').value = account.notes || '';
    document.getElementById('accountTags').value = account.tags ? account.tags.join(', ') : '';

    // Clear and populate assignments
    document.getElementById('assignmentsContainer').innerHTML = '';
    if (account.assignments && account.assignments.length > 0) {
        account.assignments.forEach(assignment => {
            addAssignment();
            const items = document.querySelectorAll('.assignment-item');
            const lastItem = items[items.length - 1];
            lastItem.querySelector('input[placeholder="Enter assignment title"]').value = assignment.title || '';
            lastItem.querySelector('input[type="date"]').value = assignment.dueDate || '';
            lastItem.querySelector('select').value = assignment.status || 'pending';
        });
    } else {
        addAssignment();
    }

    // Clear and populate tests
    document.getElementById('testsContainer').innerHTML = '';
    if (account.tests && account.tests.length > 0) {
        account.tests.forEach(test => {
            addTest();
            const items = document.querySelectorAll('.test-item');
            const lastItem = items[items.length - 1];
            lastItem.querySelector('input[placeholder="Enter test name"]').value = test.name || '';
            lastItem.querySelector('input[type="date"]').value = test.date || '';
            lastItem.querySelector('input[type="number"]').value = test.score || '';
            lastItem.querySelector('select').value = test.status || 'scheduled';
        });
    } else {
        addTest();
    }

    document.getElementById('accountModalTitle').textContent = 'Edit Account';
    document.getElementById('accountModal').style.display = 'flex';

    // Store editing index
    document.getElementById('accountForm').setAttribute('data-edit-index', index);
}

function deleteAccount(index) {
    if (!confirm('Are you sure you want to delete this account? This action cannot be undone.')) {
        return;
    }

    const accounts = JSON.parse(localStorage.getItem('userAccounts') || '[]');
    const accountToDelete = accounts[index];
    
    accounts.splice(index, 1);
    localStorage.setItem('userAccounts', JSON.stringify(accounts));
    
    // Track admin action
    trackUserAction('admin', `Deleted account for ${accountToDelete.email}`, 'Account Management');

    loadAccountsManagement();
    alert('Account deleted successfully!');
}

// Account Form Submission
document.addEventListener('DOMContentLoaded', function() {
    const accountForm = document.getElementById('accountForm');
    if (accountForm) {
        accountForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const firstName = document.getElementById('accountFirstName').value.trim();
            const lastName = document.getElementById('accountLastName').value.trim();
            const email = document.getElementById('accountEmail').value.trim();
            const phone = document.getElementById('accountPhone').value.trim();
            const status = document.getElementById('accountStatus').value;
            const role = document.getElementById('accountRole').value;
            const selectionStatus = document.getElementById('selectionStatus').value;
            const selectionDate = document.getElementById('selectionDate').value;
            const selectionNotes = document.getElementById('selectionNotes').value.trim();
            const notes = document.getElementById('accountNotes').value.trim();
            const tagsInput = document.getElementById('accountTags').value.trim();

            // Validation
            let isValid = true;
            if (!firstName) {
                alert('First name is required');
                isValid = false;
            }
            if (!lastName) {
                alert('Last name is required');
                isValid = false;
            }
            if (!email) {
                alert('Email is required');
                isValid = false;
            } else if (!validateEmail(email)) {
                alert('Please enter a valid email address');
                isValid = false;
            }

            if (!isValid) return;

            // Collect assignments
            const assignments = [];
            document.querySelectorAll('.assignment-item').forEach(item => {
                const title = item.querySelector('input[placeholder="Enter assignment title"]').value.trim();
                const dueDate = item.querySelector('input[type="date"]').value;
                const status = item.querySelector('select').value;

                if (title) {
                    assignments.push({
                        title,
                        dueDate,
                        status
                    });
                }
            });

            // Collect tests
            const tests = [];
            document.querySelectorAll('.test-item').forEach(item => {
                const name = item.querySelector('input[placeholder="Enter test name"]').value.trim();
                const date = item.querySelector('input[type="date"]').value;
                const score = item.querySelector('input[type="number"]').value;
                const status = item.querySelector('select').value;

                if (name) {
                    tests.push({
                        name,
                        date,
                        score: score ? parseInt(score) : null,
                        status
                    });
                }
            });

            // Parse tags
            const tags = tagsInput ? tagsInput.split(',').map(tag => tag.trim()).filter(tag => tag) : [];

            const account = {
                firstName,
                lastName,
                email,
                phone,
                status,
                role,
                selectionStatus,
                selectionDate,
                selectionNotes,
                notes,
                tags,
                assignments: assignments.length > 0 ? assignments : [],
                tests: tests.length > 0 ? tests : [],
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            // Get existing accounts
            let accounts = JSON.parse(localStorage.getItem('userAccounts') || '[]');
            const editIndex = accountForm.getAttribute('data-edit-index');

            if (editIndex !== null) {
                // Update existing account
                accounts[editIndex] = { ...accounts[editIndex], ...account };
                accountForm.removeAttribute('data-edit-index');
                
                // Track admin action
                trackUserAction('admin', `Updated account for ${email}`, 'Account Management');
                alert('Account updated successfully!');
            } else {
                // Check for duplicate email
                const existingAccount = accounts.find(acc => acc.email === email);
                if (existingAccount) {
                    alert('An account with this email already exists!');
                    return;
                }

                // Add new account
                accounts.push(account);
                
                // Track admin action
                trackUserAction('admin', `Created new account for ${email}`, 'Account Management');
                alert('Account created successfully!');
            }

            // Save accounts
            localStorage.setItem('userAccounts', JSON.stringify(accounts));

            // Close modal and reload
            closeAccountModal();
            loadAccountsManagement();
        });
    }
});

function toggleAdminAccountCreation(event) {
    if (event) event.preventDefault();
    
    const creationBlock = document.getElementById('adminAccountCreation');
    const isVisible = creationBlock.style.display !== 'none';
    
    if (isVisible) {
        creationBlock.style.display = 'none';
    } else {
        creationBlock.style.display = 'block';
    }
}

// Admin Quick Account Creation
document.addEventListener('DOMContentLoaded', function() {
    const adminQuickAccountForm = document.getElementById('adminQuickAccountForm');
    if (adminQuickAccountForm) {
        adminQuickAccountForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const firstName = document.getElementById('quickFirstName').value.trim();
            const lastName = document.getElementById('quickLastName').value.trim();
            const email = document.getElementById('quickEmail').value.trim();
            const role = document.getElementById('quickRole').value;
            const status = document.getElementById('quickStatus').value;

            // Validation
            if (!firstName || !lastName || !email) {
                alert('Please fill in all required fields');
                return;
            }

            if (!validateEmail(email)) {
                alert('Please enter a valid email address');
                return;
            }

            // Check for duplicate email
            const accounts = JSON.parse(localStorage.getItem('userAccounts') || '[]');
            const existingAccount = accounts.find(acc => acc.email === email);
            if (existingAccount) {
                alert('An account with this email already exists!');
                return;
            }

            // Create account with NO default blocks - completely clean
            const account = {
                firstName,
                lastName,
                email,
                phone: '',
                status,
                role,
                selectionStatus: 'not_selected',
                selectionDate: '',
                selectionNotes: '',
                notes: '',
                tags: [],
                assignments: [], // EMPTY - user must create
                tests: [], // EMPTY - user must create
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                createdBy: 'admin' // Track that this was created by admin
            };

            // Save account
            accounts.push(account);
            localStorage.setItem('userAccounts', JSON.stringify(accounts));

            // Track admin action
            trackUserAction('admin', `Created quick account for ${email}`, 'Account Management');

            // Reset form
            adminQuickAccountForm.reset();

            // Show success message
            alert(`Account created successfully for ${firstName} ${lastName}!`);

            // Optionally hide the creation block
            document.getElementById('adminAccountCreation').style.display = 'none';
        });
    }
});

// Allow enter key to add skills
document.addEventListener('DOMContentLoaded', function() {
    const skillsInput = document.getElementById('skillsInput');
    if (skillsInput) {
        skillsInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                addSkill();
            }
        });
    }
});

// Format phone number
function formatPhoneNumber(phone) {
    const cleaned = phone.replace(/\D/g, '');
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
    if (match) {
        return '(' + match[1] + ') ' + match[2] + '-' + match[3];
    }
    return phone;
}

// Show notification (for future use)
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Format date
function formatDate(date) {
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}
