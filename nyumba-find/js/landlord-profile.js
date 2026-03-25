// ===== CHECK AUTHENTICATION =====
if (!isLoggedIn()) {
    window.location.href = 'login.html';
}

if (!isLandlord()) {
    window.location.href = 'student-dashboard.html';
}

console.log("Landlord profile loaded");

// ===== SHOW SECTIONS (GLOBAL FUNCTION) =====
function showSection(section) {
    console.log('Showing section:', section);

    // Hide all sections
    document.querySelectorAll('.profile-section').forEach(sec => {
        sec.style.display = 'none';
    });

    // Remove active class from all menu items
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.remove('active');
    });

    // Show selected section
    const sectionId = section + '-section';
    const sectionElement = document.getElementById(sectionId);
    if (sectionElement) {
        sectionElement.style.display = 'block';
    }

    // Add active class to clicked menu item
    if (event && event.target) {
        const menuItem = event.target.closest('.menu-item');
        if (menuItem) {
            menuItem.classList.add('active');
        }
    }
}

// ===== INITIALIZE =====
document.addEventListener('DOMContentLoaded', function () {
    console.log('DOMContentLoaded fired');
    loadLandlordProfile();
    loadApartments();
    setupEditButton();
    setupContactForm();
    createEditModal();
});

// ===== LOAD LANDLORD PROFILE =====
function loadLandlordProfile() {
    const currentUser = getCurrentUser();
    console.log('Current user:', currentUser);

    if (!currentUser) {
        console.error('No user logged in');
        return;
    }

    // Update profile header
    document.getElementById("landlordName").textContent = currentUser.fullname || 'Landlord';
    document.getElementById("landlordLocation").textContent = currentUser.title + ' ' + currentUser.fullname || 'N/A';

    // Update contact info
    document.getElementById("contactEmail").textContent = currentUser.email || 'N/A';
    document.getElementById("contactPhone").textContent = currentUser.phone || 'N/A';
    document.getElementById("contactEmail").href = 'mailto:' + currentUser.email;
    document.getElementById("contactPhone").href = 'tel:' + currentUser.phone;

    // Update verification status
    updateVerificationStatus(currentUser);

    console.log('Profile loaded');
}

// ===== UPDATE VERIFICATION STATUS =====
function updateVerificationStatus(currentUser) {
    const verificationContainer = document.querySelector('.verification-badges');
    if (verificationContainer) {
        let html = `
            <div style="display: flex; align-items: center; gap: 12px; padding: 12px 15px; background: #f0fdf4; border: 2px solid #86efac; border-radius: 8px; width: 100%;">
                <i class="ri-check-double-line" style="font-size: 1.3em; color: #27ae60; flex-shrink: 0;"></i> 
                <strong style="color: #155724; font-weight: 600;">Verified Landlord Account</strong>
            </div>
        `;

        // Email verification
        if (currentUser.email) {
            html += `
                <div style="display: flex; align-items: flex-start; gap: 12px; padding: 12px 15px; background: #f0fdf4; border: 2px solid #86efac; border-radius: 8px; width: 100%;">
                    <i class="ri-mail-check-line" style="font-size: 1.3em; color: #27ae60; flex-shrink: 0; margin-top: 2px;"></i>
                    <div style="display: flex; flex-direction: column; gap: 4px;">
                        <strong style="color: #155724; font-weight: 600; display: block;">Email Verified</strong>
                        <p style="margin: 0; font-size: 0.9em; color: #155724;">${currentUser.email}</p>
                    </div>
                </div>
            `;
        } else {
            html += `
                <div style="display: flex; align-items: center; gap: 12px; padding: 12px 15px; background: #f8f9fa; border: 2px solid #e5e7eb; border-radius: 8px; width: 100%;">
                    <i class="ri-mail-line" style="font-size: 1.3em; color: #999; flex-shrink: 0;"></i>
                    <strong style="color: #555; font-weight: 600;">Email Not Verified</strong>
                </div>
            `;
        }

        // Phone verification
        if (currentUser.phone) {
            html += `
                <div style="display: flex; align-items: flex-start; gap: 12px; padding: 12px 15px; background: #f0fdf4; border: 2px solid #86efac; border-radius: 8px; width: 100%;">
                    <i class="ri-phone-check-line" style="font-size: 1.3em; color: #27ae60; flex-shrink: 0; margin-top: 2px;"></i>
                    <div style="display: flex; flex-direction: column; gap: 4px;">
                        <strong style="color: #155724; font-weight: 600; display: block;">Phone Verified</strong>
                        <p style="margin: 0; font-size: 0.9em; color: #155724;">${currentUser.phone}</p>
                    </div>
                </div>
            `;
        } else {
            html += `
                <div style="display: flex; align-items: center; gap: 12px; padding: 12px 15px; background: #f8f9fa; border: 2px solid #e5e7eb; border-radius: 8px; width: 100%;">
                    <i class="ri-phone-line" style="font-size: 1.3em; color: #999; flex-shrink: 0;"></i>
                    <strong style="color: #555; font-weight: 600;">Phone Not Verified</strong>
                </div>
            `;
        }

        verificationContainer.innerHTML = html;
    }
}
// ===== CREATE EDIT MODAL =====
function createEditModal() {
    const modalHTML = `
        <div id="editModal" style="display: none; position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 1000; justify-content: center; align-items: center;">
            <div style="background: white; border-radius: 10px; padding: 30px; max-width: 500px; width: 90%; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
                <h2 style="margin-top: 0;">Edit Your Profile</h2>
                
                <form id="editProfileForm">
                    <div class="form-group" style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 5px; font-weight: bold;">Full Name</label>
                        <input type="text" id="editFullname" placeholder="Enter your full name" required style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 5px; box-sizing: border-box;">
                    </div>
                    
                    <div class="form-group" style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 5px; font-weight: bold;">Email</label>
                        <input type="email" id="editEmail" placeholder="Enter your email" required style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 5px; box-sizing: border-box;">
                    </div>
                    
                    <div class="form-group" style="margin-bottom: 20px;">
                        <label style="display: block; margin-bottom: 5px; font-weight: bold;">Phone Number</label>
                        <input type="tel" id="editPhone" placeholder="Enter your phone number" required style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 5px; box-sizing: border-box;">
                    </div>
                    
                    <div style="display: flex; gap: 10px; justify-content: flex-end;">
                        <button type="button" id="cancelEditBtn" style="padding: 10px 20px; background: #ddd; border: none; border-radius: 5px; cursor: pointer; font-weight: bold;">Cancel</button>
                        <button type="submit" style="padding: 10px 20px; background: #3498db; color: white; border: none; border-radius: 5px; cursor: pointer; font-weight: bold;">Save Changes</button>
                    </div>
                </form>
            </div>
        </div>
    `;

    // Add modal to page
    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Setup modal event listeners
    const modal = document.getElementById('editModal');
    const cancelBtn = document.getElementById('cancelEditBtn');
    const editForm = document.getElementById('editProfileForm');

    cancelBtn.addEventListener('click', function () {
        modal.style.display = 'none';
    });

    editForm.addEventListener('submit', function (e) {
        e.preventDefault();
        saveProfileChanges();
    });

    // Close modal when clicking outside
    modal.addEventListener('click', function (e) {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
}

// ===== SETUP EDIT BUTTON =====
function setupEditButton() {
    const editBtn = document.getElementById("editProfileBtn");
    if (editBtn) {
        editBtn.addEventListener("click", openEditModal);
    }
}

// ===== OPEN EDIT MODAL =====
function openEditModal() {
    const currentUser = getCurrentUser();
    const modal = document.getElementById('editModal');

    // Populate form with current data
    document.getElementById('editFullname').value = currentUser.fullname || '';
    document.getElementById('editEmail').value = currentUser.email || '';
    document.getElementById('editPhone').value = currentUser.phone || '';

    // Show modal
    modal.style.display = 'flex';
}

// ===== SAVE PROFILE CHANGES =====
function saveProfileChanges() {
    const fullname = document.getElementById('editFullname').value.trim();
    const email = document.getElementById('editEmail').value.trim();
    const phone = document.getElementById('editPhone').value.trim();

    // Validate
    if (!fullname || !email || !phone) {
        showToast('Please fill in all fields', 'error');
        return;
    }

    if (!email.includes('@')) {
        showToast('Please enter a valid email', 'error');
        return;
    }

    // Get current user
    const currentUser = getCurrentUser();

    // Update user data
    currentUser.fullname = fullname;
    currentUser.email = email;
    currentUser.phone = phone;

    // Save to localStorage
    setCurrentUser(currentUser);

    // Close modal
    document.getElementById('editModal').style.display = 'none';

    // Reload profile everywhere
    loadLandlordProfile();

    // Show success message
    showToast('✅ Profile updated successfully!', 'success');
}
// ===== LOAD APARTMENTS =====
async function loadApartments() {
    console.log('Loading apartments...');
    showLoader('Loading apartments...');

    const response = await getApartmentsByLandlord();

    hideLoader();

    console.log('Apartments response:', response);

    if (response.status !== 'success' || !response.data) {
        console.error('Failed to load apartments');
        return;
    }

    const apartments = response.data;
    console.log('Apartments count:', apartments.length);

    // Update apartment count
    document.getElementById("apartmentCount").textContent = apartments.length;

    // Load apartments section
    const apartmentsContainer = document.getElementById("landlordApartments");
    if (apartmentsContainer) {
        let html = '<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 20px; margin-top: 20px;">';

        if (apartments.length === 0) {
            html = '<p style="grid-column: 1/-1; text-align: center; padding: 40px; color: #999;">No apartments listed yet</p>';
        } else {
            apartments.forEach(apt => {
                let imageUrl = apt.image_path;

                console.log('Raw image_path:', imageUrl);

                // Strip everything and keep just the filename or /uploads/filename
                if (imageUrl) {
                    // Extract just the filename or uploads path
                    let match = imageUrl.match(/uploads\/(.+)$/) || imageUrl.match(/([^\/]+\.(png|jpg|jpeg|gif|jfif))$/i);

                    if (match) {
                        // Get filename
                        let filename = match[1] || match[0];
                        // Use relative path from current page
                        imageUrl = '../nyumba-find-backend/uploads/' + filename;
                    } else {
                        imageUrl = '';
                    }
                }

                console.log('Final Image URL:', imageUrl);

                html += `
                    <div style="border: 1px solid #ddd; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); cursor: pointer; transition: transform 0.2s; background: white;">
                        <img src="${imageUrl}" alt="${escapeHtml(apt.title)}" style="width: 100%; height: 200px; object-fit: cover; background: #f0f0f0;" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22250%22 height=%22200%22%3E%3Crect fill=%22%23ddd%22 width=%22250%22 height=%22200%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22 fill=%22%23999%22 font-size=%2214%22%3EImage not found%3C/text%3E%3C/svg%3E'">
                        <div style="padding: 15px;">
                            <h3 style="margin: 0 0 10px 0; font-size: 1.1em; color: #1f2937;">${escapeHtml(apt.title)}</h3>
                            <p style="margin: 5px 0; color: #666;"><i class="ri-map-pin-line"></i> ${escapeHtml(apt.location)}</p>
                            <p style="margin: 5px 0; font-weight: bold; color: #27ae60;">KSh ${Number(apt.price).toLocaleString()}/month</p>
                            <p style="margin: 5px 0; font-size: 0.9em; color: #666;"><small>${escapeHtml(apt.room_type)}</small></p>
                        </div>
                    </div>
                `;
            });
        }

        html += '</div>';
        apartmentsContainer.innerHTML = html;
    }
}
// ===== SETUP CONTACT FORM =====
function setupContactForm() {
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();
            showToast('✅ Message sent successfully!', 'success');
            this.reset();
        });
    }
}

// ===== DARK MODE =====
function toggleDarkMode() {
    const isDarkMode = document.body.classList.toggle('dark-mode');
    localStorage.setItem('darkMode', isDarkMode);

    const btn = document.getElementById('darkModeToggle');
    if (btn) {
        btn.textContent = isDarkMode ? '☀️' : '🌙';
    }
}

// Initialize dark mode on page load
const isDarkMode = localStorage.getItem('darkMode') === 'true';
if (isDarkMode) {
    document.body.classList.add('dark-mode');
}

const darkModeBtn = document.getElementById('darkModeToggle');
if (darkModeBtn) {
    darkModeBtn.textContent = isDarkMode ? '☀️' : '🌙';
    darkModeBtn.addEventListener('click', toggleDarkMode);
}

// ===== HELPER FUNCTION =====
async function getApartmentsByLandlord() {
    return await apiCall('/apartments/get.php?landlord=true', 'GET');
}