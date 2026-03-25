if (!isLoggedIn()) {
    console.error('Not logged in!');
    window.location.href = 'login.html';
}

if (!isStudent()) {
    console.error('Not a student!');
    window.location.href = 'landlord-dashboard.html';
}

console.log("Student dashboard loaded");

let apartments = [];
let filteredApartments = [];
let paginationManager = null;

function toggleDarkMode() {
    console.log('toggleDarkMode() called');
    const isDarkMode = document.body.classList.toggle('dark-mode');
    localStorage.setItem('darkMode', isDarkMode);

    const btn = document.getElementById('darkModeToggle');
    if (btn) {
        btn.textContent = isDarkMode ? '☀️' : '🌙';
    }

    showToast(isDarkMode ? 'Dark mode enabled' : 'Light mode enabled', 'info');
}

function initDarkMode() {
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    console.log('Dark mode enabled:', isDarkMode);

    if (isDarkMode) {
        document.body.classList.add('dark-mode');
    }

    const btn = document.getElementById('darkModeToggle');
    if (btn) {
        btn.textContent = isDarkMode ? '☀️' : '🌙';
        btn.addEventListener('click', toggleDarkMode);
    }
}

document.addEventListener('DOMContentLoaded', function () {
    console.log("=== DOMContentLoaded fired ===");

    initDarkMode();

    const currentUser = getCurrentUser();
    console.log("Current user:", currentUser);

    if (!currentUser) {
        console.error('No current user found');
        window.location.href = 'login.html';
        return;
    }

    console.log('Setting up profile dropdown...');

    let dropdownOpen = false;

    const profileMenuIcon = document.querySelector(".profile > i");
    const profileDropdown = document.querySelector(".dropdown");

    console.log('Profile icon element:', profileMenuIcon);
    console.log('Dropdown element:', profileDropdown);

    if (profileMenuIcon && profileDropdown) {
        console.log('Adding click listener to profile icon...');

        profileMenuIcon.addEventListener("click", function (e) {
            console.log('🔴 PROFILE ICON CLICKED! dropdownOpen:', dropdownOpen);
            e.preventDefault();
            e.stopPropagation();

            dropdownOpen = !dropdownOpen;

            if (dropdownOpen) {
                profileDropdown.style.display = "flex";
                console.log('✅ Dropdown shown');
            } else {
                profileDropdown.style.display = "none";
                console.log('✅ Dropdown hidden');
            }
        });

        console.log('✅ Click listener attached to profile icon');
    } else {
        console.error('❌ Profile icon not found!');
    }

    document.addEventListener("click", function (e) {
        if (e.target.closest(".profile")) {
            console.log('Clicked inside profile, keeping dropdown open');
            return;
        }

        if (dropdownOpen) {
            console.log('Clicked outside profile, closing dropdown');
            profileDropdown.style.display = "none";
            dropdownOpen = false;
        }
    });

    console.log('Profile dropdown setup complete');

    const greetingEl = document.getElementById("userGreeting");
    if (greetingEl) {
        greetingEl.textContent = `Welcome, ${currentUser.fullname || 'User'}! 🎉`;
    }

    console.log('Loading apartments...');
    loadApartments();
    updateMessageCount();
    updateSavedCount();

    const profileBtn = document.getElementById("profileBtn");
    const savedBtn = document.getElementById("savedBtn");
    const messagesIconBtn = document.getElementById("messagesIconBtn");
    const logoutBtn = document.getElementById("logoutBtn");

    console.log('Profile button found:', !!profileBtn);
    console.log('Messages icon button found:', !!messagesIconBtn);
    console.log('Saved button found:', !!savedBtn);
    console.log('Logout button found:', !!logoutBtn);

    if (profileBtn) {
        profileBtn.addEventListener("click", function (e) {
            console.log('Profile button clicked');
            e.preventDefault();
            e.stopPropagation();
            showProfileSection();
        });
    }

    if (savedBtn) {
        savedBtn.addEventListener("click", function (e) {
            console.log('Saved button clicked');
            e.preventDefault();
            e.stopPropagation();
            showSavedSection();
        });
    }

    if (messagesIconBtn) {
        messagesIconBtn.addEventListener("click", function (e) {
            console.log('Messages icon button clicked');
            e.preventDefault();
            e.stopPropagation();
            showMessagesSection();
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener("click", function (e) {
            console.log('Logout button clicked');
            e.preventDefault();
            logout();
        });
    }

    const searchInput = document.getElementById("searchInput");
    const priceFilter = document.getElementById("priceFilter");
    const roomFilter = document.getElementById("roomFilter");
    const sortFilter = document.getElementById("sortFilter");
    const resetBtn = document.getElementById("resetBtn");

    if (searchInput) searchInput.addEventListener("input", debounce(filterApartments, 300));
    if (priceFilter) priceFilter.addEventListener("change", filterApartments);
    if (roomFilter) roomFilter.addEventListener("change", filterApartments);
    if (sortFilter) sortFilter.addEventListener("change", filterApartments);
    if (resetBtn) resetBtn.addEventListener("click", resetFilters);

    document.querySelectorAll('.amenity-filter').forEach(checkbox => {
        checkbox.addEventListener("change", filterApartments);
    });

    const prevBtn = document.getElementById("prevBtn");
    const nextBtn = document.getElementById("nextBtn");
    if (prevBtn) prevBtn.addEventListener("click", previousPage);
    if (nextBtn) nextBtn.addEventListener("click", nextPage);

    console.log("=== Initialization complete ===");
});

async function loadApartments() {
    console.log('loadApartments() called');
    showLoader('Loading apartments...');

    const response = await getApartments();
    hideLoader();

    console.log('Apartments response:', response);

    if (response.status !== 'success' || !response.data) {
        console.error('Failed to load apartments:', response);
        showToast('Failed to load apartments', 'error');
        return;
    }

    apartments = response.data;
    console.log('Apartments loaded:', apartments.length);
    displayApartments(apartments, 1);
}

function displayApartments(list = apartments, pageNum = 1) {
    console.log('displayApartments() called, page:', pageNum, 'items:', list.length);

    const container = document.getElementById("apartmentContainer");

    if (!container) {
        console.error('Apartment container not found');
        return;
    }

    filteredApartments = list;

    if (filteredApartments.length === 0) {
        container.innerHTML = '<div class="empty-message" style="grid-column: 1/-1;">No apartments found</div>';
        return;
    }

    paginationManager = paginate(filteredApartments, 6);
    const pageApartments = paginationManager.getPage(pageNum);

    container.innerHTML = "";
    pageApartments.forEach((apartment, index) => {
        const price = Number(apartment.price).toLocaleString();

        console.log(`\n=== APARTMENT ${index + 1}: ${apartment.title} ===`);
        console.log('image_path:', apartment.image_path);
        console.log('UPLOAD_URL:', UPLOAD_URL);

        let imageUrl = apartment.image_path;
        if (imageUrl && imageUrl.trim() !== '') {
            let filename = imageUrl.replace(/^.*\//g, '');
            imageUrl = UPLOAD_URL + filename;
            console.log('Final URL:', imageUrl);
        } else {
            imageUrl = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22280%22 height=%22200%22%3E%3Crect fill=%22%23ddd%22 width=%22280%22 height=%22200%22/%3E%3C/svg%3E';
        }

        const card = document.createElement("div");
        card.classList.add("card");
        card.innerHTML = `
            <div class="card-image">
                <img src="${imageUrl}" 
                     alt="${apartment.title}" 
                     loading="lazy" 
                     onerror="console.error('Image load failed for: ${apartment.title}'); this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22280%22 height=%22200%22%3E%3Crect fill=%22%23ddd%22 width=%22280%22 height=%22200%22/%3E%3C/svg%3E'"
                     onload="console.log('Image loaded successfully: ${imageUrl}')">
                <span class="card-badge">${apartment.room_type}</span>
            </div>
            <div class="card-content">
                <h3>KSh ${price}</h3>
                <p class="card-title"><strong>${escapeHtml(apartment.title)}</strong></p>
                <p class="card-location">📍 ${escapeHtml(apartment.location)}</p>
                <div class="card-amenities">
                    ${apartment.amenities ? apartment.amenities.slice(0, 3).map(a => `<span class="amenity-tag">${a}</span>`).join('') : ''}
                </div>
                <div class="card-buttons">
                    <button onclick="viewApartment(${apartment.id})" class="btn-primary"><i class="ri-eye-line"></i> View</button>
                    <button onclick="toggleSave(${apartment.id})" class="btn-secondary"><i class="ri-heart-line"></i> Save</button>
                </div>
            </div>
        `;
        container.appendChild(card);
    });

    if (paginationManager.getTotalPages() > 1) {
        document.getElementById("paginationContainer").style.display = "flex";
    }
}

function showProfileSection() {
    console.log('showProfileSection() called');
    const apartmentsSection = document.querySelector(".apartments");
    const paginationContainer = document.getElementById("paginationContainer");
    const messagesSection = document.getElementById("messagesSection");
    const savedSection = document.getElementById("savedSection");
    const profileSection = document.getElementById("profileSection");
    const filterSection = document.querySelector(".filters");

    if (apartmentsSection) apartmentsSection.style.display = "none";
    if (filterSection) filterSection.style.display = "none";
    if (paginationContainer) paginationContainer.style.display = "none";
    if (messagesSection) messagesSection.style.display = "none";
    if (savedSection) savedSection.style.display = "none";
    if (profileSection) profileSection.style.display = "block";

    loadProfile();
}

function loadProfile() {
    console.log('loadProfile() called');
    const currentUser = getCurrentUser();
    console.log('Current user:', currentUser);

    if (currentUser) {
        const nameEl = document.getElementById("profileName");
        const emailEl = document.getElementById("profileEmail");
        const phoneEl = document.getElementById("profilePhone");

        if (nameEl) nameEl.textContent = currentUser.fullname || 'N/A';
        if (emailEl) emailEl.textContent = currentUser.email || 'N/A';
        if (phoneEl) phoneEl.textContent = currentUser.phone || 'Not provided';
    }
}

function showMessagesSection() {
    console.log('showMessagesSection() called');
    const apartmentsSection = document.querySelector(".apartments");
    const filterSection = document.querySelector(".filters");
    const paginationContainer = document.getElementById("paginationContainer");
    const profileSection = document.getElementById("profileSection");
    const savedSection = document.getElementById("savedSection");
    const messagesSection = document.getElementById("messagesSection");

    if (apartmentsSection) apartmentsSection.style.display = "none";
    if (filterSection) filterSection.style.display = "none";
    if (paginationContainer) paginationContainer.style.display = "none";
    if (profileSection) profileSection.style.display = "none";
    if (savedSection) savedSection.style.display = "none";
    if (messagesSection) {
        messagesSection.style.display = "block";
        messagesSection.style.width = "100%";
        messagesSection.style.padding = "20px";
    }

    loadMessages();
}

async function loadMessages() {
    console.log('loadMessages() called');
    const messageBox = document.getElementById("studentMessagesBox");

    if (!messageBox) {
        console.error('studentMessagesBox not found!');
        return;
    }

    showLoader('Loading messages...');

    try {
        const response = await getMessages();
        console.log('Messages response:', response);
        hideLoader();

        messageBox.innerHTML = "";

        const headerDiv = document.createElement("div");
        headerDiv.style.cssText = `
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 2px solid #1976d2;
            display: flex;
            justify-content: space-between;
            align-items: center;
        `;
        headerDiv.innerHTML = `
            <h1 style="margin: 0; color: #333; font-size: 28px;">
                <i class="ri-mail-line"></i> Messages
            </h1>
            <button onclick="goBackToDashboard()" class="btn-secondary" 
                style="padding: 10px 20px; cursor: pointer; font-size: 14px;">
                <i class="ri-arrow-left-line"></i> Back
            </button>
        `;
        messageBox.appendChild(headerDiv);

        if (response.status !== 'success' || !response.data || response.data.length === 0) {
            messageBox.innerHTML += `
                <div class="empty-message" style="padding: 60px 40px; text-align: center;">
                    <div style="font-size: 48px; margin-bottom: 20px;">📬</div>
                    <h2 style="color: #666; margin: 0 0 10px 0;">No conversations yet</h2>
                    <p style="color: #999;">Start by browsing apartments and contacting landlords</p>
                </div>
            `;
            return;
        }

        const conversationsByApartment = {};
        response.data.forEach((msg) => {
            const apartmentId = msg.apartment_id || 'unknown';
            if (!conversationsByApartment[apartmentId]) {
                conversationsByApartment[apartmentId] = {
                    apartment: {
                        id: msg.apartment_id,
                        title: msg.apartment_title || 'Apartment',
                        location: msg.apartment_location || 'Location not specified',
                        price: msg.apartment_price || 0,
                        room_type: msg.apartment_room_type || 'Room'
                    },
                    messages: []
                };
            }
            conversationsByApartment[apartmentId].messages.push(msg);
        });

        Object.values(conversationsByApartment).forEach((conversation) => {
            const lastMsg = conversation.messages[0]; 
            const apartment = conversation.apartment;

            const card = document.createElement("div");
            card.style.cssText = `
                background: white;
                border: 2px solid #e0e0e0;
                border-radius: 10px;
                padding: 20px;
                margin-bottom: 20px;
                cursor: pointer;
                transition: all 0.3s ease;
                box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            `;

            card.onmouseover = function () {
                this.style.borderColor = '#1976d2';
                this.style.boxShadow = '0 4px 16px rgba(25,118,210,0.2)';
                this.style.transform = 'translateY(-4px)';
            };

            card.onmouseout = function () {
                this.style.borderColor = '#e0e0e0';
                this.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
                this.style.transform = 'translateY(0)';
            };

            const messageDate = new Date(lastMsg.created_at);
            const dateStr = messageDate.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });

            const preview = lastMsg.message.length > 80
                ? lastMsg.message.substring(0, 80) + '...'
                : lastMsg.message;

            let priceStr = 'N/A';
            if (apartment.price && apartment.price !== 0) {
                const priceNum = Number(apartment.price);
                if (!isNaN(priceNum)) {
                    priceStr = 'KSh ' + priceNum.toLocaleString() + '/month';
                }
            }

            card.innerHTML = `
                <div style="margin-bottom: 15px;">
                    <h3 style="margin: 0 0 5px 0; font-size: 16px; color: #333; display: flex; align-items: center;">
                        <i class="ri-home-4-line" style="margin-right: 8px; color: #1976d2;"></i>
                        ${escapeHtml(apartment.title)}
                    </h3>
                    <p style="margin: 0 0 8px 0; font-size: 13px; color: #666; display: flex; align-items: center;">
                        <i class="ri-map-pin-2-line" style="margin-right: 6px;"></i>
                        ${escapeHtml(apartment.location)}
                    </p>
                    <p style="margin: 0; font-size: 12px; color: #999;">
                        ${apartment.room_type} • ${priceStr}
                    </p>
                </div>

                <div style="background: #f9f9f9; padding: 12px; border-radius: 8px; margin-bottom: 12px; border-left: 4px solid #1976d2;">
                    <p style="margin: 0; font-size: 12px; color: #555; font-weight: bold; margin-bottom: 4px;">
                        ${escapeHtml(lastMsg.sender_name || 'Unknown')}
                    </p>
                    <p style="margin: 0; font-size: 13px; color: #666; line-height: 1.4;">
                        ${escapeHtml(preview)}
                    </p>
                </div>

                <div style="display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: #999;">
                    <span>${dateStr}</span>
                    <span style="background: #1976d2; color: white; padding: 4px 8px; border-radius: 12px; font-size: 10px;">
                        Click to view
                    </span>
                </div>
            `;

            card.onclick = () => {
                openConversationPage(conversation, response.data);
            };

            messageBox.appendChild(card);
        });
    } catch (error) {
        console.error('Error loading messages:', error);
        hideLoader();
        messageBox.innerHTML = '<div class="empty-message">❌ Error loading messages. Please try again.</div>';
    }
}

function openConversationPage(conversation, allMessages) {
    console.log('openConversationPage() called');
    const apartment = conversation.apartment;
    const conversationMessages = conversation.messages.sort((a, b) =>
        new Date(a.created_at) - new Date(b.created_at)
    );
    const currentUser = getCurrentUser();

    let priceStr = 'N/A';
    if (apartment.price && apartment.price !== 0) {
        const priceNum = Number(apartment.price);
        if (!isNaN(priceNum)) {
            priceStr = 'KSh ' + priceNum.toLocaleString() + '/month';
        }
    }

    const messageBox = document.getElementById("studentMessagesBox");
    const messagesSection = document.getElementById("messagesSection");

    if (messagesSection) {
        messagesSection.style.width = "100%";
        messagesSection.style.padding = "0";
        messagesSection.style.margin = "0";
        messagesSection.style.display = "block";
    }

    messageBox.innerHTML = "";

    const mainDiv = document.createElement("div");
    mainDiv.style.cssText = `
        display: flex;
        flex-direction: column;
        height: 100vh;
        width: 100%;
        background: white;
    `;

    const headerDiv = document.createElement("div");
    headerDiv.style.cssText = `
        background: linear-gradient(135deg, #1976d2 0%, #1565c0 100%);
        color: white;
        padding: 20px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        flex-shrink: 0;
    `;
    headerDiv.innerHTML = `
        <button onclick="goBackToMessages()" style="background: rgba(255,255,255,0.2); border: none; color: white; padding: 8px 15px; border-radius: 5px; cursor: pointer; margin-bottom: 15px; font-size: 14px; font-weight: bold;">
            <i class="ri-arrow-left-line"></i> Back to Messages
        </button>
        <h1 style="margin: 10px 0 5px 0; font-size: 24px; color: white;">
            <i class="ri-home-4-line"></i> ${escapeHtml(apartment.title)}
        </h1>
        <p style="margin: 5px 0; font-size: 14px; opacity: 0.9;">
            <i class="ri-map-pin-2-line"></i> ${escapeHtml(apartment.location)} • 
            <i class="ri-door-lock-line"></i> ${escapeHtml(apartment.room_type)} • ${priceStr}
        </p>
    `;

    const messagesDiv = document.createElement("div");
    messagesDiv.id = "conversationMessages";
    messagesDiv.style.cssText = `
        flex: 1;
        overflow-y: auto;
        padding: 30px;
        background: #f9f9f9;
        display: flex;
        flex-direction: column;
        gap: 15px;
    `;

    const inputContainerDiv = document.createElement("div");
    inputContainerDiv.style.cssText = `
        background: white;
        border-top: 2px solid #e0e0e0;
        padding: 20px;
        flex-shrink: 0;
    `;

    const inputWrapperDiv = document.createElement("div");
    inputWrapperDiv.style.cssText = `
        display: flex;
        gap: 12px;
        align-items: flex-end;
    `;

    const textarea = document.createElement("textarea");
    textarea.id = "replyTextarea";
    textarea.placeholder = "Type your message here...";
    textarea.maxLength = 500;
    textarea.style.cssText = `
        flex: 1;
        padding: 12px;
        border: 1px solid #ddd;
        border-radius: 8px;
        font-family: Arial;
        font-size: 14px;
        resize: none;
        min-height: 60px;
        max-height: 150px;
    `;

    const sendBtn = document.createElement("button");
    sendBtn.onclick = function () {
        sendConversationReply(apartment.id);
    };
    sendBtn.style.cssText = `
        padding: 12px 24px;
        background: #1976d2;
        color: white;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        font-weight: bold;
        white-space: nowrap;
        flex-shrink: 0;
        height: fit-content;
    `;
    sendBtn.innerHTML = `<i class="ri-send-plane-line"></i> Send`;

    inputWrapperDiv.appendChild(textarea);
    inputWrapperDiv.appendChild(sendBtn);
    inputContainerDiv.appendChild(inputWrapperDiv);

    if (conversationMessages.length === 0) {
        messagesDiv.innerHTML = `
            <div style="text-align: center; color: #999; padding: 60px 40px; flex: 1; display: flex; flex-direction: column; justify-content: center;">
                <div style="font-size: 48px; margin-bottom: 15px;">💬</div>
                <h2 style="margin: 0 0 10px 0; color: #666;">No messages yet</h2>
                <p>Start the conversation by sending a message!</p>
            </div>
        `;
    } else {
        conversationMessages.forEach((msg) => {
            const isFromCurrentUser = msg.sender_id === currentUser.user_id;

            const msgDiv = document.createElement('div');
            msgDiv.style.cssText = `
                display: flex;
                justify-content: ${isFromCurrentUser ? 'flex-end' : 'flex-start'};
            `;

            const messageDate = new Date(msg.created_at);
            const timeStr = messageDate.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit'
            });

            const bubbleDiv = document.createElement('div');
            bubbleDiv.style.cssText = `
                max-width: 70%;
                background: ${isFromCurrentUser ? '#1976d2' : '#fff'};
                color: ${isFromCurrentUser ? '#fff' : '#333'};
                padding: 12px 16px;
                border-radius: 12px;
                border: ${isFromCurrentUser ? 'none' : '1px solid #ddd'};
                box-shadow: 0 1px 3px rgba(0,0,0,0.1);
            `;

            bubbleDiv.innerHTML = `
                <p style="margin: 0; font-size: 15px; line-height: 1.4; word-break: break-word;">
                    ${escapeHtml(msg.message)}
                </p>
                <p style="margin: 8px 0 0 0; font-size: 11px; opacity: 0.7; text-align: right;">
                    ${timeStr}
                </p>
            `;

            msgDiv.appendChild(bubbleDiv);
            messagesDiv.appendChild(msgDiv);
        });
    }

    mainDiv.appendChild(headerDiv);
    mainDiv.appendChild(messagesDiv);
    mainDiv.appendChild(inputContainerDiv);
    messageBox.appendChild(mainDiv);

    setTimeout(() => {
        messagesDiv.scrollTop = messagesDiv.scrollHeight;
    }, 100);
}

function goBackToMessages() {
    console.log('goBackToMessages() called');
    const messagesSection = document.getElementById("messagesSection");
    const messageBox = document.getElementById("studentMessagesBox");

    if (messagesSection) {
        messagesSection.style.width = "100%";
        messagesSection.style.padding = "20px";
        messagesSection.style.margin = "0";
        messagesSection.style.display = "block";
    }

    if (messageBox) {
        messageBox.style.cssText = "";
    }

    loadMessages();
}

async function sendConversationReply(apartmentId) {
    const replyInput = document.getElementById('replyTextarea');
    const message = replyInput.value.trim();

    if (!message || message.length < 2) {
        showToast('Please type a message', 'warning');
        return;
    }

    showLoader('Sending message...');

    try {
        const apartmentResponse = await getApartment(apartmentId);

        if (!apartmentResponse || !apartmentResponse.data || !apartmentResponse.data.landlord_id) {
            showToast('Error: Could not identify the landlord. Please try again.', 'error');
            hideLoader();
            return;
        }

        const landlordId = apartmentResponse.data.landlord_id;
        console.log('Landlord ID:', landlordId);

        const response = await sendMessage(landlordId, apartmentId, message);

        hideLoader();

        if (response.status === 'success') {
            showToast('✅ Message sent!', 'success');
            replyInput.value = '';

            setTimeout(() => {
                goBackToMessages();
            }, 500);
        } else {
            showToast(response.message || 'Failed to send', 'error');
        }
    } catch (error) {
        hideLoader();
        console.error('Send message error:', error);
        showToast('Error: ' + error.message, 'error');
    }
}

function showSavedSection() {
    console.log('showSavedSection() called');
    const apartmentsSection = document.querySelector(".apartments");
    const filterSection = document.querySelector(".filters");
    const paginationContainer = document.getElementById("paginationContainer");
    const messagesSection = document.getElementById("messagesSection");
    const profileSection = document.getElementById("profileSection");
    const savedSection = document.getElementById("savedSection");

    if (apartmentsSection) apartmentsSection.style.display = "none";
    if (filterSection) filterSection.style.display = "none";
    if (paginationContainer) paginationContainer.style.display = "none";
    if (messagesSection) messagesSection.style.display = "none";
    if (profileSection) profileSection.style.display = "none";
    if (savedSection) savedSection.style.display = "block";

    loadSaved();
}

async function loadSaved() {
    console.log('loadSaved() called');
    const savedContainer = document.getElementById("savedContainer");
    showLoader('Loading saved apartments...');

    const response = await getSavedApartments();
    hideLoader();

    savedContainer.innerHTML = "";

    if (response.status !== 'success' || !response.data || response.data.length === 0) {
        savedContainer.innerHTML = '<div class="empty-message">No saved apartments yet</div>';
        return;
    }

    response.data.forEach((apartment) => {
        const price = Number(apartment.price).toLocaleString();
        const card = document.createElement("div");
        card.classList.add("card");
        card.innerHTML = `
            <div class="card-content">
                <h3>KSh ${price}</h3>
                <p><strong>${escapeHtml(apartment.title)}</strong></p>
                <p>${escapeHtml(apartment.location)}</p>
            </div>
        `;
        savedContainer.appendChild(card);
    });
}

function debounce(func, delay) {
    let timeoutId;
    return function (...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func(...args), delay);
    };
}

async function filterApartments() {
    console.log('filterApartments() called');

    const search = document.getElementById('searchInput').value.toLowerCase().trim();
    const priceFilter = document.getElementById('priceFilter').value;
    const roomFilter = document.getElementById('roomFilter').value;
    const sortFilter = document.getElementById('sortFilter').value;
    const selectedAmenities = Array.from(document.querySelectorAll('.amenity-filter:checked')).map(el => el.value);

    console.log('Applied filters:', { search, priceFilter, roomFilter, sortFilter, selectedAmenities });

    let filtered = [...apartments];

    if (search) {
        filtered = filtered.filter(apt =>
            apt.title.toLowerCase().includes(search) ||
            apt.location.toLowerCase().includes(search)
        );
        console.log('After search filter:', filtered.length);
    }

    if (priceFilter) {
        filtered = filtered.filter(apt => Number(apt.price) <= Number(priceFilter));
        console.log('After price filter:', filtered.length);
    }

    if (roomFilter) {
        filtered = filtered.filter(apt => apt.room_type === roomFilter);
        console.log('After room filter:', filtered.length);
    }

    if (selectedAmenities.length > 0) {
        filtered = filtered.filter(apt => {
            const aptAmenities = apt.amenities || [];
            return selectedAmenities.every(amenity =>
                aptAmenities.includes(amenity)
            );
        });
        console.log('After amenities filter:', filtered.length);
    }

    if (sortFilter === 'price-low') {
        filtered.sort((a, b) => Number(a.price) - Number(b.price));
        console.log('Sorted: Price Low to High');
    } else if (sortFilter === 'price-high') {
        filtered.sort((a, b) => Number(b.price) - Number(a.price));
        console.log('Sorted: Price High to Low');
    } else if (sortFilter === 'newest') {
        filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        console.log('Sorted: Newest First');
    }

    console.log('Final filtered results:', filtered.length);
    displayApartments(filtered, 1);
}

function resetFilters() {
    console.log('resetFilters() called');

    document.getElementById('searchInput').value = '';
    document.getElementById('priceFilter').value = '';
    document.getElementById('roomFilter').value = '';
    document.getElementById('sortFilter').value = 'newest';
    document.querySelectorAll('.amenity-filter').forEach(checkbox => checkbox.checked = false);

    console.log('All filters cleared');

    displayApartments(apartments, 1);
    showToast('✅ Filters reset!', 'success');
}

function previousPage() {
    console.log('previousPage() called');
    if (paginationManager) {
        const currentPage = paginationManager.currentPage;
        if (currentPage > 1) {
            displayApartments(filteredApartments, currentPage - 1);
            window.scrollTo(0, 0);
        }
    }
}

function nextPage() {
    console.log('nextPage() called');
    if (paginationManager) {
        const currentPage = paginationManager.currentPage;
        const totalPages = paginationManager.getTotalPages();
        if (currentPage < totalPages) {
            displayApartments(filteredApartments, currentPage + 1);
            window.scrollTo(0, 0);
        }
    }
}

function viewApartment(id) {
    console.log('viewApartment() called with id:', id);
    localStorage.setItem("selectedApartmentId", id);
    window.location.href = "apartmentdetails.html";
}

async function toggleSave(apartmentId) {
    console.log('toggleSave() called with id:', apartmentId);
}

async function updateMessageCount() {
    console.log('updateMessageCount() called');
}

async function updateSavedCount() {
    console.log('updateSavedCount() called');
}

function logout() {
    console.log('logout() called');
    removeAuthToken();
    localStorage.removeItem("currentUser");
    showToast('Logged out successfully', 'success');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1500);
}

function goBackToDashboard() {
    console.log('goBackToDashboard() called');

    const apartmentsSection = document.querySelector(".apartments");
    const filterSection = document.querySelector(".filters");
    const messagesSection = document.getElementById("messagesSection");
    const profileSection = document.getElementById("profileSection");
    const savedSection = document.getElementById("savedSection");
    const paginationContainer = document.getElementById("paginationContainer");

    if (apartmentsSection) apartmentsSection.style.display = "block";
    if (filterSection) filterSection.style.display = "block";
    if (paginationContainer) paginationContainer.style.display = "flex";
    if (messagesSection) messagesSection.style.display = "none";
    if (profileSection) profileSection.style.display = "none";
    if (savedSection) savedSection.style.display = "none";

    displayApartments(apartments, 1);

    window.scrollTo(0, 0);
}

document.addEventListener('DOMContentLoaded', function () {
    const footer = document.getElementById('mainFooter');
    if (footer) {
        footer.style.display = 'block !important';
        footer.style.visibility = 'visible !important';
    }
});

const observerConfig = { attributes: true, subtree: true };
const observer = new MutationObserver(() => {
    const footer = document.getElementById('mainFooter');
    if (footer) {
        footer.style.display = 'block';
        footer.style.visibility = 'visible';
    }
});

observer.observe(document.body, observerConfig);

document.addEventListener('DOMContentLoaded', function () {
    setTimeout(() => {
        const footer = document.createElement('footer');
        footer.id = 'mainFooter';
        footer.innerHTML = `
            <p style="margin: 0;">
                © 2026 Nyumba Find.
                <a href="privacy.html">Privacy</a> •
                <a href="terms.html">Terms</a> •
                <a href="mailto:support@nyumbafind.com">Support</a>
            </p>
        `;

        footer.style.background = '#f9f9f9';
        footer.style.borderTop = '1px solid #eee';
        footer.style.padding = '20px 40px';
        footer.style.textAlign = 'center';
        footer.style.color = '#666';
        footer.style.fontSize = '14px';
        footer.style.marginTop = '40px';
        footer.style.width = '100%';
        footer.style.display = 'block';
        footer.style.visibility = 'visible';
        footer.style.position = 'relative';

        document.body.appendChild(footer);

        console.log('Footer created successfully!');
    }, 500);
});