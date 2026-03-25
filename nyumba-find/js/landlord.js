// Check authentication and role
if (!isLoggedIn()) {
    window.location.href = 'login.html';
}

if (!isLandlord()) {
    window.location.href = 'student-dashboard.html';
}

console.log("Landlord dashboard loaded");

// ===== GLOBAL VARIABLES =====
let currentConversations = {};
let currentMessagesData = [];

// ===== LOGOUT FUNCTION (GLOBAL - DEFINED BEFORE DOMContentLoaded) =====
window.logout = function () {
    showConfirm('Logout?', function (confirmed) {
        if (confirmed) {
            removeAuthToken();
            localStorage.removeItem("currentUser");
            showToast('Logged out', 'success');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        }
    });
}

// ===== OPEN CHAT WITH STUDENT =====
function openChatWithStudent(conversation, allMessages) {
    console.log('✅ openChatWithStudent called!');
    const messageBox = document.getElementById("messageBox");
    const student = conversation.student;
    const apartment = conversation.apartment;

    const conversationMessages = conversation.messages.sort((a, b) =>
        new Date(a.created_at) - new Date(b.created_at)
    );

    messageBox.innerHTML = "";
    messageBox.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
        padding: 20px;
    `;

    const mainDiv = document.createElement("div");
    mainDiv.style.cssText = `
        display: flex;
        flex-direction: column;
        height: 90vh;
        width: 100%;
        max-width: 800px;
        background: white;
        border-radius: 16px;
        overflow: hidden;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    `;

    // ===== HEADER =====
    const headerDiv = document.createElement("div");
    headerDiv.style.cssText = `
        background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
        color: white;
        padding: 24px;
        box-shadow: 0 6px 16px rgba(37, 99, 235, 0.2);
        flex-shrink: 0;
    `;
    headerDiv.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px;">
            <button onclick="goBackToMessages()" style="background: rgba(255,255,255,0.2); border: none; color: white; padding: 10px 18px; border-radius: 8px; cursor: pointer; font-size: 13px; font-weight: 600; transition: all 0.3s ease; display: flex; align-items: center; gap: 6px;">
                <i class="ri-arrow-left-line"></i> Back
            </button>
            <button onclick="deleteConversation(${student.id}, ${apartment.id})" style="background: rgba(255, 68, 68, 0.2); border: 1px solid rgba(255, 68, 68, 0.4); color: #ff4444; padding: 10px 18px; border-radius: 8px; cursor: pointer; font-size: 13px; font-weight: 600; transition: all 0.3s ease; display: flex; align-items: center; gap: 6px;">
                <i class="ri-delete-bin-line"></i> Delete
            </button>
        </div>
        <h1 style="margin: 10px 0 5px 0; font-size: 24px; color: white;">
            <i class="ri-user-line"></i> ${escapeHtml(student.name)}
        </h1>
        <p style="margin: 5px 0; font-size: 14px; opacity: 0.9;">
            <i class="ri-home-4-line"></i> ${escapeHtml(apartment.title)} • 
            <i class="ri-map-pin-2-line"></i> ${escapeHtml(apartment.location)}
        </p>
    `;

    // ===== MESSAGES AREA =====
    const messagesDiv = document.createElement("div");
    messagesDiv.id = "conversationMessages";
    messagesDiv.style.cssText = `
        flex: 1;
        overflow-y: auto;
        padding: 32px;
        background: linear-gradient(180deg, #f9fafb 0%, #ffffff 100%);
        display: flex;
        flex-direction: column;
        gap: 16px;
    `;

    if (conversationMessages.length === 0) {
        messagesDiv.innerHTML = `
            <div style="text-align: center; color: #999; padding: 40px; flex: 1; display: flex; flex-direction: column; justify-content: center;">
                <div style="font-size: 48px; margin-bottom: 15px;">💬</div>
                <h2 style="margin: 0 0 10px 0; color: #666; font-size: 18px;">No messages yet</h2>
                <p style="margin: 0; color: #999; font-size: 14px;">Send a reply to start the conversation!</p>
            </div>
        `;
    } else {
        conversationMessages.forEach((msg) => {
            const isFromStudent = msg.sender_id === student.id;

            const msgDiv = document.createElement('div');
            msgDiv.style.cssText = `
                display: flex;
                justify-content: ${isFromStudent ? 'flex-start' : 'flex-end'};
                margin-bottom: 12px;
            `;

            const messageDate = new Date(msg.created_at);
            const timeStr = messageDate.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit'
            });

            const bubbleDiv = document.createElement('div');
            bubbleDiv.style.cssText = `
                max-width: 70%;
                background: ${isFromStudent ? '#f0f0f0' : '#2563eb'};
                color: ${isFromStudent ? '#333' : '#fff'};
                padding: 14px 16px;
                border-radius: 14px;
                border: ${isFromStudent ? '1px solid #ddd' : 'none'};
                box-shadow: 0 2px 8px rgba(0,0,0,0.1);
                transition: all 0.3s ease;
                word-break: break-word;
            `;

            bubbleDiv.innerHTML = `
                <p style="margin: 0; font-size: 15px; line-height: 1.5; font-weight: 500;">
                    ${escapeHtml(msg.message)}
                </p>
                <p style="margin: 10px 0 0 0; font-size: 11px; opacity: 0.7; text-align: right; font-weight: 500;">
                    ${timeStr}
                </p>
            `;

            msgDiv.appendChild(bubbleDiv);
            messagesDiv.appendChild(msgDiv);
        });
    }

    // ===== INPUT CONTAINER =====
    const inputContainerDiv = document.createElement("div");
    inputContainerDiv.style.cssText = `
        background: white;
        border-top: 2px solid #e5e7eb;
        padding: 24px;
        flex-shrink: 0;
    `;

    const inputWrapperDiv = document.createElement("div");
    inputWrapperDiv.style.cssText = `
        display: flex;
        gap: 14px;
        align-items: flex-end;
    `;

    const textarea = document.createElement("textarea");
    textarea.id = "landlordReplyTextarea";
    textarea.placeholder = "Type your reply here...";
    textarea.maxLength = 500;
    textarea.style.cssText = `
        flex: 1;
        padding: 14px 16px;
        border: 2px solid #e5e7eb;
        border-radius: 12px;
        font-family: inherit;
        font-size: 14px;
        resize: vertical;
        min-height: 60px;
        max-height: 150px;
        background: #f9fafb;
        color: #1f2937;
        transition: all 0.3s ease;
    `;

    textarea.addEventListener('focus', function () {
        this.style.borderColor = '#2563eb';
        this.style.background = '#ffffff';
        this.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.1)';
    });

    textarea.addEventListener('blur', function () {
        this.style.borderColor = '#e5e7eb';
        this.style.background = '#f9fafb';
        this.style.boxShadow = 'none';
    });

    const sendBtn = document.createElement("button");
    sendBtn.type = "button";
    sendBtn.innerHTML = `<i class="ri-send-plane-line"></i> Send`;
    sendBtn.onclick = function () {
        sendLandlordReply(student.id, apartment.id);
    };
    sendBtn.style.cssText = `
        padding: 14px 28px;
        background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
        color: white;
        border: none;
        border-radius: 12px;
        cursor: pointer;
        font-weight: 700;
        font-size: 14px;
        white-space: nowrap;
        flex-shrink: 0;
        height: fit-content;
        transition: all 0.3s ease;
        box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2);
        display: flex;
        align-items: center;
        gap: 8px;
    `;

    sendBtn.addEventListener('mouseover', function () {
        this.style.transform = 'translateY(-2px)';
        this.style.boxShadow = '0 6px 20px rgba(37, 99, 235, 0.3)';
    });

    sendBtn.addEventListener('mouseout', function () {
        this.style.transform = 'translateY(0)';
        this.style.boxShadow = '0 4px 12px rgba(37, 99, 235, 0.2)';
    });

    inputWrapperDiv.appendChild(textarea);
    inputWrapperDiv.appendChild(sendBtn);
    inputContainerDiv.appendChild(inputWrapperDiv);

    // ===== ASSEMBLE =====
    mainDiv.appendChild(headerDiv);
    mainDiv.appendChild(messagesDiv);
    mainDiv.appendChild(inputContainerDiv);
    messageBox.appendChild(mainDiv);

    setTimeout(() => {
        messagesDiv.scrollTop = messagesDiv.scrollHeight;
    }, 100);
}

// ===== LOAD MESSAGES =====
function loadMessages() {
    console.log('🔴 loadMessages() GLOBAL called!');
    const messageBox = document.getElementById("messageBox");
    console.log('messageBox:', messageBox);

    if (!messageBox) {
        console.error('❌ messageBox NOT FOUND!');
        return;
    }

    showLoader('Loading messages...');

    getMessages().then(response => {
        console.log('✅ Messages response:', response);
        hideLoader();

        messageBox.innerHTML = "";
        messageBox.style.cssText = `
            display: block;
            position: relative;
        `;

        if (response.status !== 'success' || !response.data || response.data.length === 0) {
            console.log('No messages');
            messageBox.innerHTML = `
                <div style="text-align: center; padding: 100px 40px; color: #9ca3af;">
                    <div style="font-size: 72px; margin-bottom: 25px; opacity: 0.4;">📬</div>
                    <h2 style="margin: 0 0 12px 0; color: #6b7280; font-size: 20px;">No messages yet</h2>
                    <p style="margin: 0; color: #9ca3af; font-size: 14px;">Start conversations with students!</p>
                </div>
            `;
            return;
        }

        console.log('Total messages:', response.data.length);
        currentMessagesData = response.data;

        // ===== GROUP CONVERSATIONS =====
        currentConversations = {};
        response.data.forEach((msg) => {
            const conversationKey = `${msg.sender_id}-${msg.apartment_id}`;
            if (!currentConversations[conversationKey]) {
                currentConversations[conversationKey] = {
                    student: {
                        id: msg.sender_id,
                        name: msg.sender_name || 'Unknown Student'
                    },
                    apartment: {
                        id: msg.apartment_id,
                        title: msg.apartment_title || 'Apartment',
                        location: msg.apartment_location || 'Location not specified'
                    },
                    messages: [],
                    lastMessageTime: new Date(msg.created_at)
                };
            }
            currentConversations[conversationKey].messages.push(msg);
            const msgTime = new Date(msg.created_at);
            if (msgTime > currentConversations[conversationKey].lastMessageTime) {
                currentConversations[conversationKey].lastMessageTime = msgTime;
            }
        });

        console.log('Conversations grouped:', Object.keys(currentConversations).length);

        // ===== CREATE CARDS FOR EACH UNIQUE CONVERSATION =====
        Object.entries(currentConversations).forEach(([conversationKey, conversation], index) => {
            const lastMsg = conversation.messages[conversation.messages.length - 1];

            const card = document.createElement("div");
            card.id = `msg-card-${index}`;

            const messageDate = new Date(lastMsg.created_at);
            const dateStr = messageDate.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });

            const preview = lastMsg.message.length > 65
                ? lastMsg.message.substring(0, 65) + '...'
                : lastMsg.message;

            card.style.cssText = `
                display: flex;
                flex-direction: column;
                gap: 12px;
                background: linear-gradient(135deg, #ffffff 0%, #f8fafb 100%);
                padding: 18px 22px;
                border-radius: 14px;
                border-left: 5px solid #2563eb;
                border-top: 2px solid #f0f7ff;
                box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
                cursor: pointer;
                transition: all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
                position: relative;
                overflow: hidden;
                margin-bottom: 12px;
            `;

            card.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 8px;">
                    <div style="flex: 1;">
                        <h3 style="margin: 0 0 6px 0; color: #1f2937; font-size: 17px; font-weight: 700; letter-spacing: 0.3px; transition: color 0.3s ease;">
                            <i class="ri-home-4-line" style="color: #2563eb; margin-right: 8px; font-size: 18px;"></i>
                            ${escapeHtml(conversation.apartment.title)}
                        </h3>
                        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 6px;">
                            <span style="background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%); color: #166534; padding: 4px 11px; border-radius: 6px; font-size: 11px; font-weight: 600; transition: all 0.3s ease; display: flex; align-items: center; gap: 4px;">
                                <i class="ri-map-pin-line" style="font-size: 11px;"></i>
                                ${escapeHtml(conversation.apartment.location)}
                            </span>
                            <span style="font-size: 11px; color: #9ca3af; font-weight: 500; display: flex; align-items: center; gap: 3px;">
                                <i class="ri-calendar-line" style="font-size: 11px;"></i>
                                ${dateStr}
                            </span>
                        </div>
                    </div>
                    <span style="background: linear-gradient(135deg, #ff6b35 0%, #ff8a50 100%); color: white; padding: 10px 16px; border-radius: 22px; font-size: 12px; font-weight: 700; text-align: center; white-space: nowrap; box-shadow: 0 4px 12px rgba(255, 107, 53, 0.3); transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); letter-spacing: 0.5px; display: flex; align-items: center; gap: 6px; cursor: pointer; flex-shrink: 0;">
                        <i class="ri-arrow-right-line" style="font-size: 13px;"></i> Open
                    </span>
                </div>
                <div style="height: 1px; background: linear-gradient(90deg, transparent, #e5e7eb, transparent); margin: 6px 0;"></div>
                <div style="display: flex; flex-direction: column; gap: 8px;">
                    <p style="background: linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%); padding: 12px 14px; border-radius: 10px; border-left: 4px solid #ff6b35; margin: 0; font-size: 13px; color: #6b7280; line-height: 1.5; max-height: 48px; overflow: hidden; text-overflow: ellipsis; transition: all 0.3s ease;">
                        <span style="color: #9ca3af; font-size: 11px; font-weight: 600; margin-right: 6px;">💬 Latest:</span>
                        ${escapeHtml(preview)}
                    </p>
                </div>
                <div style="display: flex; align-items: center; gap: 12px; padding-top: 10px; border-top: 1px solid #f0f0f0; margin-top: 8px;">
                    <div style="width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, #2563eb 0%, #60a5fa 100%); color: white; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 16px; flex-shrink: 0; box-shadow: 0 2px 8px rgba(37, 99, 235, 0.2); transition: all 0.3s ease;">
                        ${conversation.student.name.charAt(0).toUpperCase()}
                    </div>
                    <div style="flex: 1; min-width: 0;">
                        <p style="margin: 0; color: #1f2937; font-size: 13px; font-weight: 600; word-break: break-word;">
                            <i class="ri-user-line" style="color: #2563eb; margin-right: 6px; font-size: 12px;"></i>
                            ${escapeHtml(conversation.student.name)}
                        </p>
                        <p style="margin: 3px 0 0 0; color: #9ca3af; font-size: 11px;">Student</p>
                    </div>
                </div>
            `;

            // HOVER EFFECTS
            card.addEventListener('mouseenter', function () {
                this.style.transform = 'translateX(8px) translateY(-2px)';
                this.style.boxShadow = '0 12px 32px rgba(37, 99, 235, 0.18)';
                this.style.borderLeftColor = '#1d4ed8';
                this.style.background = 'linear-gradient(135deg, #ffffff 0%, #f0f7ff 100%)';

                const h3 = this.querySelector('h3');
                if (h3) h3.style.color = '#2563eb';

                const preview = this.querySelector('p[style*="f9fafb"]');
                if (preview) {
                    preview.style.background = 'linear-gradient(135deg, #fff5f0 0%, #ffe8dd 100%)';
                    preview.style.borderLeftColor = '#ff5a1a';
                }

                const button = this.querySelectorAll('span')[2];
                if (button && button.textContent.includes('Open')) {
                    button.style.transform = 'scale(1.08) translateY(-2px)';
                    button.style.boxShadow = '0 6px 20px rgba(255, 107, 53, 0.4)';
                }

                const avatar = this.querySelector('[style*="border-radius: 50%"]');
                if (avatar) {
                    avatar.style.transform = 'scale(1.1)';
                    avatar.style.boxShadow = '0 4px 16px rgba(37, 99, 235, 0.4)';
                }
            });

            card.addEventListener('mouseleave', function () {
                this.style.transform = 'translateX(0) translateY(0)';
                this.style.boxShadow = '0 2px 12px rgba(0, 0, 0, 0.06)';
                this.style.borderLeftColor = '#2563eb';
                this.style.background = 'linear-gradient(135deg, #ffffff 0%, #f8fafb 100%)';

                const h3 = this.querySelector('h3');
                if (h3) h3.style.color = '#1f2937';

                const preview = this.querySelector('p[style*="f9fafb"]');
                if (preview) {
                    preview.style.background = 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)';
                    preview.style.borderLeftColor = '#ff6b35';
                }

                const button = this.querySelectorAll('span')[2];
                if (button) {
                    button.style.transform = 'scale(1) translateY(0)';
                    button.style.boxShadow = '0 4px 12px rgba(255, 107, 53, 0.3)';
                }

                const avatar = this.querySelector('[style*="border-radius: 50%"]');
                if (avatar) {
                    avatar.style.transform = 'scale(1)';
                    avatar.style.boxShadow = '0 2px 8px rgba(37, 99, 235, 0.2)';
                }
            });

            card.addEventListener('click', function () {
                console.log('🎯 CARD CLICKED - opening chat for:', conversation.student.name);
                openChatWithStudent(conversation, currentMessagesData);
            });

            messageBox.appendChild(card);
        });

        console.log('✅ All unique conversation cards created');
    });
}

// ===== GO BACK TO MESSAGES =====
function goBackToMessages() {
    console.log('goBackToMessages called');
    loadMessages();
}

// ===== DELETE CONVERSATION =====
function deleteConversation(studentId, apartmentId) {
    console.log('🗑️ Delete called for student:', studentId, 'apartment:', apartmentId);

    showConfirm('Delete this entire conversation?', function (confirmed) {
        if (confirmed) {
            showLoader('Deleting conversation...');

            const payload = {
                student_id: parseInt(studentId),
                apartment_id: parseInt(apartmentId)
            };

            console.log('📤 Sending to API:', payload);
            console.log('🔗 URL: /backend/api/messages/delete.php');

            fetch('/backend/api/messages/delete.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            })
                .then(res => {
                    console.log('📥 Got response, status:', res.status);
                    return res.text();
                })
                .then(text => {
                    console.log('📄 Response text:', text);

                    const data = JSON.parse(text);
                    hideLoader();

                    if (data.status === 'success') {
                        showToast('✅ Deleted! ' + data.deleted_count + ' messages removed', 'success');
                        setTimeout(() => goBackToMessages(), 1000);
                    } else {
                        showToast('❌ ' + (data.message || 'Delete failed'), 'error');
                    }
                })
                .catch(err => {
                    hideLoader();
                    console.error('❌ Error:', err);
                    showToast('❌ Error: ' + err.message, 'error');
                });
        }
    });
}

// ===== SEND LANDLORD REPLY =====
async function sendLandlordReply(studentId, apartmentId) {
    const replyInput = document.getElementById('landlordReplyTextarea');
    const message = replyInput.value.trim();

    if (!message || message.length < 2) {
        showToast('Please type a message', 'warning');
        return;
    }

    showLoader('Sending reply...');

    try {
        const response = await sendMessage(studentId, apartmentId, message);
        hideLoader();

        if (response.status === 'success') {
            showToast('✅ Reply sent!', 'success');
            replyInput.value = '';
            setTimeout(() => goBackToMessages(), 500);
        } else {
            showToast(response.message || 'Failed to send', 'error');
        }
    } catch (error) {
        hideLoader();
        showToast('Error: ' + error.message, 'error');
    }
}

// ===== GET APARTMENTS BY LANDLORD =====
async function getApartmentsByLandlord() {
    return await apiCall('/backend/apartments/get.php?landlord=true', 'GET');
}

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', function () {
    const dashboardBtn = document.getElementById("dashboardBtn");
    const listingsBtn = document.getElementById("listingsBtn");
    const addApartmentBtn = document.getElementById("addApartmentBtn");
    const messagesBtn = document.getElementById("messagesBtn");
    const profileBtn = document.getElementById("profileBtn");
    const logoutBtn = document.getElementById("logoutBtn");

    const sections = {
        dashboard: document.getElementById("dashboardSection"),
        listings: document.getElementById("listingsSection"),
        addApartment: document.getElementById("addApartmentSection"),
        messages: document.getElementById("messagesSection")
    };

    const form = document.getElementById("listingForm");
    const table = document.getElementById("listingTable");
    let listings = [];

    function hideAllSections() {
        Object.values(sections).forEach(s => s.style.display = "none");
        document.querySelectorAll('.sidebar li').forEach(li => li.classList.remove('active'));
    }

    dashboardBtn.addEventListener("click", () => {
        hideAllSections();
        sections.dashboard.style.display = "block";
        dashboardBtn.classList.add('active');
        updateDashboard();
    });

    listingsBtn.addEventListener("click", () => {
        hideAllSections();
        sections.listings.style.display = "block";
        listingsBtn.classList.add('active');
        displayListings();
    });

    addApartmentBtn.addEventListener("click", () => {
        hideAllSections();
        sections.addApartment.style.display = "block";
        addApartmentBtn.classList.add('active');
        form.reset();
        document.getElementById("imagePreview").innerHTML = "";
    });

    messagesBtn.addEventListener("click", () => {
        console.log('📍 Messages button clicked');
        hideAllSections();
        sections.messages.style.display = "block";
        messagesBtn.classList.add('active');
        loadMessages();
    });

    profileBtn.addEventListener("click", () => {
        window.location.href = "landlord-profile.html";
    });

    logoutBtn.addEventListener("click", logout);

    // ✅ INITIALIZE IMAGE PREVIEW
    const imageInput = document.getElementById('image');
    const imagePreview = document.getElementById('imagePreview');

    if (imageInput && imagePreview) {
        imageInput.addEventListener('change', function () {
            console.log('🖼️ Image input changed');

            if (this.files && this.files[0]) {
                const validation = validateImage(this.files[0]);

                if (!validation.valid) {
                    showToast(validation.error, 'error');
                    this.value = '';
                    imagePreview.innerHTML = '';
                    return;
                }

                const reader = new FileReader();
                reader.onload = function (e) {
                    console.log('✅ Image loaded successfully');
                    imagePreview.innerHTML = `<img src="${e.target.result}" alt="Preview" style="max-width: 100%; max-height: 300px; border-radius: 8px;">`;
                };
                reader.readAsDataURL(this.files[0]);
            }
        });
    } else {
        console.error('❌ Image input or preview element not found');
    }

    form.addEventListener("submit", async function (e) {
        e.preventDefault();

        if (!requirePermission('create_apartment')) return;

        const title = document.getElementById("title").value.trim();
        const location = document.getElementById("location").value.trim();
        const price = document.getElementById("price").value.trim();
        const roomType = document.getElementById("roomType").value;
        const imageFile = document.getElementById("image").files[0];

        document.querySelectorAll('.form-error').forEach(el => el.textContent = "");

        let isValid = true;
        if (!title || title.length < 5) {
            document.getElementById("titleError").textContent = "Title must be at least 5 characters";
            isValid = false;
        }
        if (!location || location.length < 3) {
            document.getElementById("locationError").textContent = "Location must be at least 3 characters";
            isValid = false;
        }
        if (!roomType) {
            document.getElementById("roomError").textContent = "Please select a room type";
            isValid = false;
        }
        if (!price || isNaN(price) || price <= 0) {
            document.getElementById("priceError").textContent = "Please enter a valid price";
            isValid = false;
        }
        if (!imageFile) {
            document.getElementById("imageError").textContent = "Please select an image";
            isValid = false;
        }

        const selectedAmenities = document.querySelectorAll('input.amenity:checked');
        if (selectedAmenities.length === 0) {
            document.getElementById("amenitiesError").textContent = "Please select at least one amenity";
            isValid = false;
        }

        if (!isValid) {
            showToast('Please fix the errors above', 'error');
            return;
        }

        showLoader('Uploading image...');
        const uploadResponse = await uploadImage(imageFile);
        hideLoader();

        if (uploadResponse.status !== 'success') {
            showToast('Failed to upload image', 'error');
            return;
        }

        const imagePath = uploadResponse.data.url || uploadResponse.data.filename;
        if (!imagePath) {
            showToast('Image uploaded but no path returned', 'error');
            return;
        }

        const amenities = Array.from(selectedAmenities).map(cb => cb.value);

        showLoader('Creating apartment...');
        const response = await createApartment({
            title, location, price, room_type: roomType, amenities, image_path: imagePath, description: ''
        });
        hideLoader();

        if (response.status !== 'success') {
            showToast(response.message || 'Failed to create apartment', 'error');
            return;
        }

        showToast('✅ Apartment added successfully!', 'success');
        form.reset();
        document.getElementById("imagePreview").innerHTML = "";
        hideAllSections();
        sections.dashboard.style.display = "block";
        dashboardBtn.classList.add('active');
        updateDashboard();
    });

    async function updateDashboard() {
        showLoader('Loading dashboard...');
        const apartmentsResponse = await getApartmentsByLandlord();
        const messagesResponse = await getMessages();
        hideLoader();

        listings = apartmentsResponse.status === 'success' ? apartmentsResponse.data : [];
        const messages = messagesResponse.status === 'success' ? messagesResponse.data : [];

        document.getElementById("listingCount").textContent = listings.length;
        document.getElementById("messageCount").textContent = messages.length;
        document.getElementById("messageBadge").textContent = messages.length;
    }

    async function displayListings() {
        showLoader('Loading listings...');
        const response = await getApartmentsByLandlord();
        hideLoader();

        table.innerHTML = "";

        if (response.status !== 'success' || !response.data || response.data.length === 0) {
            table.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 40px; color: #999;">No listings yet!</td></tr>';
            return;
        }

        listings = response.data;
        listings.forEach(apartment => {
            const row = document.createElement("tr");
            const formattedPrice = Number(apartment.price).toLocaleString();
            row.innerHTML = `
                <td><img src="${apartment.image_path}" alt="${apartment.title}" class="listing-img"></td>
                <td><strong>${escapeHtml(apartment.title)}</strong></td>
                <td>${escapeHtml(apartment.location)}</td>
                <td>KSh ${formattedPrice}</td>
                <td>
                    <button class="edit-btn" onclick="editListing(${apartment.id})"><i class="ri-edit-line"></i> Edit</button>
                    <button class="delete-btn" onclick="deleteListing(${apartment.id})"><i class="ri-delete-bin-line"></i> Delete</button>
                </td>
            `;
            table.appendChild(row);
        });
    }

    window.deleteListing = async function (apartmentId) {
        showConfirm('Delete this listing?', async function (confirmed) {
            if (confirmed) {
                showLoader('Deleting...');
                const response = await deleteApartment(apartmentId);
                hideLoader();

                if (response.status === 'success') {
                    showToast('✅ Deleted!', 'success');
                    displayListings();
                    updateDashboard();
                } else {
                    showToast(response.message || 'Failed', 'error');
                }
            }
        });
    }

    window.editListing = function (apartmentId) {
        const apartment = listings.find(a => a.id === apartmentId);
        if (!apartment) {
            showToast('Not found', 'error');
            return;
        }

        document.getElementById("title").value = apartment.title;
        document.getElementById("location").value = apartment.location;
        document.getElementById("price").value = apartment.price;
        document.getElementById("roomType").value = apartment.room_type;

        const checkboxes = document.querySelectorAll('input.amenity');
        checkboxes.forEach(box => {
            box.checked = apartment.amenities && apartment.amenities.includes(box.value);
        });

        hideAllSections();
        sections.addApartment.style.display = "block";
        addApartmentBtn.classList.add('active');
        showToast('ℹ️ Edit and submit', 'info');
    }

    hideAllSections();
    sections.dashboard.style.display = "block";
    dashboardBtn.classList.add('active');
    updateDashboard();
});