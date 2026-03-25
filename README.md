# InternHub - Internship Application Platform

A modern, feature-rich web application for managing internship applications with an advanced UI design, login/signup system, and portfolio showcase.

## 📁 Project Structure

```
AIML/
├── index.html          # Login/Signup Page
├── dashboard.html      # Main Application Dashboard
├── styles.css          # CSS Styling (Advanced UI Design)
├── script.js           # JavaScript Functionality
└── README.md           # This file
```

## 🚀 Features

### 1. **Enhanced Authentication System**
   - User Registration (Signup) with strong password requirements
   - User Login with email uniqueness validation
   - Admin Login (separate system for site owners)
   - Remember Me functionality
   - Password visibility toggle
   - Real-time password strength indicator
   - Email validation and uniqueness checking
   - Form error handling and security feedback

### 2. **Admin Dashboard** (Site Owner Only)
   - Separate admin login with dedicated credentials
   - User management: View all registered users
   - Application management: Review all submitted applications
   - **Accounts Management**: Create, edit, and manage detailed user accounts
   - Analytics dashboard with key metrics
   - Data export capabilities
   - Admin-specific UI with dark theme

### 4. **Advanced Accounts System** (Admin Only)
   - **Create Custom Accounts**: No pre-filled garbage data - everything user-created
   - **Assignment Tracking**: Add, edit, and track assignments with due dates and status
   - **Test Management**: Record test scores, dates, and pass/fail status
   - **Selection Process**: Track candidate selection status and notes
   - **Role Management**: Assign roles (Student, Intern, Applicant)
   - **Tagging System**: Add custom tags for organization
   - **Status Tracking**: Active/Inactive/Pending account statuses

### 3. **Application Form**
   The internship application form is divided into 9 organized blocks:
   
   1. **👤 Personal Information**
      - Full Name, Date of Birth, Gender, Nationality
   
   2. **📞 Contact Information**
      - Email, Phone, Address, City, State, Zip Code
   
   3. **🎓 Educational Background**
      - Institution, Degree, Major, GPA, Graduation Date
   
   4. **💻 Skills & Competencies**
      - Technical Skills (with add/remove functionality)
      - Languages
      - Certifications/Awards
   
   5. **🏢 Professional Experience**
      - Previous Role, Company, Duration, Experience Description
   
   6. **🎯 Internship Preferences**
      - Desired Position, Type, Start Date, Duration, Industries
   
   7. **📎 Documents & Files**
      - Resume/CV Upload, Cover Letter, Additional Documents
   
   8. **✍️ Questions & Motivation**
      - Why you want the internship, Key achievements, Additional info
   
   9. **✓ Agreement & Submission**
      - Data processing agreement, Terms confirmation, Submit/Draft Save

### 3. **Dashboard Features**
   - Overview statistics (Applications, Completed, Pending, Success Rate)
   - Tab-based navigation
   - Responsive sidebar menu
   - Quick access to different sections

### 4. **Enhanced Portfolio Section**
   - Display your projects in a responsive grid
   - Add new projects with modal interface:
     - Project title and description
     - Technology tags (comma-separated)
     - Project image upload
     - Project link (GitHub, live demo, etc.)
   - Edit existing projects with pre-filled forms
   - Delete projects with confirmation
   - User-specific project storage
   - Project showcase with hover effects and animations

### 5. **Profile Management**
   - View profile information
   - Display name and role
   - Profile strength indicator
   - Application statistics
   - Edit profile option

### 6. **Advanced UI Design**
   - Modern gradient backgrounds
   - Smooth animations and transitions
   - Responsive design (Desktop, Tablet, Mobile)
   - Professional color scheme
   - Interactive components
   - Hover effects and visual feedback

## 🎨 Design Highlights

### Color Scheme
- **Primary**: Indigo (#6366f1)
- **Secondary**: Pink (#ec4899)
- **Success**: Green (#10b981)
- **Danger**: Red (#ef4444)
- **Background**: Light Slate (#f8fafc)

### Interactive Elements
- Gradient buttons with hover effects
- Smooth transitions on all interactive elements
- Cards with shadow effects and hover states
- Progress indicators on form blocks
- Animated form inputs with focus states

## 💾 Local Storage Features

The application uses browser localStorage to persist data:

### Stored Data
```javascript
// User Authentication
- userEmail              // User's email address
- userName              // User's display name
- userPhone             // User's phone number
- rememberMe            // Remember login preference

// Application Data
- internshipApplications // All submitted applications
- internshipApplicationDraft // Current draft

// Portfolio Data
- portfolioProjects     // User-specific portfolio projects

// Admin Data (Admin Only)
- adminUsers           // All registered users (admin view)
- adminApplications    // All applications across users (admin view)
- adminAnalytics       // Analytics data (admin view)
- userAccounts         // Detailed admin-created user accounts with assignments, tests, selections
```

## 🔧 How to Use

### 1. **Getting Started**
   - Open `index.html` in your web browser
   - The login/signup page will load

### 2. **Admin Login** (Site Owner)
   - Click "Admin Login" button on the main page
   - Enter admin credentials:
     - Email: admin@internhub.com
     - Password: admin123
   - Access admin dashboard with user management and analytics

### 3. **Create Account** (Regular User)
   - Click "Sign Up" link
   - Fill in all required information:
     - First Name, Last Name
     - Email (must be unique)
     - Phone
     - Password (follow strength requirements)
   - Confirm password
   - Agree to terms
   - Click "Create Account"

### 3. **Login**
   - Enter your email and password
   - Optionally check "Remember me"
   - Click "Sign In"

### 4. **Fill Application**
   - Navigate to "Application" tab
   - Fill out all sections with your information
   - Add skills using the "Add Skill" button
   - Upload resume and other documents
   - Click "Save as Draft" to save progress
   - Click "Submit Application" to finalize

### 5. **Manage Portfolio**
   - Go to "Portfolio" tab
   - Click "Add Project" button
   - Follow the prompts to add project details
   - View, edit, or delete your projects

### 6. **View Profile**
   - Go to "Profile" tab
   - View your profile information
   - See application statistics

### 7. **Admin Dashboard** (Admin Only)
   - Access separate admin interface
   - View all registered users with their details
   - Review all submitted applications across all users
   - **Manage Accounts**: Create detailed user accounts with assignments, tests, and selections
   - View analytics and key metrics
   - Export data for further analysis

### 8. **Accounts Management** (Admin Only)
   - Go to "Accounts" tab in admin dashboard
   - Click "Create Account" to add new user profiles
   - Fill in basic information (name, email, phone, role, status)
   - Add assignments with titles, due dates, and completion status
   - Record test results with scores and pass/fail status
   - Track selection process with status and notes
   - Add custom tags for organization
   - Edit or delete accounts as needed

## 📱 Responsive Design

The application is fully responsive and works on:
- ✅ Desktop (1024px+)
- ✅ Tablet (768px - 1023px)
- ✅ Mobile (below 768px)

### Mobile Features
- Collapsible sidebar
- Touch-friendly buttons and inputs
- Optimized form layout
- Readable text sizes

## 🎯 Form Validation

### Validation Rules

**Login Form:**
- Email: Valid email format required
- Password: At least 8 characters

**Admin Login Form:**
- Email: Must be admin@internhub.com
- Password: Must be admin123

**Signup Form:**
- Names: Minimum 2 characters
- Email: Valid email format + must be unique
- Phone: Minimum 10 digits
- Password: Strong password requirements:
  - At least 8 characters
  - At least one uppercase letter
  - At least one lowercase letter
  - At least one number
  - At least one special character
- Passwords must match
- Terms agreement required

**Application Form:**
- All fields marked with * are required
- Email: Valid format
- Phone: Valid format
- GPA: 0-4.0 range
- Dates: Valid date format
- File uploads: PDF, DOC, DOCX, JPG, PNG only

## 🎯 Key Interactions

### Skills Management
```javascript
1. Type a skill in the input field
2. Click "Add Skill" or press Enter
3. Skill appears as a tag
4. Click × on the tag to remove
```

### Form Saving
```javascript
- Draft Save: Saves current progress without submitting
- Submit: Finalizes application (can't edit after submission)
- Clear Form: Resets all fields
```

### Navigation
- Click sidebar items to switch tabs
- Active tab is highlighted
- Sidebar collapses on mobile devices

## 🔐 Security Notes

For production use, implement these security measures:
- Move logic to a backend server
- Use HTTPS for all connections
- Implement proper authentication (OAuth, JWT)
- Validate all inputs on the server
- Store passwords securely (hash with bcrypt)
- Implement rate limiting
- Add CSRF protection
- Use secure session management

## 📊 Data Collection

The application collects:
- Personal identification information
- Contact details
- Educational history
- Skills and competencies
- Previous work experience
- Career preferences
- Documents and files
- Portfolio projects

## ⚠️ Browser Compatibility

- Chrome (Latest)
- Firefox (Latest)
- Safari (Latest)
- Edge (Latest)

Note: Requires JavaScript enabled and localStorage support

## 🚀 Future Enhancements

Potential features to add:
- Email verification
- Password reset functionality
- Backend API integration
- Database storage
- Admin dashboard
- Application tracking system
- Email notifications
- Interview scheduling
- Messaging system
- Analytics and reporting

## 📝 License

This project is open source and available for educational purposes.

## 💡 Tips

1. **Fill Progressively**: Complete one section at a time
2. **Save Drafts**: Use save draft frequently to avoid data loss
3. **Add Skills**: Build a comprehensive skill set for better matches
4. **Portfolio**: Showcase your best projects
5. **Keep Updated**: Update your profile and portfolio regularly

## ❓ Troubleshooting

### Form data not saving?
- Check if localStorage is enabled in browser settings
- Try clearing browser cache
- Check browser console for errors (F12)

### Login not working?
- Ensure you've signed up first
- Check email and password accuracy
- Verify caps lock is off

### Files not uploading?
- Check file size (max 5MB for resume)
- Use supported formats (PDF, DOC, DOCX, JPG, PNG)
- Ensure browser allows file uploads

---

**Made with ❤️ for aspiring interns**

For questions or issues, please check the code comments or contact the development team.
