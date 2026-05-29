// ─── Map Globals ───────────────────────────────────────────

    let locMap, hospMap, trackMap;

    let trackAmbMarker, tl1Marker, tl2Marker;

    const tollygunge = [22.4955, 88.3476];

    // Use standard OpenStreetMap colorful tiles

    const mapTiles = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

    const userIcon = L.divIcon({

        className: 'custom-div-icon',

        html: `<div class="user-dot"></div>`,

        iconSize: [16, 16],

        iconAnchor: [8, 8]

    });

    const hospIcon = L.divIcon({

        className: 'custom-div-icon',

        html: `<div class="hospital-pin"><svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"></path><circle cx="7" cy="17" r="2"></circle><path d="M9 17h6"></path><circle cx="17" cy="17" r="2"></circle></svg></div>`,

        iconSize: [32, 32],

        iconAnchor: [16, 16]

    });

    const ambulanceIcon = L.divIcon({

        className: 'custom-div-icon',

        html: `<div class="hospital-pin" style="background:var(--accent-red);font-size:16px;box-shadow:0 0 14px var(--accent-red-glow);border-color:#fff;">🚑</div>`,

        iconSize: [32, 32],

        iconAnchor: [16, 16]

    });

    window.onload = function () {

        // Map 1: Location Selection

        locMap = L.map('loc-map-container', { zoomControl: false, attributionControl: false }).setView(tollygunge, 15);

        L.tileLayer(mapTiles, { maxZoom: 20 }).addTo(locMap);

        // Map 2: Hospital List

        hospMap = L.map('hosp-map-container', { zoomControl: false, attributionControl: false, dragging: false }).setView(tollygunge, 14);

        L.tileLayer(mapTiles, { maxZoom: 20 }).addTo(hospMap);

        L.marker(tollygunge, { icon: userIcon }).addTo(hospMap);

        L.marker([22.4925, 88.3456], { icon: hospIcon }).addTo(hospMap);

        L.marker([22.4975, 88.3440], { icon: hospIcon }).addTo(hospMap);

        L.marker([22.4938, 88.3662], { icon: hospIcon }).addTo(hospMap);

        L.marker([22.5085, 88.3630], { icon: hospIcon }).addTo(hospMap);

        // Map 3: Live Tracking

        trackMap = L.map('track-map-container', { zoomControl: false, attributionControl: false }).setView([22.4940, 88.3466], 15);

        L.tileLayer(mapTiles, { maxZoom: 20 }).addTo(trackMap);

        // Trigger screen entrance animation

        document.getElementById('home-screen').classList.add('fade-enter');

        // Initialize Safety SOS System
        initSafetySystem();

    };

    // ─── Navigation ───────────────────────────────────────────

    function navigate(screenId) {

        const currentActive = document.querySelector('.screen.active');

        if (currentActive) {

            currentActive.classList.add('fade-exit');

            setTimeout(() => {

                currentActive.classList.remove('active', 'fade-exit');

            }, 180);

        }

        setTimeout(() => {

            const target = document.getElementById(screenId);

            target.classList.add('active', 'fade-enter');

            setTimeout(() => target.classList.remove('fade-enter'), 400);

        }, 180);

        // Map invalidation

        if (screenId === 'location-screen' && locMap) setTimeout(() => locMap.invalidateSize(), 260);

        if (screenId === 'hospital-list-screen' && hospMap) setTimeout(() => hospMap.invalidateSize(), 260);

        if (screenId === 'tracking-screen' && trackMap) setTimeout(() => trackMap.invalidateSize(), 260);

        // Profile view/edit reset

        if (screenId === 'profile-screen') {

            document.getElementById('profile-view-mode').style.display = 'block';

            document.getElementById('profile-edit-mode').style.display = 'none';

        }

    }

    // ─── Theme Toggle ─────────────────────────────────────────

    function toggleTheme() {

        const container = document.getElementById('app-container');

        const toggleBtn = document.getElementById('theme-toggle-btn');

        container.classList.toggle('light-theme');

        const isLight = container.classList.contains('light-theme');

        if (isLight) {

            toggleBtn.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`;

        } else {

            toggleBtn.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`;

        }

    }

    // ─── Severity Selector ────────────────────────────────────

    function setSeverity(el, type) {

        document.querySelectorAll('.severity-pill').forEach(p => p.classList.remove('active'));

        el.classList.add('active');

    }

    // ─── Condition Chip Toggle ────────────────────────────────

    function toggleChip(el) {

        el.classList.toggle('active');

    }

    // ─── Hospital Card Expand ─────────────────────────────────

    function toggleHospitalCard(el) {

        el.classList.toggle('expanded');

    }

    // ─── Payment Fields ───────────────────────────────────────

    function togglePaymentFields() {

        const method = document.getElementById('payment-method').value;

        document.getElementById('upi-fields').style.display = method === 'upi' ? 'block' : 'none';

        document.getElementById('card-fields').style.display = method === 'card' ? 'block' : 'none';

        document.getElementById('cash-fields').style.display = method === 'cash' ? 'block' : 'none';

    }

    // ─── Payment Processing ───────────────────────────────────

    function processPayment() {

        const patientName = document.getElementById('patient-name').value;

        const patientPhone = document.getElementById('patient-phone').value;

        if (!patientName || !patientPhone) {

            alert('Please fill in patient name and phone number on the previous screen.');

            navigate('booking-screen');

            return;

        }

        const btn = document.getElementById('pay-btn');

        const method = document.getElementById('payment-method').value;

        btn.innerHTML = `<span style="display:flex;align-items:center;gap:8px;"><span style="width:14px;height:14px;border:2px solid rgba(255,255,255,0.5);border-top-color:white;border-radius:50%;animation:typingBounce 0.6s linear infinite;"></span> Authenticating...</span>`;

        btn.disabled = true;

        btn.style.opacity = '0.75';

        setTimeout(() => {

            btn.innerHTML = method === 'cash' ? '⌛ Confirming Booking...' : '⌛ Processing Payment...';

        }, 1200);

        setTimeout(() => {

            btn.innerHTML = '✅ Payment Successful!';

            btn.style.background = 'linear-gradient(135deg, #10B981 0%, #059669 100%)';

            btn.style.boxShadow = '0 8px 24px -6px rgba(16,185,129,0.5)';

            btn.style.opacity = '1';

            setTimeout(() => {

                navigate('tracking-screen');

                startTrackingPhase1();

                // Reset

                btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg> Pay & Confirm ₹1,200';

                btn.disabled = false;

                btn.style.background = '';

                btn.style.boxShadow = '';

            }, 1200);

        }, 2800);

    }

    // ─── Tracking Phase 1 ─────────────────────────────────────

    function startTrackingPhase1() {

        const startPoint = [22.4925, 88.3456];

        const endPoint = tollygunge;

        document.getElementById('tracking-title').innerText = 'Ambulance En Route';

        document.getElementById('phase2-btn').style.display = 'none';

        trackMap.eachLayer(layer => {

            if (layer instanceof L.Marker || layer instanceof L.Polyline || layer instanceof L.CircleMarker)

                trackMap.removeLayer(layer);

        });

        // Glowing route line

        L.polyline([startPoint, endPoint], {

            color: '#00D1FF', weight: 4,

            dashArray: '10, 8',

            opacity: 0.85

        }).addTo(trackMap);

        L.marker(endPoint, { icon: userIcon }).addTo(trackMap);

        tl1Marker = L.circleMarker([22.4935, 88.3462], { color: 'white', weight: 2, fillColor: '#EF4444', fillOpacity: 1, radius: 8 }).addTo(trackMap);

        tl2Marker = L.circleMarker([22.4945, 88.3470], { color: 'white', weight: 2, fillColor: '#EF4444', fillOpacity: 1, radius: 8 }).addTo(trackMap);

        trackAmbMarker = L.marker(startPoint, { icon: ambulanceIcon }).addTo(trackMap);

        trackMap.fitBounds(L.latLngBounds([startPoint, endPoint]), { padding: [30, 30] });

        const etaEl = document.getElementById('eta');

        const etaSub = document.getElementById('eta-subtitle');

        const trafficTxt = document.getElementById('traffic-text');

        const trafficBanner = document.getElementById('traffic-banner');

        etaEl.innerText = '8 Min';

        etaSub.innerText = 'Away from your location';

        trafficTxt.innerText = 'Connecting to Traffic Control IoT...';

        setTimeout(() => { trafficTxt.innerText = 'Signal Override Active — securing green corridor...'; }, 1000);

        setTimeout(() => {

            tl1Marker.setStyle({ fillColor: '#10B981', color: '#6EE7B7' });

            trafficBanner.style.background = 'rgba(16,185,129,0.07)';

            trafficBanner.style.borderColor = 'rgba(16,185,129,0.25)';

            trafficBanner.style.color = 'var(--accent-green)';

            trafficBanner.querySelector('div').style.background = 'var(--accent-green)';

            trafficBanner.querySelector('div').style.boxShadow = '0 0 8px var(--accent-green)';

            trafficTxt.innerText = '🟢 Upcoming intersection signal turned GREEN.';

        }, 2000);

        setTimeout(() => {

            etaEl.innerText = '4 Min';

            etaEl.style.animation = 'none';

            setTimeout(() => { etaEl.style.animation = ''; }, 10);

            trackAmbMarker.setLatLng([22.4940, 88.3466]);

        }, 2500);

        setTimeout(() => {

            tl2Marker.setStyle({ fillColor: '#10B981', color: '#6EE7B7' });

            trafficTxt.innerText = '🟢 Tollygunge crossing cleared. Ambulance on priority route.';

        }, 4500);

        setTimeout(() => {

            etaEl.innerText = '1 Min';

            trackAmbMarker.setLatLng([22.4948, 88.3472]);

        }, 5000);

        setTimeout(() => {

            etaEl.innerText = '🟢 Arrived!';

            etaEl.style.fontSize = '36px';

            etaSub.innerText = 'Please board the ambulance safely';

            trackAmbMarker.setLatLng(endPoint);

            trafficTxt.innerText = '✅ Ambulance has safely arrived at patient location.';

            document.getElementById('phase2-btn').style.display = 'flex';

        }, 7500);

    }

    // ─── Tracking Phase 2 ─────────────────────────────────────

    function startTrackingPhase2() {

        const startPoint = tollygunge;

        const endPoint = [22.4925, 88.3456];

        document.getElementById('phase2-btn').style.display = 'none';

        document.getElementById('tracking-title').innerText = 'En Route to Hospital';

        document.getElementById('eta').style.fontSize = '52px';

        trackMap.eachLayer(layer => {

            if (layer instanceof L.Marker || layer instanceof L.Polyline || layer instanceof L.CircleMarker)

                trackMap.removeLayer(layer);

        });

        L.polyline([startPoint, endPoint], { color: '#EF4444', weight: 5, opacity: 0.9 }).addTo(trackMap);

        L.marker(endPoint, { icon: hospIcon }).addTo(trackMap);

        trackAmbMarker = L.marker(startPoint, { icon: ambulanceIcon }).addTo(trackMap);

        trackMap.fitBounds(L.latLngBounds([startPoint, endPoint]), { padding: [30, 30] });

        const etaEl = document.getElementById('eta');

        const etaSub = document.getElementById('eta-subtitle');

        const trafficTxt = document.getElementById('traffic-text');

        etaEl.innerText = '7 Min';

        etaSub.innerText = 'To M R Bangur Emergency Ward';

        trafficTxt.innerText = 'Patient secured. Initiating green corridor transport...';

        setTimeout(() => { etaEl.innerText = '5 Min'; trackAmbMarker.setLatLng([22.4948, 88.3472]); }, 2000);

        setTimeout(() => { trafficTxt.innerText = '🟢 Traffic cleared by local police. Maintaining emergency speed.'; }, 3500);

        setTimeout(() => { etaEl.innerText = '2 Min'; trackAmbMarker.setLatLng([22.4940, 88.3466]); }, 5000);

        setTimeout(() => {

            etaEl.innerText = '🏥 Arrived!';

            etaEl.style.fontSize = '32px';

            etaSub.innerText = 'Patient transferred to Emergency Unit';

            trackAmbMarker.setLatLng(endPoint);

            trafficTxt.innerText = '✅ Emergency journey completed safely.';

            setTimeout(() => { navigate('review-screen'); resetRating(); }, 3000);

        }, 8000);

    }

    // ─── Star Rating ──────────────────────────────────────────

    let currentRating = 0;

    function rateStar(stars) {

        currentRating = stars;

        for (let i = 1; i <= 5; i++) {

            const s = document.getElementById('star-' + i);

            const isLight = document.getElementById('app-container').classList.contains('light-theme');
            s.style.color = i <= stars ? 'var(--accent-yellow)' : (isLight ? 'rgba(15,23,42,0.12)' : 'rgba(255,255,255,0.1)');

            s.style.textShadow = i <= stars ? '0 0 10px var(--accent-yellow)' : 'none';

            if (i === stars) {

                s.style.transform = 'scale(1.3) rotate(10deg)';

                setTimeout(() => { s.style.transform = 'scale(1)'; }, 200);

            }

        }

    }

    function resetRating() {

        currentRating = 0;

        const isLight = document.getElementById('app-container').classList.contains('light-theme');

        for (let i = 1; i <= 5; i++) {

            const s = document.getElementById('star-' + i);

            s.style.color = isLight ? 'rgba(15,23,42,0.12)' : 'rgba(255,255,255,0.1)';

            s.style.textShadow = 'none';

        }

    }

    function submitReview() { navigate('home-screen'); }

    // ─── Profile ──────────────────────────────────────────────

    function toggleProfileEdit() {

        const v = document.getElementById('profile-view-mode');

        const e = document.getElementById('profile-edit-mode');

        v.style.display = v.style.display === 'none' ? 'block' : 'none';

        e.style.display = e.style.display === 'none' ? 'block' : 'none';

    }

    function saveProfile() {

        const name = document.getElementById('edit-name').value;

        const phone = document.getElementById('edit-phone').value;

        const blood = document.getElementById('edit-blood').value;

        const emContact = document.getElementById('edit-em-contact').value;

        const history = document.getElementById('edit-history').value;

        document.getElementById('display-name').innerText = name;

        document.getElementById('display-phone').innerText = phone;

        document.getElementById('display-blood').innerText = blood;

        document.getElementById('display-em-contact').innerText = emContact;

        document.getElementById('display-history').innerText = history || 'None';

        if (name) {

            const parts = name.split(' ');

            let init = parts[0][0];

            if (parts.length > 1) init += parts[parts.length - 1][0];

            document.getElementById('profile-initials').innerText = init.toUpperCase();
            
            const headerInit = document.getElementById('header-profile-initials');
            if (headerInit) headerInit.innerText = init.toUpperCase();

        }

        document.getElementById('patient-name').value = name;

        document.getElementById('patient-phone').value = phone.replace('+91 ', '');

        toggleProfileEdit();

    }

    // ─── Chatbot ──────────────────────────────────────────────

    function toggleChat() {

        const w = document.getElementById('chatbot-window');

        const isOpen = w.style.display === 'flex';

        w.style.display = isOpen ? 'none' : 'flex';

        if (!isOpen) w.style.animation = 'chatOpen 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards';

    }

    function sendSuggestion(text) {

        document.getElementById('chatbot-input').value = text;

        sendMessage();

    }

    function sendMessage() {

        const input = document.getElementById('chatbot-input');

        const text = input.value.trim();

        if (!text) return;

        addChatBubble(text, 'user');

        input.value = '';

        // Show typing indicator

        const typingDiv = document.createElement('div');

        typingDiv.className = 'msg bot';

        typingDiv.id = 'typing-indicator';

        typingDiv.innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div>';

        document.getElementById('chatbot-messages').appendChild(typingDiv);

        document.getElementById('chatbot-messages').scrollTop = 999999;

        setTimeout(() => {

            const typing = document.getElementById('typing-indicator');

            if (typing) typing.remove();

            let response = "I'm here to help. For critical emergencies, please call 102 immediately.";

            const low = text.toLowerCase();

            if (low.includes('eta') || low.includes('time')) response = '🚑 Your ambulance ETA is approximately 8 minutes. We\'re monitoring traffic in real-time.';

            else if (low.includes('first aid') || low.includes('help')) response = '🩹 Stay calm. If the patient is conscious: keep them still, apply gentle pressure to any wounds, and ensure an open airway. Help is on the way!';

            else if (low.includes('cost') || low.includes('price') || low.includes('fare')) response = '💳 BLS starts at ₹1,200. ALS (ICU) starts at ₹2,500. All prices include priority routing charges.';

            else if (low.includes('emergency') || low.includes('critical')) response = '🚨 If life-threatening, dial 102 immediately. I\'ve also alerted the nearest hospital about your case.';

            addChatBubble(response, 'bot');

        }, 1200);

    }

    function addChatBubble(text, sender) {

        const box = document.getElementById('chatbot-messages');

        const div = document.createElement('div');

        div.className = `msg ${sender}`;

        div.innerText = text;

        box.appendChild(div);

        box.scrollTop = box.scrollHeight;

    }
    document.getElementById('chatbot-input').addEventListener('keypress', (e) => {

        if (e.key === 'Enter') sendMessage();

    });

    // ─── Sensor Diagnostics & DSP Engine Variables ─────────────
    let sensorBuffer = []; 
    let currentPitch = 0;
    let currentRoll = 0;
    let inactivityCheckInterval = null;
    let logoClicks = 0;
    let lastLogoClick = 0;

    // Listen to orientation coordinates globally
    window.addEventListener('deviceorientation', (e) => {
        currentPitch = e.beta ? Math.round(e.beta) : 0;
        currentRoll = e.gamma ? Math.round(e.gamma) : 0;
    });

    // ══════════════════════════════════════════════════════════
    // resQ SMART EMERGENCY DETECTION & SOS SAFETY SYSTEM LOGIC
    // ══════════════════════════════════════════════════════════

    // ─── State & Storage Defaults ─────────────────────────────
    let safetySettings = {
        autoDetect: true,
        sensitivity: "Medium", // "Low", "Medium", "High"
        countdown: 10,
        sound: true,
        vibrate: true,
        autoSms: true
    };

    let emergencyContacts = [
        { id: 1, name: "Sarah Dev (Wife)", phone: "+91 98765 01234", relation: "Family", priority: true },
        { id: 2, name: "Dr. Alok Sen (Physician)", phone: "+91 99334 55667", relation: "Doctor", priority: false }
    ];

    let isInVerificationMode = false;
    let countdownInterval = null;
    let userInteractionTimeout = null;
    let remainingTime = 10;
    let userActivityState = "Active"; // "Active" | "Inactive"
    let lastSensorTrigger = 0;

    // Web Audio API Globals
    let audioCtx = null;
    let sirenOscillator = null;
    let sirenGainNode = null;
    let sirenInterval = null;
    let vibrationInterval = null;

    // ─── Safety Init ──────────────────────────────────────────
    function initSafetySystem() {
        loadSafetySystem();
        renderContacts();
        registerSettingsHandlers();
        
        // Hook secret logo tap sequence click counter (5 taps within 2s to test on un-accelerated desktop browsers)
        const logoGroup = document.querySelector('.header-logo-group');
        if (logoGroup) {
            logoGroup.addEventListener('click', () => {
                let now = Date.now();
                if (now - lastLogoClick < 500) {
                    logoClicks++;
                } else {
                    logoClicks = 1;
                }
                lastLogoClick = now;
                if (logoClicks >= 5) {
                    logoClicks = 0;
                    showToast("Test Sequence Triggered", "Accident simulated via secret tap gesture.");
                    triggerImpactDetected(9.8, "Secret Gesture");
                }
            });
        }

        // Auto-check motion sensing availability if allowed
        if (safetySettings.autoDetect) {
            if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission !== 'function') {
                window.addEventListener('devicemotion', handleDeviceMotion, true);
                const statusLbl = document.getElementById('sensor-permission-status');
                if (statusLbl) statusLbl.innerHTML = "Real-time motion sensing: 🟢 Active";
            }
        }
    }

    // ─── Storage Accessors ────────────────────────────────────
    function saveSafetySystem() {
        localStorage.setItem('resq_safety_settings', JSON.stringify(safetySettings));
        localStorage.setItem('resq_emergency_contacts', JSON.stringify(emergencyContacts));
    }

    function loadSafetySystem() {
        const storedSettings = localStorage.getItem('resq_safety_settings');
        const storedContacts = localStorage.getItem('resq_emergency_contacts');
        
        if (storedSettings) {
            safetySettings = JSON.parse(storedSettings);
        }
        if (storedContacts) {
            emergencyContacts = JSON.parse(storedContacts);
        }
        
        syncSettingsToUI();
    }

    function syncSettingsToUI() {
        const autoDetectChk = document.getElementById('setting-auto-detect');
        const sensitivityRange = document.getElementById('setting-sensitivity-range');
        const countdownRange = document.getElementById('setting-countdown-range');
        const soundChk = document.getElementById('setting-sound');
        const vibrateChk = document.getElementById('setting-vibrate');
        const autoSmsChk = document.getElementById('setting-autosms');
        
        if (autoDetectChk) autoDetectChk.checked = safetySettings.autoDetect;
        if (sensitivityRange) {
            let val = 2;
            if (safetySettings.sensitivity === "Low") val = 1;
            else if (safetySettings.sensitivity === "High") val = 3;
            sensitivityRange.value = val;
        }
        if (countdownRange) countdownRange.value = safetySettings.countdown;
        if (soundChk) soundChk.checked = safetySettings.sound;
        if (vibrateChk) vibrateChk.checked = safetySettings.vibrate;
        if (autoSmsChk) autoSmsChk.checked = safetySettings.autoSms;
        
        updateSettingsLabels();
    }

    function updateSettingsLabels() {
        const sensLbl = document.getElementById('lbl-setting-sensitivity');
        const countdownLbl = document.getElementById('lbl-setting-countdown');
        
        if (sensLbl) {
            let limit = "4.5G";
            if (safetySettings.sensitivity === "Low") limit = "8.0G";
            else if (safetySettings.sensitivity === "High") limit = "2.2G";
            sensLbl.innerText = `${safetySettings.sensitivity} (${limit})`;
        }
        if (countdownLbl) {
            countdownLbl.innerText = `${safetySettings.countdown} seconds`;
        }
    }

    // ─── Contacts Render ──────────────────────────────────────
    function renderContacts() {
        const container = document.getElementById('contacts-list-container');
        if (!container) return;
        
        container.innerHTML = "";
        
        if (emergencyContacts.length === 0) {
            container.innerHTML = `
                <div style="text-align:center; padding:30px; color:var(--text-gray); font-size:13px; background:var(--card-bg); border:1px solid var(--card-border); border-radius:18px;">
                    No emergency contacts added yet. Add a family member below.
                </div>
            `;
            return;
        }
        
        emergencyContacts.forEach(contact => {
            const initials = contact.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
            
            const card = document.createElement('div');
            card.className = "contact-card";
            card.innerHTML = `
                <div style="display:flex; align-items:center;">
                    <div class="contact-avatar ${contact.priority ? 'priority' : ''}">
                        ${initials}
                    </div>
                    <div class="contact-info" style="text-align:left;">
                        <div class="contact-name-row">
                            <span class="contact-name-txt" style="color:var(--text-main); font-weight:700;">${contact.name}</span>
                            <span class="contact-relation-badge">${contact.relation}</span>
                            ${contact.priority ? '<span class="priority-star" title="Priority SOS Contact" style="margin-left:4px;color:var(--accent-yellow);">★</span>' : ''}
                        </div>
                        <div class="contact-phone-txt">📞 ${contact.phone}</div>
                    </div>
                </div>
                <div class="contact-actions" style="display:flex; gap:12px; align-items:center;">
                    <button class="contact-btn" onclick="togglePriorityContact(${contact.id})" title="Toggle Priority Alert" style="font-size:14px;background:none;border:none;cursor:pointer;">
                        ${contact.priority ? '🔔' : '🔕'}
                    </button>
                    <button class="contact-btn delete" onclick="deleteContact(${contact.id})" title="Delete Contact" style="font-size:14px;background:none;border:none;cursor:pointer;">🗑️</button>
                </div>
            `;
            container.appendChild(card);
        });
    }

    // ─── Contacts Actions ─────────────────────────────────────
    function addContact() {
        const nameInput = document.getElementById('contact-name');
        const phoneInput = document.getElementById('contact-phone');
        const relationSelect = document.getElementById('contact-relation');
        const priorityChk = document.getElementById('contact-priority');
        
        if (!nameInput || !phoneInput) return;
        
        const name = nameInput.value.trim();
        const phone = phoneInput.value.trim();
        
        if (!name || !phone) {
            showToast("Invalid Input", "Please fill in contact name and phone number.", true);
            return;
        }
        
        // Simple validation
        if (!/^\+?[0-9\s-]{10,15}$/.test(phone.replace(/\s+/g, ''))) {
            showToast("Invalid Phone", "Please enter a valid phone number.", true);
            return;
        }
        
        const relation = relationSelect ? relationSelect.value : "Family";
        const priority = priorityChk ? priorityChk.checked : false;
        
        // If priority is checked, unset other priority contacts
        if (priority) {
            emergencyContacts.forEach(c => c.priority = false);
        }
        
        const newContact = {
            id: Date.now(),
            name,
            phone,
            relation,
            priority
        };
        
        emergencyContacts.push(newContact);
        saveSafetySystem();
        renderContacts();
        
        // Reset form
        nameInput.value = "";
        phoneInput.value = "";
        if (priorityChk) priorityChk.checked = false;
        
        showToast("Contact Saved", `${name} added to safety list.`);
    }

    window.deleteContact = function(id) {
        emergencyContacts = emergencyContacts.filter(c => c.id !== id);
        saveSafetySystem();
        renderContacts();
        showToast("Contact Removed", "Emergency contact deleted.");
    }

    window.togglePriorityContact = function(id) {
        emergencyContacts.forEach(c => {
            if (c.id === id) {
                c.priority = !c.priority;
                if (c.priority) {
                    // disable all others
                    emergencyContacts.forEach(other => {
                        if (other.id !== id) other.priority = false;
                    });
                }
            }
        });
        saveSafetySystem();
        renderContacts();
    }

    // ─── Real Motion Sensor Handlers ──────────────────────────
    function bindRealSensors() {
        const statusLbl = document.getElementById('sensor-permission-status');
        
        if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
            // iOS 13+ requires permission
            DeviceMotionEvent.requestPermission()
                .then(permissionState => {
                    if (permissionState === 'granted') {
                        window.addEventListener('devicemotion', handleDeviceMotion, true);
                        if (statusLbl) statusLbl.innerHTML = "Real-time motion sensing: 🟢 Active";
                        showToast("Calibration Successful", "Device motion sensors are active and monitoring.");
                    } else {
                        if (statusLbl) statusLbl.innerHTML = "Real-time motion sensing: ❌ Denied";
                        showToast("Permission Denied", "Sensor access denied. Real-time automatic detection is disabled.", true);
                    }
                })
                .catch(err => {
                    console.error(err);
                    if (statusLbl) statusLbl.innerHTML = "Real-time motion sensing: ❌ Error";
                });
        } else {
            // Non-iOS or older devices
            window.addEventListener('devicemotion', handleDeviceMotion, true);
            if (statusLbl) statusLbl.innerHTML = "Real-time motion sensing: 🟢 Active";
            showToast("Sensors Active", "Motion sensors are active and monitoring.");
        }
    }

    function calculateStdDev(values) {
        if (values.length === 0) return 0;
        let avg = values.reduce((sum, val) => sum + val, 0) / values.length;
        let squareDiffs = values.map(val => (val - avg) ** 2);
        let avgSquareDiff = squareDiffs.reduce((sum, val) => sum + val, 0) / values.length;
        return Math.sqrt(avgSquareDiff);
    }

    function handleDeviceMotion(event) {
        if (!safetySettings.autoDetect) return;
        
        let acc = event.accelerationIncludingGravity || event.acceleration;
        if (!acc) return;
        
        let x = acc.x || 0;
        let y = acc.y || 0;
        let z = acc.z || 0;
        
        let netForce = Math.sqrt(x*x + y*y + z*z) / 9.8;
        
        // Fetch rotation rates
        let rot = event.rotationRate;
        let rotMag = rot ? Math.sqrt((rot.alpha||0)*(rot.alpha||0) + (rot.beta||0)*(rot.beta||0) + (rot.gamma||0)*(rot.gamma||0)) : 0;
        
        // Push G-Force to circular buffer
        sensorBuffer.push(netForce);
        if (sensorBuffer.length > 30) sensorBuffer.shift();
        
        let stdDev = calculateStdDev(sensorBuffer);
        
        // Live Telemetry updates
        updateTelemetryUI(netForce, rotMag, currentPitch, currentRoll, sensorBuffer.length, stdDev);
        
        // Avoid multi-triggers within 10 seconds (cooldown period)
        let now = Date.now();
        if (now - lastSensorTrigger < 10000) return;
        
        // 1. Crash Detection
        let crashThreshold = 4.5;
        if (safetySettings.sensitivity === "Low") crashThreshold = 8.0;
        else if (safetySettings.sensitivity === "High") crashThreshold = 2.2;
        
        if (netForce > crashThreshold) {
            lastSensorTrigger = now;
            triggerImpactDetected(netForce, "Automatic Crash Detector");
            return;
        }
        
        // 2. Fall Detection
        if (netForce > 2.0 && sensorBuffer.length >= 10) {
            let containsFreeFall = false;
            for (let i = Math.max(0, sensorBuffer.length - 15); i < sensorBuffer.length - 2; i++) {
                if (sensorBuffer[i] < 0.45) {
                    containsFreeFall = true;
                    break;
                }
            }
            if (containsFreeFall) {
                lastSensorTrigger = now;
                triggerImpactDetected(netForce, "Automatic Fall Detector");
            }
        }
    }

    function updateTelemetryUI(gforce, rotation, pitch, roll, bufferLen, stdDev) {
        const gfLbl = document.getElementById('telemetry-gforce');
        const rotLbl = document.getElementById('telemetry-rot');
        const orientLbl = document.getElementById('telemetry-orient');
        const sampleLbl = document.getElementById('telemetry-samples');
        const activityLbl = document.getElementById('telemetry-activity');
        const activityBar = document.getElementById('telemetry-activity-bar');
        const statusPill = document.getElementById('telemetry-engine-status');
        const statusLbl = document.getElementById('telemetry-status-lbl');
        
        if (gfLbl) gfLbl.innerText = gforce.toFixed(2) + " G";
        if (rotLbl) rotLbl.innerText = Math.round(rotation) + "°/s";
        if (orientLbl) orientLbl.innerText = `Pitch: ${pitch}° · Roll: ${roll}°`;
        if (sampleLbl) sampleLbl.innerText = `Buffer: ${bufferLen}/30`;
        
        if (statusPill && statusLbl) {
            if (isInVerificationMode) {
                statusPill.className = "header-status calibrating";
                statusLbl.innerText = "Alarming";
            } else if (safetySettings.autoDetect) {
                statusPill.className = "header-status monitoring";
                statusLbl.innerText = "Monitoring";
            } else {
                statusPill.className = "header-status";
                statusLbl.innerText = "Inactive";
            }
        }
        
        if (activityLbl && activityBar) {
            let label = "Stable";
            if (stdDev > 0.4) label = "Heavy Motion";
            else if (stdDev > 0.15) label = "Active";
            else if (stdDev > 0.05) label = "Stable";
            else label = "Still / Motionless";
            
            activityLbl.innerText = label + " (" + stdDev.toFixed(3) + "G)";
            
            let pct = Math.min(100, Math.max(5, (stdDev / 0.5) * 100));
            activityBar.style.width = pct + "%";
            
            if (isInVerificationMode) {
                activityBar.className = "calibrating";
            } else if (stdDev > 0.12) {
                activityBar.className = "";
                activityBar.style.backgroundColor = "var(--primary)";
            } else {
                activityBar.className = "";
                activityBar.style.backgroundColor = "var(--accent-green)";
            }
        }
    }

    // ─── Impact Trigger & Countdown ───────────────────────────
    function triggerImpactDetected(force, source = "Sensor") {
        if (isInVerificationMode) return;
        
        isInVerificationMode = true;
        
        const overlay = document.getElementById('emergency-verification-overlay');
        if (overlay) overlay.style.display = 'flex';
        
        const forceLbl = document.getElementById('lbl-impact-force');
        if (forceLbl) forceLbl.innerText = force.toFixed(1) + "G";
        
        remainingTime = safetySettings.countdown;
        updateTimerUI();
        
        startSiren();
        startVibration();
        
        startInactivityAnalysis();
        
        countdownInterval = setInterval(() => {
            remainingTime--;
            updateTimerUI();
            
            if (remainingTime <= 0) {
                clearInterval(countdownInterval);
                countdownInterval = null;
                triggerEmergencySOS();
            }
        }, 1000);
    }

    function updateTimerUI() {
        const timerLbl = document.getElementById('emergency-timer-number');
        const timerSec = document.getElementById('emergency-timer-sec');
        const timerBar = document.getElementById('emergency-timer-bar');
        
        if (timerLbl) timerLbl.innerText = remainingTime;
        if (timerSec) timerSec.innerText = remainingTime;
        
        if (timerBar) {
            let percentage = remainingTime / safetySettings.countdown;
            let offset = 251.2 * (1 - percentage);
            timerBar.style.strokeDashoffset = offset;
        }
    }

    function cancelEmergencyAlert() {
        isInVerificationMode = false;
        
        if (countdownInterval) {
            clearInterval(countdownInterval);
            countdownInterval = null;
        }
        if (inactivityCheckInterval) {
            clearInterval(inactivityCheckInterval);
            inactivityCheckInterval = null;
        }
        
        stopSiren();
        stopVibration();
        
        const overlay = document.getElementById('emergency-verification-overlay');
        if (overlay) overlay.style.display = 'none';
        
        showToast("Safety Confirmed", "Emergency alarm canceled. Contacts will not be notified.");
    }

    // ─── Real Inactivity Analysis ─────────────────────────────
    function startInactivityAnalysis() {
        userActivityState = "Active";
        updateInactivityUI();
        
        if (inactivityCheckInterval) clearInterval(inactivityCheckInterval);
        
        let stillTime = 0;
        let lastStdDevs = [];
        
        inactivityCheckInterval = setInterval(() => {
            if (!isInVerificationMode) {
                clearInterval(inactivityCheckInterval);
                return;
            }
            
            let stdDev = calculateStdDev(sensorBuffer);
            lastStdDevs.push(stdDev);
            if (lastStdDevs.length > 6) lastStdDevs.shift(); 
            
            let isDeviceStill = lastStdDevs.length > 0 && lastStdDevs.every(sd => sd < 0.12);
            
            if (isDeviceStill) {
                stillTime += 0.5;
            } else {
                stillTime = 0;
                if (userActivityState === "Inactive") {
                    userActivityState = "Active";
                    updateInactivityUI();
                    showToast("Activity Detected", "Post-collision user movement detected. Timeout paused.");
                }
            }
            
            if (stillTime >= 3.0 && userActivityState === "Active") {
                userActivityState = "Inactive";
                updateInactivityUI();
                const simStatus = document.getElementById('sim-inactivity-status');
                if (simStatus) {
                    simStatus.innerText = "Unresponsive";
                    simStatus.className = "sim-val status-red";
                }
            }
        }, 4000);
    }

    function recordUserInteraction() {
        if (!isInVerificationMode) return;
        
        if (userActivityState === "Inactive") {
            userActivityState = "Active";
            updateInactivityUI();
            
            showToast("Activity Detected", "Detecting user motion. Countdown continues. Press 'I'm Safe' to cancel.");
            
            const simStatus = document.getElementById('sim-inactivity-status');
            if (simStatus) {
                simStatus.innerText = "Active Recovery";
                simStatus.className = "sim-val status-green";
            }
        }
    }

    function updateInactivityUI() {
        const activityStateLbl = document.getElementById('lbl-activity-state');
        const dotActivity = document.getElementById('dot-activity');
        
        if (activityStateLbl) activityStateLbl.innerText = userActivityState;
        if (dotActivity) {
            if (userActivityState === "Active") {
                dotActivity.style.background = "#10B981";
                dotActivity.style.boxShadow = "0 0 6px #10B981";
                dotActivity.style.animation = "none";
            } else {
                dotActivity.style.background = "#EF4444";
                dotActivity.style.boxShadow = "0 0 6px #EF4444";
            }
        }
    }

    // ─── Native Audio Siren & Vibration ────────────────────────
    function startSiren() {
        if (!safetySettings.sound) return;
        try {
            if (!audioCtx) {
                audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            }
            
            stopSiren();
            
            sirenOscillator = audioCtx.createOscillator();
            sirenGainNode = audioCtx.createGain();
            
            sirenOscillator.type = 'sine';
            sirenOscillator.frequency.setValueAtTime(440, audioCtx.currentTime); 
            sirenGainNode.gain.setValueAtTime(0.2, audioCtx.currentTime); 
            
            sirenOscillator.connect(sirenGainNode);
            sirenGainNode.connect(audioCtx.destination);
            sirenOscillator.start();
            
            let isHigh = false;
            sirenInterval = setInterval(() => {
                if (sirenOscillator) {
                    let targetFreq = isHigh ? 440 : 880;
                    sirenOscillator.frequency.exponentialRampToValueAtTime(targetFreq, audioCtx.currentTime + 0.35);
                    isHigh = !isHigh;
                }
            }, 400);
        } catch (e) {
            console.error("Web Audio siren blocked: ", e);
        }
    }

    function stopSiren() {
        if (sirenInterval) {
            clearInterval(sirenInterval);
            sirenInterval = null;
        }
        if (sirenOscillator) {
            try {
                sirenOscillator.stop();
                sirenOscillator.disconnect();
            } catch (e) {}
            sirenOscillator = null;
        }
    }

    function startVibration() {
        if (!safetySettings.vibrate) return;
        if (!navigator.vibrate) return;
        
        stopVibration();
        
        navigator.vibrate([300, 100, 300]);
        
        vibrationInterval = setInterval(() => {
            if (navigator.vibrate) {
                navigator.vibrate([300, 100, 300]);
            }
        }, 1500);
    }

    function stopVibration() {
        if (vibrationInterval) {
            clearInterval(vibrationInterval);
            vibrationInterval = null;
        }
        if (navigator.vibrate) {
            navigator.vibrate(0);
        }
    }

    // ─── SOS Trigger Action ───────────────────────────────────
    function triggerEmergencySOS() {
        isInVerificationMode = false;
        
        if (countdownInterval) {
            clearInterval(countdownInterval);
            countdownInterval = null;
        }
        if (userInteractionTimeout) {
            clearTimeout(userInteractionTimeout);
            userInteractionTimeout = null;
        }
        
        stopSiren();
        stopVibration();
        
        const overlay = document.getElementById('emergency-verification-overlay');
        if (overlay) overlay.style.display = 'none';
        
        let priorityContact = emergencyContacts.find(c => c.priority);
        if (!priorityContact && emergencyContacts.length > 0) {
            priorityContact = emergencyContacts[0];
        }
        
        let contactNames = emergencyContacts.map(c => c.name).join(", ");
        if (!contactNames) contactNames = "Emergency Responders";
        
        let gpsLink = "https://maps.google.com/?q=" + tollygunge[0] + "," + tollygunge[1];
        let smsMsg = `Emergency Alert from resQ.\nPossible accident detected.\nLive location: ${gpsLink}\nNo response detected from user.`;
        
        // Custom premium SMS toast display
        showToast(
            "SOS Alerts Transmitted!",
            `SMS sent to contacts (${contactNames}): "${smsMsg.substring(0, 68)}..."`
        );
        
        // Auto-fill existing ambulance request workflow
        autoFillSOSBooking();
    }

    function autoFillSOSBooking() {
        const pName = document.getElementById('patient-name');
        const pPhone = document.getElementById('patient-phone');
        const pAge = document.getElementById('patient-age');
        const pGender = document.getElementById('patient-gender');
        const pNotes = document.getElementById('patient-notes');
        const pType = document.getElementById('type');
        
        const profileName = document.getElementById('display-name').innerText || "Demo User";
        const profilePhone = document.getElementById('display-phone').innerText || "9876543210";
        const cleanPhone = profilePhone.replace('+91 ', '').replace(/\s+/g, '');
        
        if (pName) pName.value = profileName;
        if (pPhone) pPhone.value = cleanPhone;
        if (pAge) pAge.value = "28";
        if (pGender) pGender.value = "male";
        if (pType) pType.value = "Advanced Life Support"; 
        
        if (pNotes) {
            pNotes.value = "🚨 AUTOMATED SOS IMPACT ALERT:\nSevere collision detected by mobile sensors. User is unresponsive. Dispatch Advanced Life Support ICU ambulance immediately.";
        }
        
        const critPill = document.querySelector('.severity-pill.critical');
        if (critPill) {
            setSeverity(critPill, 'critical');
        }
        
        document.querySelectorAll('.chip-pill').forEach(chip => {
            if (chip.innerText.includes('Bleeding')) {
                chip.classList.add('active');
            } else {
                chip.classList.remove('active');
            }
        });
        
        showToast("SOS Escalation Active", "Auto-filled patient profiles and dispatched emergency routing.");
        
        // Navigate straight to booking details page
        navigate('booking-screen');
        
        // Inject notice banner
        let sosBanner = document.getElementById('sos-booking-banner');
        if (!sosBanner) {
            sosBanner = document.createElement('div');
            sosBanner.id = 'sos-booking-banner';
            sosBanner.style.background = 'rgba(239, 68, 68, 0.08)';
            sosBanner.style.border = '1px solid rgba(239, 68, 68, 0.25)';
            sosBanner.style.color = '#EF4444';
            sosBanner.style.padding = '12px';
            sosBanner.style.borderRadius = '14px';
            sosBanner.style.fontSize = '12px';
            sosBanner.style.fontWeight = '700';
            sosBanner.style.marginBottom = '16px';
            sosBanner.style.textAlign = 'left';
            sosBanner.innerHTML = '⚠️ resQ SOS AUTO-FILL ACTIVE: Review prefilled details and tap Proceed to Payment.';
            
            const bookingScreen = document.getElementById('booking-screen');
            const tracker = bookingScreen.querySelector('.step-tracker');
            if (tracker) {
                tracker.parentNode.insertBefore(sosBanner, tracker.nextSibling);
            }
        }
    }

    // ─── Settings UI Handlers ─────────────────────────────────
    function registerSettingsHandlers() {
        const autoDetectChk = document.getElementById('setting-auto-detect');
        const sensitivityRange = document.getElementById('setting-sensitivity-range');
        const countdownRange = document.getElementById('setting-countdown-range');
        const soundChk = document.getElementById('setting-sound');
        const vibrateChk = document.getElementById('setting-vibrate');
        const autoSmsChk = document.getElementById('setting-autosms');
        const addContactBtn = document.getElementById('btn-add-contact');
        const sensorPermsBtn = document.getElementById('btn-request-sensor-perms');
        const popupAudioBtn = document.getElementById('popup-audio-toggle');
        const appContainer = document.getElementById('app-container');
        
        if (autoDetectChk) {
            autoDetectChk.addEventListener('change', () => {
                safetySettings.autoDetect = autoDetectChk.checked;
                saveSafetySystem();
            });
        }
        
        if (sensitivityRange) {
            sensitivityRange.addEventListener('input', () => {
                let val = parseInt(sensitivityRange.value);
                if (val === 1) safetySettings.sensitivity = "Low";
                else if (val === 2) safetySettings.sensitivity = "Medium";
                else if (val === 3) safetySettings.sensitivity = "High";
                saveSafetySystem();
                updateSettingsLabels();
            });
        }
        
        if (countdownRange) {
            countdownRange.addEventListener('input', () => {
                safetySettings.countdown = parseInt(countdownRange.value);
                saveSafetySystem();
                updateSettingsLabels();
            });
        }
        
        if (soundChk) {
            soundChk.addEventListener('change', () => {
                safetySettings.sound = soundChk.checked;
                saveSafetySystem();
            });
        }
        
        if (vibrateChk) {
            vibrateChk.addEventListener('change', () => {
                safetySettings.vibrate = vibrateChk.checked;
                saveSafetySystem();
            });
        }
        
        if (autoSmsChk) {
            autoSmsChk.addEventListener('change', () => {
                safetySettings.autoSms = autoSmsChk.checked;
                saveSafetySystem();
            });
        }
        
        if (addContactBtn) {
            addContactBtn.addEventListener('click', addContact);
        }
        
        if (sensorPermsBtn) {
            sensorPermsBtn.addEventListener('click', bindRealSensors);
        }
        
        if (popupAudioBtn) {
            popupAudioBtn.addEventListener('click', () => {
                safetySettings.sound = !safetySettings.sound;
                popupAudioBtn.innerText = safetySettings.sound ? "🔊 Sound Alert On" : "🔇 Sound Alert Muted";
                if (safetySettings.sound) {
                    startSiren();
                } else {
                    stopSiren();
                }
                saveSafetySystem();
                if (soundChk) soundChk.checked = safetySettings.sound;
            });
        }
        
        const btnSafe = document.getElementById('btn-confirm-safe');
        if (btnSafe) btnSafe.addEventListener('click', cancelEmergencyAlert);
        
        const btnHelp = document.getElementById('btn-request-help');
        if (btnHelp) btnHelp.addEventListener('click', () => {
            triggerEmergencySOS();
        });
        
        if (appContainer) {
            appContainer.addEventListener('mousedown', recordUserInteraction);
            appContainer.addEventListener('touchstart', recordUserInteraction);
        }
    }



    // ─── Toast System ─────────────────────────────────────────
    function showToast(title, desc, isError = false) {
        const existing = document.querySelector('.resq-toast');
        if (existing) existing.remove();
        
        const toast = document.createElement('div');
        toast.className = `resq-toast ${isError ? 'toast-error' : ''}`;
        toast.innerHTML = `
            <div class="toast-icon">${isError ? '⚠️' : '📱'}</div>
            <div class="toast-body">
                <div class="toast-title" style="text-align:left;">${title}</div>
                <div class="toast-desc" style="text-align:left;">${desc}</div>
            </div>
        `;
        
        document.getElementById('app-container').appendChild(toast);
        
        setTimeout(() => {
            toast.classList.add('toast-slide-out');
            setTimeout(() => toast.remove(), 400);
        }, 4500);
    }


