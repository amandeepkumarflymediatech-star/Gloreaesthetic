/* =================================================================
   Glore Aesthetic — Booking Modal V2 (Vanilla JS)
   ================================================================= */
(function () {
    'use strict';

    const ROOT = window.BM_ROOT || '';
    const CSRF = window.BM_CSRF || '';

    /* ── State ──────────────────────────────────────────────── */
    const state = {
        currentStep:        1,
        selectedServices:   [],   // [{ id, name, duration }]
        preSelectedId:      null, // from data-service-id
        selectedDate:       null,
        selectedSlot:       null,
        customerData:       {},
        otpVerified:        false,
        sessionToken:       '',
        calYear:            0,
        calMonth:           0,
        resendInterval:     null,
        retResendInterval:  null,
        isReturning:        false,
        monthStatus:        {},   // { 'YYYY-MM-DD': 'available'|'off'|'closed'|'full'|'partial'|'past'|'recurring_off' }
        monthStatusKey:     '',   // 'YYYY-MM' cache key
        customerId:         null,
    };

    /* ── DOM refs ────────────────────────────────────────────── */
    let overlay, modal, closeBtn, backBtn, nextBtn, footerStatus;
    let stepPanels, stepDots;
    let servicesGrid, catSelect, selectionStrip, preSelectBanner;
    let calTitle, calGrid, calPrev, calNext, slotsWrap, calLegend;
    let firstNameEl, lastNameEl, phoneEl, emailEl;
    let sendOtpBtn, otpWrap, otpCodeEl, verifyOtpBtn, resendBtn, resendTimerEl, otpStatus;
    let newForm, retForm;
    let retEmailEl, retSendOtpBtn, retOtpWrap, retOtpCodeEl, retVerifyOtpBtn, retResendBtn, retResendTimerEl, loginStatus;
    let notesEl, retNotesEl;
    let summaryEl, successMsg;
    let customerSidebar;

    let allServices = [];

    /* ── Init ────────────────────────────────────────────────── */
    function init() {
        overlay = document.getElementById('bookingModal');
        if (!overlay) return;

        modal        = overlay.querySelector('.bm-card');
        closeBtn     = document.getElementById('bmClose');
        backBtn      = document.getElementById('bmBack');
        nextBtn      = document.getElementById('bmNext');
        footerStatus = document.getElementById('bmFooterStatus');

        stepPanels = Array.from(document.querySelectorAll('.bm-step-panel'));
        stepDots   = Array.from(document.querySelectorAll('.bm-steps .bm-step'));

        servicesGrid    = document.getElementById('bmServicesGrid');
        catSelect       = document.getElementById('bmCatSelect');
        selectionStrip  = document.getElementById('bmSelectionStrip');
        preSelectBanner = document.getElementById('bmPreSelectBanner');

        calTitle  = document.getElementById('bmCalTitle');
        calGrid   = document.getElementById('bmCalGrid');
        calPrev   = document.getElementById('bmCalPrev');
        calNext   = document.getElementById('bmCalNext');
        slotsWrap = document.getElementById('bmSlotsWrap');
        calLegend = document.getElementById('bmCalLegend');

        firstNameEl = document.getElementById('bmFirstName');
        lastNameEl  = document.getElementById('bmLastName');
        phoneEl     = document.getElementById('bmPhone');
        emailEl     = document.getElementById('bmEmail');

        sendOtpBtn    = document.getElementById('bmSendOtp');
        otpWrap       = document.getElementById('bmOtpWrap');
        otpCodeEl     = document.getElementById('bmOtpCode');
        verifyOtpBtn  = document.getElementById('bmVerifyOtp');
        resendBtn     = document.getElementById('bmResend');
        resendTimerEl = document.getElementById('bmResendTimer');
        otpStatus     = document.getElementById('bmOtpStatus');

        newForm = document.getElementById('bmNewForm');
        retForm = document.getElementById('bmReturningForm');
        document.querySelectorAll('.bm-type-btn').forEach(btn => {
            btn.addEventListener('click', () => toggleCustomerType(btn.dataset.type));
        });

        retEmailEl      = document.getElementById('bmRetEmail');
        retSendOtpBtn   = document.getElementById('bmRetSendOtp');
        retOtpWrap      = document.getElementById('bmRetOtpWrap');
        retOtpCodeEl    = document.getElementById('bmRetOtpCode');
        retVerifyOtpBtn = document.getElementById('bmRetVerifyOtp');
        retResendBtn    = document.getElementById('bmRetResend');
        retResendTimerEl= document.getElementById('bmRetResendTimer');
        loginStatus     = document.getElementById('bmLoginStatus');

        notesEl    = document.getElementById('bmNotes');
        retNotesEl = document.getElementById('bmRetNotes');

        summaryEl  = document.getElementById('bmSummary');
        successMsg = document.getElementById('bmSuccessMsg');

        customerSidebar = document.getElementById('bmCustomerSidebar');

        /* ── Events ─────────────────────────────────────────── */
        closeBtn.addEventListener('click', close);
        overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
        document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
        backBtn.addEventListener('click', back);
        nextBtn.addEventListener('click', next);

        // Category dropdown
        if (catSelect) {
            catSelect.addEventListener('change', () => filterByCategory(catSelect.value));
        }

        // Pre-select banner buttons
        document.getElementById('bmBannerAddMore')?.addEventListener('click', () => {
            if (preSelectBanner) preSelectBanner.style.display = 'none';
        });
        document.getElementById('bmBannerContinue')?.addEventListener('click', e => {
            e.preventDefault();
            if (state.selectedServices.length > 0) goTo(2);
        });

        // Calendar nav
        calPrev.addEventListener('click', () => {
            state.calMonth--;
            if (state.calMonth < 0) { state.calMonth = 11; state.calYear--; }
            renderCalendar();
        });
        calNext.addEventListener('click', () => {
            state.calMonth++;
            if (state.calMonth > 11) { state.calMonth = 0; state.calYear++; }
            renderCalendar();
        });

        // OTP
        sendOtpBtn.addEventListener('click', sendOtp);
        verifyOtpBtn.addEventListener('click', verifyOtp);
        otpCodeEl.addEventListener('input', () => {
            otpCodeEl.value = otpCodeEl.value.replace(/\D/g, '').slice(0, 6);
        });
        resendBtn.addEventListener('click', () => {
            if (!resendBtn.disabled) sendOtp(true);
        });

        // Returning customer — OTP flow
        if (retSendOtpBtn)   retSendOtpBtn.addEventListener('click', sendRetOtp);
        if (retVerifyOtpBtn) retVerifyOtpBtn.addEventListener('click', verifyRetOtp);
        if (retOtpCodeEl)    retOtpCodeEl.addEventListener('input', () => {
            retOtpCodeEl.value = retOtpCodeEl.value.replace(/\D/g, '').slice(0, 6);
        });
        if (retResendBtn)    retResendBtn.addEventListener('click', () => {
            if (!retResendBtn.disabled) sendRetOtp(true);
        });

        // Success buttons
        document.getElementById('bmSuccessClose').addEventListener('click', close);
        document.getElementById('bmBookAnother').addEventListener('click', startNewBooking);
        document.getElementById('bmDownloadReceipt')?.addEventListener('click', downloadReceipt);

        // Trigger buttons — support data-service-id
        document.querySelectorAll('.open-booking-modal').forEach(el => {
            el.addEventListener('click', e => {
                e.preventDefault();
                const sid = el.dataset.serviceId ? parseInt(el.dataset.serviceId) : null;
                open(sid);
            });
        });

        // Intercept booking.php links (no pre-select)
        document.querySelectorAll('a[href*="booking.php"]').forEach(el => {
            el.addEventListener('click', e => { e.preventDefault(); open(); });
        });
    }

    /* ── Open / Close ────────────────────────────────────────── */
    function open(serviceId) {
        resetState();
        if (serviceId) state.preSelectedId = serviceId;
        overlay.classList.add('open');
        document.body.style.overflow = 'hidden';
        loadServices();
        updateUI();
        firstNameEl && firstNameEl.focus();
    }

    function close() {
        overlay.classList.remove('open');
        document.body.style.overflow = '';
        clearResendTimer();
        hideSidebar();
    }

    /* ── Reset ───────────────────────────────────────────────── */
    function resetState() {
        state.currentStep      = 1;
        state.selectedServices = [];
        state.preSelectedId    = null;
        state.selectedDate     = null;
        state.selectedSlot     = null;
        state.customerData     = {};
        state.otpVerified      = false;
        state.sessionToken     = '';
        state.isReturning      = false;
        state.monthStatus      = {};
        state.monthStatusKey   = '';
        state.customerId       = null;

        const now = new Date();
        state.calYear  = now.getFullYear();
        state.calMonth = now.getMonth();

        [firstNameEl, lastNameEl, phoneEl, emailEl, notesEl, otpCodeEl]
            .forEach(el => { if (el) el.value = ''; });
        [retEmailEl, retOtpCodeEl, retNotesEl]
            .forEach(el => { if (el) el.value = ''; });

        if (otpWrap)    otpWrap.style.display = 'none';
        if (retOtpWrap) retOtpWrap.style.display = 'none';
        if (retSendOtpBtn) { retSendOtpBtn.disabled = false; retSendOtpBtn.innerHTML = '<i class="ph ph-paper-plane-tilt"></i> Send Verification Code'; }
        if (retVerifyOtpBtn) retVerifyOtpBtn.disabled = false;
        if (otpStatus)   { otpStatus.textContent = ''; otpStatus.className = 'bm-otp-status'; }
        if (loginStatus) { loginStatus.textContent = ''; loginStatus.className = 'bm-otp-status'; }
        clearRetResendTimer();
        if (footerStatus) footerStatus.textContent = '';
        if (selectionStrip)  selectionStrip.style.display = 'none';
        if (preSelectBanner) preSelectBanner.style.display = 'none';
        if (calGrid) calGrid.innerHTML = '';
        if (catSelect) catSelect.value = 'all';

        toggleCustomerType('new');
    }

    /* ── Step Navigation ─────────────────────────────────────── */
    function goTo(step) {
        state.currentStep = step;
        stepPanels.forEach(p => p.classList.remove('active'));
        const target = document.getElementById('bmStep' + step) || document.getElementById('bmSuccess');
        if (target) target.classList.add('active');
        updateUI();

        if (step === 2 && calGrid.children.length === 0) renderCalendar();
        if (step === 4) renderSummary();
    }

    function next() {
        const step = state.currentStep;
        if (step === 1 && state.selectedServices.length === 0) return;
        if (step === 2 && (!state.selectedDate || !state.selectedSlot)) return;
        if (step === 3) {
            if (!validateStep3()) return;
            goTo(4);
            return;
        }
        if (step === 4) { submitBooking(); return; }
        goTo(step + 1);
    }

    function back() {
        if (state.currentStep <= 1) return;
        goTo(state.currentStep - 1);
    }

    function updateUI() {
        const step = state.currentStep;

        // Step dots
        stepDots.forEach(dot => {
            const s = parseInt(dot.dataset.step);
            dot.classList.toggle('active', s === step);
            dot.classList.toggle('done',   s < step);
        });

        // Back button
        if (backBtn) {
            backBtn.style.visibility = step > 1 ? 'visible' : 'hidden';
            backBtn.style.display    = step > 4 ? 'none' : '';
        }

        // Next button
        if (nextBtn) {
            nextBtn.style.display = step > 4 ? 'none' : '';
            nextBtn.disabled      = !canProceed();
            if (step === 4) {
                nextBtn.innerHTML     = 'Confirm Booking <i class="ph ph-check"></i>';
                nextBtn.dataset.action = 'confirm';
            } else {
                nextBtn.innerHTML     = 'Continue <i class="ph ph-arrow-right"></i>';
                nextBtn.dataset.action = '';
            }
        }

        // Footer status
        if (footerStatus) {
            if (step === 1 && state.selectedServices.length > 0) {
                footerStatus.textContent = state.selectedServices.map(s => s.name).join(', ');
            } else if (step === 2 && state.selectedDate) {
                footerStatus.textContent = formatDateDisplay(state.selectedDate)
                    + (state.selectedSlot ? ' · ' + state.selectedSlot.label : '');
            } else {
                footerStatus.textContent = '';
            }
        }

        // Hide footer/steps on success
        const footer = document.getElementById('bmFooter');
        const steps  = document.getElementById('bmSteps');
        if (footer) footer.style.display = step > 4 ? 'none' : '';
        if (steps)  steps.style.display  = step > 4 ? 'none' : '';
    }

    function canProceed() {
        switch (state.currentStep) {
            case 1: return state.selectedServices.length > 0;
            case 2: return !!(state.selectedDate && state.selectedSlot);
            case 3: return state.otpVerified;
            case 4: return true;
            default: return false;
        }
    }

    /* ── Step 1: Services ────────────────────────────────────── */
    async function loadServices() {
        if (allServices.length) {
            renderServices(allServices);
            applyPreSelect();
            return;
        }
        servicesGrid.innerHTML = '<div class="bm-loading"><i class="ph ph-circle-notch ph-spin"></i> Loading services…</div>';
        try {
            const res  = await fetch(ROOT + 'ajax/get-services.php');
            const data = await res.json();
            if (data.success) {
                allServices = data.data;
                renderServices(allServices);
                applyPreSelect();
            } else {
                servicesGrid.innerHTML = '<div class="bm-loading">Failed to load services.</div>';
            }
        } catch {
            servicesGrid.innerHTML = '<div class="bm-loading">Network error. Please try again.</div>';
        }
    }

    function applyPreSelect() {
        if (!state.preSelectedId) return;
        const svc = allServices.find(s => s.id === state.preSelectedId || s.id === String(state.preSelectedId));
        if (!svc) return;

        // Add to selectedServices
        if (!state.selectedServices.some(x => x.id == svc.id)) {
            state.selectedServices = [{ id: parseInt(svc.id), name: svc.name, duration: parseInt(svc.duration) || 60 }];
        }

        // Mark card as selected
        const card = servicesGrid.querySelector(`.bm-service-card[data-id="${svc.id}"]`);
        if (card) {
            card.classList.add('selected');
            card.setAttribute('aria-pressed', 'true');
        }

        renderSelectionStrip();
        showPreSelectBanner(svc.name);
        updateUI();
    }

    function renderServices(services) {
        if (!services.length) {
            servicesGrid.innerHTML = '<div class="bm-loading">No services available.</div>';
            return;
        }
        const html = services.map(s => {
            const isSelected = state.selectedServices.some(x => x.id == s.id);
            return `<div class="bm-service-card${isSelected ? ' selected' : ''}"
                 data-id="${s.id}" data-name="${esc(s.name)}" data-duration="${s.duration || 60}"
                 role="button" tabindex="0" aria-pressed="${isSelected}">
                <div class="bm-svc-name">${esc(s.name)}</div>
                <div class="bm-svc-meta">${s.duration ? '<span>' + s.duration + ' min</span>' : ''}</div>
            </div>`;
        }).join('');
        servicesGrid.innerHTML = html;
        servicesGrid.querySelectorAll('.bm-service-card').forEach(card => {
            card.addEventListener('click',   () => toggleService(card));
            card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') toggleService(card); });
        });
        renderSelectionStrip();
    }

    const MAX_SERVICES = 2;

    function toggleService(card) {
        const id       = parseInt(card.dataset.id);
        const name     = card.dataset.name;
        const duration = parseInt(card.dataset.duration) || 60;
        const idx      = state.selectedServices.findIndex(s => s.id === id);

        if (idx > -1) {
            state.selectedServices.splice(idx, 1);
            card.classList.remove('selected');
            card.setAttribute('aria-pressed', 'false');
            // hide notice if user deselects
            const notice = document.getElementById('bmMaxServiceNotice');
            if (notice) notice.style.display = 'none';
        } else {
            if (state.selectedServices.length >= MAX_SERVICES) {
                const notice = document.getElementById('bmMaxServiceNotice');
                if (notice) {
                    notice.style.display = '';
                    clearTimeout(notice._t);
                    notice._t = setTimeout(() => { notice.style.display = 'none'; }, 3500);
                }
                return;
            }
            state.selectedServices.push({ id, name, duration });
            card.classList.add('selected');
            card.setAttribute('aria-pressed', 'true');
        }

        // Reset date/slot whenever services change
        state.selectedDate   = null;
        state.selectedSlot   = null;
        state.monthStatus    = {};
        state.monthStatusKey = '';
        if (calGrid) calGrid.innerHTML = '';

        renderSelectionStrip();
        updateUI();
    }

    function renderSelectionStrip() {
        if (!selectionStrip) return;
        const count = state.selectedServices.length;
        if (count === 0) { selectionStrip.style.display = 'none'; return; }

        const atMax = count >= MAX_SERVICES;
        const names = state.selectedServices.map(s => s.name).join('  ·  ');
        selectionStrip.style.display = '';
        selectionStrip.innerHTML = `
            <div class="bm-strip-inner">
                <span class="bm-strip-count${atMax ? ' bm-strip-max' : ''}">Selected (${count}/${MAX_SERVICES}):</span>
                <span class="bm-strip-names">${esc(names)}</span>
                <span class="bm-strip-duration">60 min appointment</span>
            </div>`;
    }

    function showPreSelectBanner(name) {
        if (!preSelectBanner) return;
        const nameEl = preSelectBanner.querySelector('.bm-banner-svc-name');
        if (nameEl) nameEl.textContent = name;
        preSelectBanner.style.display = '';
    }

    function filterByCategory(cat) {
        const filtered = cat === 'all' ? allServices : allServices.filter(s => s.category === cat);
        renderServices(filtered);
    }

    /* ── Step 2: Calendar ────────────────────────────────────── */
    const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    const DAYS   = ['Mo','Tu','We','Th','Fr','Sa','Su'];

    async function renderCalendar() {
        const year  = state.calYear;
        const month = state.calMonth;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        calTitle.textContent = MONTHS[month] + ' ' + year;

        const isCurrentMonth = year === today.getFullYear() && month === today.getMonth();
        calPrev.disabled = isCurrentMonth;

        // Show skeleton while fetching month status
        calGrid.innerHTML = buildCalendarHTML(year, month, today, {}, true);

        // Fetch month status (cached per month)
        const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`;
        if (state.monthStatusKey !== monthKey) {
            try {
                const res  = await fetch(`${ROOT}ajax/get-month-status.php?year=${year}&month=${month + 1}`);
                const data = await res.json();
                if (data.success) {
                    state.monthStatus    = data.data;
                    state.monthStatusKey = monthKey;
                }
            } catch { /* render without status */ }
        }

        // Render full calendar with status
        calGrid.innerHTML = buildCalendarHTML(year, month, today, state.monthStatus, false);
        calGrid.querySelectorAll('.bm-cal-day:not(.past):not(.empty):not(.off):not(.full)').forEach(cell => {
            cell.addEventListener('click', () => selectDate(cell.dataset.date));
        });

        // Legend
        if (calLegend) {
            calLegend.innerHTML = `
                <span class="bm-legend-item"><span class="bm-legend-dot bm-legend-available"></span>Available</span>
                <span class="bm-legend-item"><span class="bm-legend-dot bm-legend-partial"></span>Partial</span>
                <span class="bm-legend-item"><span class="bm-legend-dot bm-legend-full"></span>Full</span>
                <span class="bm-legend-item"><span class="bm-legend-dot bm-legend-off"></span>Closed</span>
                <span class="bm-legend-item"><span class="bm-legend-dot bm-legend-sel"></span>Selected</span>`;
        }
    }

    function buildCalendarHTML(year, month, today, statusMap, skeleton) {
        const firstDay = new Date(year, month, 1);
        let startDow   = firstDay.getDay();
        startDow = startDow === 0 ? 6 : startDow - 1; // Mon = 0
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        let html = DAYS.map(d => `<div class="bm-cal-dow">${d}</div>`).join('');
        for (let i = 0; i < startDow; i++) html += '<div class="bm-cal-day empty"></div>';

        for (let d = 1; d <= daysInMonth; d++) {
            const dateStr  = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            const cellDate = new Date(year, month, d);
            cellDate.setHours(0, 0, 0, 0);
            const isPast   = cellDate < today;
            const isToday  = cellDate.getTime() === today.getTime();

            let cls = 'bm-cal-day';

            if (isPast) {
                cls += ' past';
            } else if (skeleton) {
                cls += ' bm-skeleton';
            } else {
                const status = statusMap[dateStr] || 'available';
                if (status === 'off' || status === 'closed') {
                    cls += ' off';
                } else if (status === 'recurring_off') {
                    cls += ' off recurring-off';
                } else if (status === 'full') {
                    cls += ' full';
                } else if (status === 'partial') {
                    cls += ' partial';
                }
            }

            if (isToday)                            cls += ' today';
            if (dateStr === state.selectedDate)     cls += ' selected';

            const recurIcon = (!isPast && (statusMap[dateStr] === 'recurring_off'))
                ? '<span class="bm-cal-recur" title="Recurring day off">↻</span>' : '';

            const clickable = !cls.includes('past') && !cls.includes('off') && !cls.includes('full') && !cls.includes('bm-skeleton');
            html += `<div class="${cls}" data-date="${dateStr}" role="button" tabindex="${clickable ? 0 : -1}">${d}${recurIcon}</div>`;
        }
        return html;
    }

    function selectDate(dateStr) {
        state.selectedDate = dateStr;
        state.selectedSlot = null;

        calGrid.querySelectorAll('.bm-cal-day').forEach(c => {
            c.classList.toggle('selected', c.dataset.date === dateStr);
        });

        loadSlots(dateStr);
        updateUI();
    }

    async function loadSlots(dateStr) {
        if (!state.selectedServices.length) return;
        slotsWrap.innerHTML = '<div class="bm-slots-placeholder"><i class="ph ph-circle-notch ph-spin"></i><p>Loading slots…</p></div>';
        try {
            const ids = state.selectedServices.map(s => s.id).join(',');
            const res  = await fetch(`${ROOT}ajax/get-slots.php?date=${dateStr}&service_ids=${ids}`);
            const data = await res.json();
            if (!data.success) {
                slotsWrap.innerHTML = '<div class="bm-slots-placeholder"><i class="ph ph-warning"></i><p>Failed to load slots.</p></div>';
                return;
            }
            const slots  = data.data.slots  || [];
            const reason = data.data.reason || '';

            if (!slots.length) {
                let msg = 'No available slots on this date.';
                if (reason === 'day_off' || reason === 'recurring_off') msg = 'This day is closed.';
                if (reason === 'closed') msg = 'We are closed on this day.';
                if (reason === 'past')   msg = 'This date is in the past.';
                slotsWrap.innerHTML = `<div class="bm-slots-placeholder"><i class="ph ph-calendar-x"></i><p>${msg}</p></div>`;
                return;
            }

            const dateLabel = `<div class="bm-slots-date-label">Pick a slot for ${formatDateDisplay(dateStr)}</div>`;
            const list = slots.map(slot => {
                const unavail = slot.status !== 'available';
                const tag     = slot.status === 'booked' ? ' <span class="bm-slot-tag">(Booked)</span>' : '';
                return `<div class="bm-slot${unavail ? ' unavailable' : ''}"
                    data-start="${slot.start}" data-end="${slot.end}" data-label="${esc(slot.label)}"
                    role="button" tabindex="${unavail ? -1 : 0}">
                    ${esc(slot.label)}${tag}
                </div>`;
            }).join('');

            slotsWrap.innerHTML = dateLabel + `<div class="bm-slots-list">${list}</div>`;
            slotsWrap.querySelectorAll('.bm-slot:not(.unavailable)').forEach(el => {
                el.addEventListener('click', () => selectSlot(el));
            });
        } catch {
            slotsWrap.innerHTML = '<div class="bm-slots-placeholder"><i class="ph ph-warning"></i><p>Network error. Please try again.</p></div>';
        }
    }

    function selectSlot(el) {
        state.selectedSlot = { start: el.dataset.start, end: el.dataset.end, label: el.dataset.label };
        slotsWrap.querySelectorAll('.bm-slot').forEach(s => s.classList.toggle('selected', s === el));
        updateUI();
    }

    /* ── Step 3: Customer Details ────────────────────────────── */
    function toggleCustomerType(type) {
        state.isReturning  = type === 'returning';
        document.querySelectorAll('.bm-type-btn').forEach(b => b.classList.toggle('active', b.dataset.type === type));
        newForm.style.display = type === 'new'       ? '' : 'none';
        retForm.style.display = type === 'returning' ? '' : 'none';
        state.otpVerified  = false;
        state.sessionToken = '';
        updateUI();
    }

    async function sendOtp(isResend = false) {
        const email = emailEl.value.trim();
        const first = firstNameEl.value.trim();

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showOtpStatus('Please enter a valid email address.', 'error');
            emailEl.classList.add('error');
            return;
        }
        emailEl.classList.remove('error');

        sendOtpBtn.disabled = true;
        sendOtpBtn.innerHTML = '<i class="ph ph-circle-notch ph-spin"></i> Sending…';

        const fd = new FormData();
        fd.append('_csrf_token', CSRF);
        fd.append('email',       email);
        fd.append('first_name',  first);
        fd.append('website',     document.getElementById('bmHoneypot')?.value || '');

        try {
            const res  = await fetch(ROOT + 'ajax/send-otp.php', { method: 'POST', body: fd });
            const data = await res.json();

            if (data.success) {
                otpWrap.style.display = '';
                startResendCountdown();

                if (data.email_sent === false) {
                    showOtpStatus('⚠️ ' + (data.message || 'Email delivery issue — please wait a moment then try resending.'), 'error');
                } else {
                    showOtpStatus('Code sent! Check your inbox.', 'success');
                }
                otpCodeEl.focus();
            } else {
                showOtpStatus(data.message || 'Failed to send code.', 'error');
            }
        } catch {
            showOtpStatus('Network error. Please try again.', 'error');
        } finally {
            sendOtpBtn.disabled = false;
            sendOtpBtn.innerHTML = '<i class="ph ph-paper-plane-tilt"></i> Send Verification Code';
        }
    }

    async function verifyOtp() {
        const email = emailEl.value.trim();
        const otp   = otpCodeEl.value.trim();

        if (otp.length !== 6) {
            showOtpStatus('Please enter the 6-digit code.', 'error');
            return;
        }

        verifyOtpBtn.disabled = true;
        verifyOtpBtn.innerHTML = '<i class="ph ph-circle-notch ph-spin"></i>';

        const fd = new FormData();
        fd.append('_csrf_token', CSRF);
        fd.append('email', email);
        fd.append('otp',   otp);

        try {
            const res  = await fetch(ROOT + 'ajax/verify-otp.php', { method: 'POST', body: fd });
            const data = await res.json();

            if (data.success) {
                state.otpVerified  = true;
                state.sessionToken = data.data.session_token;
                clearResendTimer();
                // Auto-fill if returning customer found in DB
                if (data.data.first_name) {
                    firstNameEl.value = data.data.first_name;
                    lastNameEl.value  = data.data.last_name  || '';
                    phoneEl.value     = data.data.phone      || '';
                    showOtpStatus('✓ Welcome back, ' + data.data.first_name + '! Your details are pre-filled.', 'success');
                } else {
                    showOtpStatus('✓ Email verified!', 'success');
                }
                verifyOtpBtn.disabled = true;
                updateUI();
            } else {
                showOtpStatus(data.message || 'Incorrect code.', 'error');
                if (data.locked) {
                    verifyOtpBtn.disabled = true;
                    otpCodeEl.disabled    = true;
                }
            }
        } catch {
            showOtpStatus('Network error. Please try again.', 'error');
        } finally {
            if (!state.otpVerified) verifyOtpBtn.disabled = false;
            verifyOtpBtn.innerHTML = 'Verify Code';
        }
    }

    async function sendRetOtp(isResend = false) {
        const email = retEmailEl ? retEmailEl.value.trim() : '';

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showLoginStatus('Please enter a valid email address.', 'error');
            return;
        }

        retSendOtpBtn.disabled = true;
        retSendOtpBtn.innerHTML = '<i class="ph ph-circle-notch ph-spin"></i> Sending…';

        const fd = new FormData();
        fd.append('_csrf_token', CSRF);
        fd.append('email',      email);
        fd.append('first_name', '');

        try {
            const res  = await fetch(ROOT + 'ajax/send-otp.php', { method: 'POST', body: fd });
            const data = await res.json();

            if (data.success) {
                retOtpWrap.style.display = '';
                startRetResendCountdown();

                if (data.email_sent === false) {
                    showLoginStatus('⚠️ ' + (data.message || 'Email delivery issue — please wait a moment then try resending.'), 'error');
                } else {
                    showLoginStatus('Code sent! Check your inbox.', 'success');
                }
                retOtpCodeEl.focus();
            } else {
                showLoginStatus(data.message || 'Failed to send code.', 'error');
            }
        } catch {
            showLoginStatus('Network error. Please try again.', 'error');
        } finally {
            retSendOtpBtn.disabled = false;
            retSendOtpBtn.innerHTML = '<i class="ph ph-paper-plane-tilt"></i> Send Verification Code';
        }
    }

    async function verifyRetOtp() {
        const email = retEmailEl ? retEmailEl.value.trim() : '';
        const otp   = retOtpCodeEl ? retOtpCodeEl.value.trim() : '';

        if (otp.length !== 6) {
            showLoginStatus('Please enter the 6-digit code.', 'error');
            return;
        }

        retVerifyOtpBtn.disabled = true;
        retVerifyOtpBtn.innerHTML = '<i class="ph ph-circle-notch ph-spin"></i>';

        const fd = new FormData();
        fd.append('_csrf_token', CSRF);
        fd.append('email', email);
        fd.append('otp',   otp);

        try {
            const res  = await fetch(ROOT + 'ajax/verify-otp.php', { method: 'POST', body: fd });
            const data = await res.json();

            if (data.success) {
                state.otpVerified  = true;
                state.sessionToken = data.data.session_token;
                clearRetResendTimer();

                if (data.data.first_name) {
                    state.customerData = {
                        firstName: data.data.first_name,
                        lastName:  data.data.last_name  || '',
                        phone:     data.data.phone      || '',
                        email:     email,
                    };
                    showLoginStatus('✓ Welcome back, ' + data.data.first_name + '! Your details are pre-filled.', 'success');
                    fetchAndShowSidebar(email);
                } else {
                    showLoginStatus('✓ Email verified! Please complete the booking.', 'success');
                }
                retVerifyOtpBtn.disabled = true;
                updateUI();
            } else {
                showLoginStatus(data.message || 'Incorrect code.', 'error');
                if (data.locked) {
                    retVerifyOtpBtn.disabled = true;
                    retOtpCodeEl.disabled    = true;
                }
            }
        } catch {
            showLoginStatus('Network error. Please try again.', 'error');
        } finally {
            if (!state.otpVerified) retVerifyOtpBtn.disabled = false;
            retVerifyOtpBtn.innerHTML = 'Verify Code';
        }
    }

    async function fetchAndShowSidebar(email) {
        if (!customerSidebar || !state.sessionToken) return;
        const fd = new FormData();
        fd.append('_csrf_token',   CSRF);
        fd.append('session_token', state.sessionToken);
        try {
            const res  = await fetch(ROOT + 'ajax/get-customer-bookings.php', { method: 'POST', body: fd });
            const data = await res.json();
            if (data.success) renderSidebar(data.data.customer, data.data.bookings);
        } catch { /* sidebar is optional — fail silently */ }
    }

    function renderSidebar(customer, bookings) {
        if (!customerSidebar) return;
        const firstName = customer.first_name || '';
        let bookingsHtml = '';

        if (!bookings || bookings.length === 0) {
            bookingsHtml = '<p class="bm-sidebar-empty">No upcoming appointments.</p>';
        } else {
            bookingsHtml = bookings.map(b => `
                <div class="bm-sidebar-booking">
                    <div class="bm-sidebar-svc">${esc(b.service)}</div>
                    <div class="bm-sidebar-meta">${esc(b.date_label)} · ${esc(b.time_label)}</div>
                    <span class="bm-sidebar-status bm-status-${esc(b.status)}">${capitalize(b.status)}</span>
                </div>`).join('');
        }

        customerSidebar.innerHTML = `
            <div class="bm-sidebar-header">
                <i class="ph ph-user-circle"></i>
                <span>Welcome, ${esc(firstName)}</span>
            </div>
            <div class="bm-sidebar-section-title">UPCOMING APPOINTMENTS</div>
            <div class="bm-sidebar-bookings">${bookingsHtml}</div>
            <button class="bm-btn bm-btn-outline bm-btn-full" id="bmSidebarNewBtn" style="margin-top:auto">
                Book New Appointment <i class="ph ph-arrow-right"></i>
            </button>`;

        customerSidebar.style.display = '';

        document.getElementById('bmSidebarNewBtn')?.addEventListener('click', startNewBooking);

        // Mobile: pill at top
        const pill = document.getElementById('bmMobilePill');
        if (pill) {
            const count = bookings ? bookings.length : 0;
            pill.textContent = `Welcome, ${firstName}${count ? ' · ' + count + ' upcoming' : ''}`;
            pill.style.display = '';
        }
    }

    function hideSidebar() {
        if (customerSidebar) customerSidebar.style.display = 'none';
        const pill = document.getElementById('bmMobilePill');
        if (pill) pill.style.display = 'none';
    }

    /* ── OTP helpers ─────────────────────────────────────────── */
    function startResendCountdown() {
        clearResendTimer();
        resendBtn.disabled = true;
        let seconds = 60;
        resendTimerEl.textContent = seconds;
        state.resendInterval = setInterval(() => {
            seconds--;
            resendTimerEl.textContent = seconds;
            if (seconds <= 0) {
                clearResendTimer();
                resendBtn.disabled    = false;
                resendBtn.textContent = 'Resend code';
            }
        }, 1000);
    }

    function clearResendTimer() {
        if (state.resendInterval) {
            clearInterval(state.resendInterval);
            state.resendInterval = null;
        }
    }

    function startRetResendCountdown() {
        clearRetResendTimer();
        if (!retResendBtn || !retResendTimerEl) return;
        retResendBtn.disabled = true;
        let seconds = 60;
        retResendTimerEl.textContent = seconds;
        state.retResendInterval = setInterval(() => {
            seconds--;
            retResendTimerEl.textContent = seconds;
            if (seconds <= 0) {
                clearRetResendTimer();
                retResendBtn.disabled    = false;
                retResendBtn.textContent = 'Resend code';
            }
        }, 1000);
    }

    function clearRetResendTimer() {
        if (state.retResendInterval) {
            clearInterval(state.retResendInterval);
            state.retResendInterval = null;
        }
    }

    function showOtpStatus(msg, type) {
        otpStatus.textContent = msg;
        otpStatus.className   = 'bm-otp-status ' + type;
    }
    function showLoginStatus(msg, type) {
        loginStatus.textContent = msg;
        loginStatus.className   = 'bm-otp-status ' + type;
    }

    function validateStep3() {
        if (!state.otpVerified) {
            if (state.isReturning) showLoginStatus('Please sign in first.', 'error');
            else                   showOtpStatus('Please verify your email first.', 'error');
            return false;
        }
        if (!state.isReturning) {
            const firstName = firstNameEl.value.trim();
            const lastName  = lastNameEl.value.trim();
            const phone     = phoneEl.value.trim();
            const email     = emailEl.value.trim();
            if (!firstName) { firstNameEl.classList.add('error'); firstNameEl.focus(); return false; }
            if (!lastName)  { lastNameEl.classList.add('error');  lastNameEl.focus();  return false; }
            if (!phone)     { phoneEl.classList.add('error');     phoneEl.focus();     return false; }
            if (!email)     { emailEl.classList.add('error');     emailEl.focus();     return false; }
            firstNameEl.classList.remove('error');
            lastNameEl.classList.remove('error');
            phoneEl.classList.remove('error');
            emailEl.classList.remove('error');
            state.customerData = {
                firstName, lastName,
                phone: phoneEl.value.trim(),
                email,
                notes: notesEl.value.trim(),
            };
        } else {
            // Returning customer — data pre-filled from OTP verify (state.customerData set in verifyRetOtp)
            const email = retEmailEl ? retEmailEl.value.trim() : '';
            if (!state.customerData.firstName) {
                // Email not found in DB — switch to new customer form
                toggleCustomerType('new');
                if (emailEl) emailEl.value = email;
                showOtpStatus('No existing account found. Please fill in your details below.', 'error');
                return false;
            }
            state.customerData = {
                firstName: state.customerData.firstName || '',
                lastName:  state.customerData.lastName  || '',
                phone:     state.customerData.phone     || '',
                email:     email,
                notes:     retNotesEl ? retNotesEl.value.trim() : '',
            };
        }
        return true;
    }

    /* ── Step 4: Summary & Submit ────────────────────────────── */
    function renderSummary() {
        const cd = state.customerData;
        const serviceNames = state.selectedServices.map(s => s.name).join(', ');
        const rows = [
            ['Service', serviceNames || '—'],
            ['Date',    state.selectedDate ? formatDateDisplay(state.selectedDate) : '—'],
            ['Time',    state.selectedSlot ? state.selectedSlot.label : '—'],
            ['Name',    (cd.firstName || '') + ' ' + (cd.lastName || '')],
            ['Email',   cd.email || '—'],
            ['Phone',   cd.phone || '—'],
        ];
        if (cd.notes) rows.push(['Notes', cd.notes]);

        summaryEl.innerHTML = rows.map(([k, v]) =>
            `<div class="bm-summary-row">
                <span class="bm-summary-key">${k}</span>
                <span class="bm-summary-val">${esc(v)}</span>
            </div>`
        ).join('');
    }

    async function submitBooking() {
        nextBtn.disabled = true;
        nextBtn.innerHTML = '<i class="ph ph-circle-notch ph-spin"></i> Booking…';
        if (footerStatus) footerStatus.textContent = 'Processing…';

        const cd = state.customerData;
        const fd = new FormData();
        fd.append('_csrf_token',   CSRF);
        fd.append('session_token', state.sessionToken);
        state.selectedServices.forEach(s => fd.append('service_ids[]', s.id));
        fd.append('date',       state.selectedDate);
        fd.append('slot_start', state.selectedSlot.start);
        fd.append('slot_end',   state.selectedSlot.end);
        fd.append('first_name', cd.firstName);
        fd.append('last_name',  cd.lastName);
        fd.append('email',      cd.email);
        fd.append('phone',      cd.phone || '');
        fd.append('notes',      cd.notes || '');
        fd.append('website',    '');

        try {
            const res  = await fetch(ROOT + 'ajax/submit-booking.php', { method: 'POST', body: fd });
            const data = await res.json();

            if (data.success) {
                showSuccess(data.data);
            } else {
                nextBtn.disabled = false;
                nextBtn.innerHTML = 'Confirm Booking <i class="ph ph-check"></i>';
                if (footerStatus) footerStatus.textContent = data.message || 'Error. Please try again.';
            }
        } catch {
            nextBtn.disabled = false;
            nextBtn.innerHTML = 'Confirm Booking <i class="ph ph-check"></i>';
            if (footerStatus) footerStatus.textContent = 'Network error. Please try again.';
        }
    }

    function showSuccess(bookingData) {
        stepPanels.forEach(p => p.classList.remove('active'));
        document.getElementById('bmSuccess').classList.add('active');
        state.currentStep = 5;

        const svc  = bookingData.service || state.selectedServices.map(s => s.name).join(', ') || 'your appointment';
        const date = bookingData.date_formatted || formatDateDisplay(state.selectedDate);
        const time = bookingData.time_slot || (state.selectedSlot && state.selectedSlot.label) || '';
        successMsg.textContent = `Your appointment for ${svc} on ${date} at ${time.split('–')[0].trim()} has been received.`;

        // Store for receipt download
        state.lastBooking = {
            service:  svc,
            date:     date,
            time:     time,
            customer: Object.assign({}, state.customerData),
        };

        updateUI();
    }

    /* ── Start New Booking — shared by Book New + Book Another ── */
    function startNewBooking() {
        resetState();
        hideSidebar();
        allServices = [];
        goTo(1);
        loadServices();
    }

    /* ── Receipt Download ────────────────────────────────────── */
    function receiptEsc(str) {
        return String(str || '')
            .replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function downloadReceipt() {
        const lb  = state.lastBooking || {};
        const cd  = lb.customer || state.customerData || {};
        const svc  = lb.service  || '—';
        const date = lb.date     || '—';
        const time = lb.time     || '—';
        const name = ((cd.firstName || '') + ' ' + (cd.lastName || '')).trim() || '—';
        const email = cd.email || '—';
        const phone = cd.phone || '—';

        const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Booking Receipt — Glore Aesthetic</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:Georgia,serif;background:#F8F4EF;padding:40px 16px;color:#1C1C1C}
  .receipt{max-width:520px;margin:0 auto;background:#fff;border:1px solid #E8E0D8;border-radius:4px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.1)}
  .rh{background:#1C1C1C;padding:28px 40px;text-align:center}
  .rh-logo{font-size:20px;color:#C9A882;letter-spacing:4px}
  .rh-logo em{color:#555;margin:0 10px;font-style:normal;font-size:15px}
  .rh-sub{font-size:11px;color:#888;letter-spacing:1.5px;text-transform:uppercase;margin-top:6px}
  .rb{padding:32px 40px}
  .rb-title{font-size:22px;color:#1C1C1C;margin-bottom:4px}
  .rb-subtitle{font-size:13px;color:#888;margin-bottom:28px;line-height:1.5}
  .rt{width:100%;border-collapse:collapse}
  .rt tr td{padding:11px 0;border-bottom:1px solid #F0EBE4;font-size:14px;vertical-align:top}
  .rt tr:last-child td{border-bottom:none}
  .rt td:first-child{color:#888;font-family:Arial,sans-serif;font-size:10px;text-transform:uppercase;letter-spacing:1px;width:90px;padding-right:16px;padding-top:13px}
  .rt td:last-child{font-weight:600}
  .rf{padding:20px 40px;background:#F8F4EF;border-top:1px solid #E8E0D8;text-align:center}
  .rf p{font-size:12px;color:#aaa;line-height:1.7}
  .actions{text-align:center;margin:28px auto;display:flex;gap:12px;justify-content:center;flex-wrap:wrap;max-width:520px}
  .btn{padding:11px 26px;border-radius:4px;border:none;cursor:pointer;font-size:13px;font-weight:700;font-family:Arial,sans-serif;letter-spacing:.4px;text-decoration:none;display:inline-block}
  .btn-dark{background:#1C1C1C;color:#fff}
  .btn-out{background:transparent;border:1.5px solid #1C1C1C;color:#1C1C1C}
  @media print{
    body{background:#fff;padding:0}
    .actions{display:none!important}
    .receipt{border:none;border-radius:0;max-width:100%;box-shadow:none}
  }
</style>
</head>
<body>
<div class="receipt">
  <div class="rh">
    <div class="rh-logo">GLORE <em>|</em> AESTHETIC</div>
    <div class="rh-sub">Appointment Receipt</div>
  </div>
  <div class="rb">
    <p class="rb-title">Booking Confirmed ✓</p>
    <p class="rb-subtitle">214 West Creek Mews, Chestermere AB &nbsp;·&nbsp; (403) 971-3842</p>
    <table class="rt">
      <tr><td>Service</td><td>${receiptEsc(svc)}</td></tr>
      <tr><td>Date</td><td>${receiptEsc(date)}</td></tr>
      <tr><td>Time</td><td>${receiptEsc(time)}</td></tr>
      <tr><td>Name</td><td>${receiptEsc(name)}</td></tr>
      <tr><td>Email</td><td>${receiptEsc(email)}</td></tr>
      <tr><td>Phone</td><td>${receiptEsc(phone)}</td></tr>
    </table>
  </div>
  <div class="rf">
    <p>We'll send a reminder 24 hours before your appointment.<br>
       To reschedule, please call <strong>(403) 971-3842</strong>.</p>
  </div>
</div>
<div class="actions">
  <button class="btn btn-dark" onclick="window.print()">🖨️ Print / Save as PDF</button>
  <button class="btn btn-out" onclick="downloadImage()">⬇ Save as Image</button>
  <button class="btn btn-out" onclick="window.close()">Close</button>
</div>
<script>
function downloadImage() {
  const el = document.querySelector('.receipt');
  const W = 560, pad = 40;
  // Collect rows
  const rows = [];
  document.querySelectorAll('.rt tr').forEach(tr => {
    const cells = tr.querySelectorAll('td');
    if (cells.length === 2) rows.push([cells[0].textContent.trim(), cells[1].textContent.trim()]);
  });
  const rowH = 44;
  const H = 100 + 80 + 32 + rows.length * rowH + 20 + 80 + 10;
  const cv = document.createElement('canvas');
  const dpr = 2;
  cv.width = W * dpr; cv.height = H * dpr;
  const c = cv.getContext('2d');
  c.scale(dpr, dpr);
  // Background
  c.fillStyle = '#F8F4EF'; c.fillRect(0, 0, W, H);
  // Card
  c.fillStyle = '#fff';
  roundRect(c, 20, 20, W - 40, H - 40, 4);
  c.fill();
  // Header bar
  c.fillStyle = '#1C1C1C';
  roundRectTop(c, 20, 20, W - 40, 80, 4);
  c.fill();
  // Logo
  c.fillStyle = '#C9A882'; c.font = 'bold 18px Georgia'; c.textAlign = 'center';
  c.fillText('GLORE  |  AESTHETIC', W / 2, 66);
  // Title area
  let y = 130;
  c.fillStyle = '#1C1C1C'; c.font = 'bold 20px Georgia'; c.textAlign = 'left';
  c.fillText('Booking Confirmed ✓', pad + 20, y); y += 24;
  c.fillStyle = '#888'; c.font = '11px Arial';
  c.fillText('214 West Creek Mews, Chestermere AB  ·  (403) 971-3842', pad + 20, y); y += 30;
  // Divider
  c.strokeStyle = '#E8E0D8'; c.lineWidth = 1;
  c.beginPath(); c.moveTo(pad + 20, y); c.lineTo(W - pad - 20, y); c.stroke(); y += 14;
  // Rows
  rows.forEach(([k, v]) => {
    c.fillStyle = '#aaa'; c.font = '10px Arial';
    c.fillText(k.toUpperCase(), pad + 20, y + 12);
    c.fillStyle = '#1C1C1C'; c.font = 'bold 13px Georgia';
    c.fillText(v, pad + 110, y + 12);
    y += rowH;
    c.strokeStyle = '#F0EBE4'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(pad + 20, y - rowH + rowH); c.lineTo(W - pad - 20, y - rowH + rowH); c.stroke();
  });
  y += 10;
  // Footer note
  c.fillStyle = '#bbb'; c.font = '11px Arial'; c.textAlign = 'center';
  c.fillText('gloreaesthetic.com  ·  We look forward to seeing you!', W / 2, y + 20);
  // Download
  const a = document.createElement('a');
  a.download = 'glore-booking-receipt.png';
  a.href = cv.toDataURL('image/png');
  a.click();
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r); ctx.closePath();
}
function roundRectTop(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h);
  ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r); ctx.closePath();
}
<\/script>
</body>
</html>`;

        const win = window.open('', '_blank', 'width=620,height=750,scrollbars=yes,resizable=yes');
        if (win) {
            win.document.write(html);
            win.document.close();
        }
    }

    /* ── Helpers ─────────────────────────────────────────────── */
    function esc(str) {
        return String(str)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function capitalize(str) {
        return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
    }

    function formatDateDisplay(dateStr) {
        if (!dateStr) return '';
        const [y, m, d] = dateStr.split('-').map(Number);
        const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
        const days   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
        const dt = new Date(y, m - 1, d);
        return days[dt.getDay()] + ', ' + months[m - 1] + ' ' + d + ', ' + y;
    }

    /* ── Boot ────────────────────────────────────────────────── */
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Expose for external use
    window.BookingModal = { open, close };

})();
