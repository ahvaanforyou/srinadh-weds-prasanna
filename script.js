/**
 * MODERN INDIAN WEDDING INVITATION — JAVASCRIPT
 * Pure Vanilla JavaScript implementation
 * Includes: Centralized Config, Envelope Opening, Countdown, Gallery, Lightbox, RSVP, Calendar Links
 */

'use strict';

/* ==========================================================================
   CENTRALIZED WEDDING CONFIGURATION
   All editable wedding parameters are organized here for effortless customization.
   ========================================================================== */
const WEDDING_CONFIG = {
  couple: {
    partner1: 'Srinadh Chary',
    partner2: 'Prasanna',
    initials: 'S & P',
    fullName: 'Srinadh Chary & Prasanna'
  },
  // Wedding Date & Time: Sunday, December 13, 2026 at 8:08 AM IST (Sumuhurtham)
  date: '2026-12-13T08:08:00+05:30',
  formattedDate: 'December 13, 2026',
  venue: {
    name: 'Jagadamba Gardens',
    address: 'Nerella Road, Kamalapur, Gudur, Dist: Hanamkonda',
    mapsQuery: '18.1599735,79.5465323',
    mapsUrl: 'https://maps.app.goo.gl/EfamKg1hPpWikpJC9?g_st=iw'
  },
  rsvp: {
    enabled: true,         // Toggle false to completely hide RSVP section & links
    isDemoMode: true       // Local instant confirmation mode
  },
  events: [
    {
      title: 'Haldi Ceremony',
      date: 'Saturday, December 12, 2026',
      time: '2:00 PM',
      venue: 'Vlg: Nerella, Mdl: Kamalapur',
      venueAddress: 'Dist: Hanamkonda',
      description: 'An afternoon bathed in golden turmeric, auspicious songs, and warm family blessings.',
      isoStart: '20261212T140000',
      isoEnd: '20261212T170000'
    },
    {
      title: 'Kurallu Ceremony',
      date: 'Saturday, December 12, 2026',
      time: '7:00 PM',
      venue: 'Vlg: Nerella, Mdl: Kamalapur',
      venueAddress: 'Dist: Hanamkonda',
      description: 'An evening of sacred pre-wedding rituals, joyous traditions, and heartfelt celebration.',
      isoStart: '20261212T190000',
      isoEnd: '20261212T220000'
    },
    {
      title: 'Wedding Sumuhurtham',
      date: 'Sunday, December 13, 2026',
      time: '8:08 AM',
      venue: 'Jagadamba Gardens',
      venueAddress: 'Nerella Road, Gudur, Dist: Hanamkonda',
      mapsUrl: 'https://maps.app.goo.gl/EfamKg1hPpWikpJC9?g_st=iw',
      description: 'Sravana Nakshatram, Dhanur Lagnam. Lunch follows.',
      isoStart: '20261213T080800',
      isoEnd: '20261213T130000'
    }
  ]
};

/* ==========================================================================
   APP INITIALIZATION
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  // Lock body scroll initially until envelope is opened
  document.body.classList.add('is-locked');

  initOpeningInvitation();
  initMobileNavigation();
  initCountdown();
  initEventsCalendar();
  initBackgroundAudio();
  initVenueSection();
  initRsvpSection();
});

function initMobileNavigation() {
  const header = document.querySelector('.site-header');
  const menuButton = document.getElementById('menu-toggle');
  const nav = document.getElementById('header-nav');
  if (!header || !menuButton || !nav) return;

  const mobileViewport = window.matchMedia('(max-width: 768px)');

  function setMenuOpen(isOpen) {
    nav.classList.toggle('is-open', isOpen);
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
  }

  menuButton.addEventListener('click', () => {
    setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true');
  });

  nav.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('click', (event) => {
    if (menuButton.getAttribute('aria-expanded') === 'true' && !header.contains(event.target)) {
      setMenuOpen(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(false);
      menuButton.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (!mobileViewport.matches) setMenuOpen(false);
  });
}

/* ==========================================================================
   1. OPENING INVITATION (ENVELOPE EXPERIENCE)
   ========================================================================== */
function initOpeningInvitation() {
  const overlay = document.getElementById('envelope-overlay');
  const envelope = document.getElementById('envelope');
  const openBtn = document.getElementById('open-envelope-btn');
  const mainContent = document.getElementById('main-content');

  if (!overlay || !envelope || !mainContent) return;

  let isOpening = false;
  const card = envelope.querySelector('.envelope-card-preview');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const revealInvitation = () => {
    overlay.classList.add('fade-out');
    overlay.style.pointerEvents = 'none';
    document.body.classList.remove('is-locked');
  };

  let audioStartPending = false;
  const startBackgroundMusic = () => {
    const audio = document.getElementById('wedding-background-music');
    if (!audio || !audio.paused || audioStartPending) return;

    audio.loop = true;
    audio.muted = false;
    if (audio.volume <= 0) audio.volume = 1;
    audioStartPending = true;

    const getAudioState = () => ({
      src: audio.src,
      currentSrc: audio.currentSrc,
      paused: audio.paused,
      muted: audio.muted,
      volume: audio.volume,
      readyState: audio.readyState,
      networkState: audio.networkState,
      currentTime: audio.currentTime,
      error: audio.error ? { code: audio.error.code, message: audio.error.message } : null
    });

    try {
      const playback = audio.play();
      if (playback && typeof playback.then === 'function') {
        playback.then(() => {
          audioStartPending = false;
          const state = getAudioState();
          if (state.paused || state.muted || state.volume <= 0) {
            console.error('Background music play() resolved without audible playback.', state);
          } else {
            console.info('Background music is playing.', state);
          }
        }).catch((error) => {
          audioStartPending = false;
          console.error('Background music failed to play from the invitation cover.', error, getAudioState());
        });
      } else {
        audioStartPending = false;
        console.warn('The browser did not provide a playback Promise.', getAudioState());
      }
    } catch (error) {
      audioStartPending = false;
      console.error('Background music failed to start from the invitation cover.', error, getAudioState());
    }
  };

  const triggerOpen = () => {
    if (isOpening) return;
    isOpening = true;

    if (card) {
      const envelopeRect = envelope.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();
      const safeTop = 12;
      const desiredGap = 10;
      // Place the card above the envelope, clamping its top inside the viewport.
      const finalTop = Math.max(safeTop, envelopeRect.top - cardRect.height - desiredGap);
      const rise = Math.max(0, cardRect.top - finalTop);
      envelope.style.setProperty('--card-rise', `${rise}px`);
    }

    // Trigger visual opening animation on the envelope
    envelope.classList.add('is-opening');
    
    // Prepare main content to be visible
    mainContent.classList.remove('is-hidden');

    if (reducedMotion.matches || !card) {
      revealInvitation();
      overlay.addEventListener('transitionend', (event) => {
        if (event.target === overlay && event.propertyName === 'opacity') overlay.classList.add('is-hidden');
      }, { once: true });
      return;
    }

    // Let the card finish emerging before fading the opening screen away.
    const finishOpening = (event) => {
      if (event.target !== card || event.propertyName !== 'transform') return;
      card.removeEventListener('transitionend', finishOpening);
      revealInvitation();
      overlay.addEventListener('transitionend', (fadeEvent) => {
        if (fadeEvent.target === overlay && fadeEvent.propertyName === 'opacity') overlay.classList.add('is-hidden');
      }, { once: true });
    };
    card.addEventListener('transitionend', finishOpening);

    // Safety fallback: guaranteed unlock after 1200ms so scrolling is never trapped
    setTimeout(() => {
      revealInvitation();
      overlay.classList.add('is-hidden');
    }, 1200);
  };

  // Both cover interactions share one opening and audio path.
  const handleOpenInteraction = () => {
    triggerOpen();
    startBackgroundMusic();
  };

  envelope.addEventListener('click', handleOpenInteraction);
  if (openBtn) openBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    handleOpenInteraction();
  });

  // Keyboard accessibility: Enter or Space on envelope
  envelope.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleOpenInteraction();
    }
  });
}

/* ==========================================================================
   2. COUNTDOWN TIMER
   ========================================================================== */
function initCountdown() {
  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minutesEl = document.getElementById('cd-minutes');
  const secondsEl = document.getElementById('cd-seconds');
  const gridEl = document.getElementById('countdown-grid');
  const expiredMsg = document.getElementById('countdown-expired-msg');

  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  const targetDate = new Date(WEDDING_CONFIG.date).getTime();

  function updateCountdown() {
    const now = new Date().getTime();
    const distance = targetDate - now;

    if (isNaN(distance) || distance <= 0) {
      // Date has arrived or passed
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minutesEl.textContent = '00';
      secondsEl.textContent = '00';

      if (gridEl) gridEl.classList.add('is-hidden');
      if (expiredMsg) expiredMsg.classList.remove('is-hidden');
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    daysEl.textContent = String(Math.max(0, days)).padStart(2, '0');
    hoursEl.textContent = String(Math.max(0, hours)).padStart(2, '0');
    minutesEl.textContent = String(Math.max(0, minutes)).padStart(2, '0');
    secondsEl.textContent = String(Math.max(0, seconds)).padStart(2, '0');
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);
}

/* ==========================================================================
   3. EVENT CALENDAR LINKS
   ========================================================================== */
function initEventsCalendar() {
  const directionsLinks = document.querySelectorAll('.event-directions-link');

  directionsLinks.forEach((link) => {
    const index = Number(link.getAttribute('data-event-index'));
    const event = WEDDING_CONFIG.events[index];
    if (!event) return;

    const venueName = typeof event.venue === 'string' ? event.venue.trim() : '';
    const eventAddress = typeof event.venueAddress === 'string' ? event.venueAddress.trim() : '';
    const configuredAddress = venueName === WEDDING_CONFIG.venue.name
      ? String(WEDDING_CONFIG.venue.address || '').trim()
      : '';
    const venueAddress = eventAddress || configuredAddress;

    const addressDisplay = document.querySelector(`[data-event-address-index="${index}"]`);
    if (addressDisplay && venueAddress) {
      addressDisplay.textContent = venueAddress;
      addressDisplay.hidden = false;
    }

    if (event.mapsUrl) {
      link.href = event.mapsUrl;
      link.hidden = false;
    } else if (venueName === WEDDING_CONFIG.venue.name && WEDDING_CONFIG.venue.mapsUrl) {
      link.href = WEDDING_CONFIG.venue.mapsUrl;
      link.hidden = false;
    } else {
      link.hidden = true;
    }
  });

  const calButtons = document.querySelectorAll('.add-cal-btn');

  calButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const index = parseInt(btn.getAttribute('data-event-index'), 10);
      const ev = WEDDING_CONFIG.events[index];
      if (!ev) return;

      const title = encodeURIComponent(`${WEDDING_CONFIG.couple.fullName} — ${ev.title}`);
      const details = encodeURIComponent(`${ev.description}\nVenue: ${ev.venue}`);
      const location = encodeURIComponent(`${ev.venue}, ${ev.venueAddress || WEDDING_CONFIG.venue.address}`);
      const dates = `${ev.isoStart}/${ev.isoEnd}`;

      const googleCalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dates}&details=${details}&location=${location}`;

      window.open(googleCalUrl, '_blank', 'noopener,noreferrer');
    });
  });
}

/* ==========================================================================
   BACKGROUND MUSIC
   ========================================================================== */
function initBackgroundAudio() {
  const audio = document.getElementById('wedding-background-music');
  const toggle = document.getElementById('audio-toggle');
  const status = document.getElementById('audio-status');
  if (!audio || !toggle) return;

  let playbackRequested = false;

  const setPlaybackState = (isPlaying) => {
    toggle.setAttribute('aria-pressed', String(isPlaying));
    const label = isPlaying ? 'Turn background music off' : 'Turn background music on';
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
  };

  toggle.addEventListener('click', async () => {
    if (playbackRequested || !audio.paused) {
      playbackRequested = false;
      audio.pause();
      setPlaybackState(false);
      return;
    }

    playbackRequested = true;
    if (status) status.textContent = '';

    try {
      await audio.play();
      setPlaybackState(true);
    } catch (error) {
      playbackRequested = false;
      setPlaybackState(false);
      toggle.setAttribute('aria-label', 'Try starting background music again');
      toggle.title = 'Background music could not be played. Try again.';
      if (status) status.textContent = 'Background music could not be played. You can try again.';
    }
  });

  audio.addEventListener('play', () => setPlaybackState(true));
  audio.addEventListener('pause', () => {
    playbackRequested = false;
    setPlaybackState(false);
  });
  audio.addEventListener('error', () => {
    playbackRequested = false;
    setPlaybackState(false);
    toggle.setAttribute('aria-label', 'Try starting background music again');
    toggle.title = 'Background music could not be loaded. Try again.';
    if (status) status.textContent = 'Background music could not be loaded. You can try again.';
  });
}

/* ==========================================================================
   4. VENUE SECTION
   ========================================================================== */
function initVenueSection() {
  const venueNameEl = document.getElementById('venue-name-display');
  const venueAddressEl = document.getElementById('venue-address-display');
  const directionsBtn = document.getElementById('venue-directions-btn');
  const copyBtn = document.getElementById('copy-address-btn');
  const copyText = document.getElementById('copy-btn-text');

  if (venueNameEl) venueNameEl.textContent = WEDDING_CONFIG.venue.name;
  if (venueAddressEl) venueAddressEl.textContent = WEDDING_CONFIG.venue.address;
  if (directionsBtn) directionsBtn.href = WEDDING_CONFIG.venue.mapsUrl;

  if (copyBtn && copyText) {
    copyBtn.addEventListener('click', async () => {
      const fullAddress = `${WEDDING_CONFIG.venue.name}, ${WEDDING_CONFIG.venue.address}`;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(fullAddress);
        } else {
          // Fallback for older browsers / iframe contexts
          const textArea = document.createElement('textarea');
          textArea.value = fullAddress;
          textArea.style.position = 'fixed';
          textArea.style.left = '-9999px';
          document.body.appendChild(textArea);
          textArea.select();
          document.execCommand('copy');
          document.body.removeChild(textArea);
        }

        const original = copyText.textContent;
        copyText.textContent = 'Address Copied!';
        setTimeout(() => {
          copyText.textContent = original;
        }, 2200);
      } catch (err) {
        console.warn('Could not copy address: ', err);
      }
    });
  }
}

/* ==========================================================================
   6. RSVP FORM & VALIDATION
   ========================================================================== */
function initRsvpSection() {
  const rsvpSection = document.getElementById('rsvp');
  const rsvpNavLink = document.getElementById('nav-rsvp-link');
  const rsvpHeroBtn = document.getElementById('hero-rsvp-btn');

  // Check if RSVP is enabled in config
  if (!WEDDING_CONFIG.rsvp.enabled) {
    if (rsvpSection) rsvpSection.classList.add('is-hidden');
    if (rsvpNavLink) rsvpNavLink.classList.add('is-hidden');
    if (rsvpHeroBtn) rsvpHeroBtn.classList.add('is-hidden');
    return;
  }

  const form = document.getElementById('rsvp-form');
  const guestNameInput = document.getElementById('guest-name');
  const attendanceAccept = document.getElementById('attendance-accept');
  const attendanceDecline = document.getElementById('attendance-decline');
  const attendeesGroup = document.getElementById('attendees-group');
  const attendeesCount = document.getElementById('attendees-count');
  const dietaryGroup = document.getElementById('dietary-group');
  const dietaryPreference = document.getElementById('dietary-preference');
  const guestNotes = document.getElementById('guest-notes');

  const guestNameError = document.getElementById('guest-name-error');
  const attendanceError = document.getElementById('attendance-error');
  const attendeesError = document.getElementById('attendees-error');

  const submitBtn = document.getElementById('rsvp-submit-btn');
  const submitSpinner = document.getElementById('submit-spinner');
  const submitBtnLabel = document.getElementById('submit-btn-label');

  const confirmationBox = document.getElementById('rsvp-confirmation');
  const confirmedNameEl = document.getElementById('confirmed-guest-name');
  const confirmedMsgEl = document.getElementById('confirmed-message');
  const confirmedSummaryEl = document.getElementById('confirmed-summary');
  const editBtn = document.getElementById('rsvp-edit-btn');

  if (!form) return;

  // Conditional attendance field toggle
  function handleAttendanceChange() {
    attendanceError.textContent = '';
    if (attendanceAccept.checked) {
      attendeesGroup.classList.remove('is-hidden');
      attendeesCount.setAttribute('required', 'true');
      dietaryGroup.classList.remove('is-hidden');
      dietaryPreference.disabled = false;
    } else {
      attendeesGroup.classList.add('is-hidden');
      attendeesCount.removeAttribute('required');
      attendeesError.textContent = '';
      dietaryGroup.classList.add('is-hidden');
      dietaryPreference.disabled = true;
      dietaryPreference.selectedIndex = 0;
    }
  }

  if (attendanceAccept) attendanceAccept.addEventListener('change', handleAttendanceChange);
  if (attendanceDecline) attendanceDecline.addEventListener('change', handleAttendanceChange);
  // Apply the initial no-selection state and keep hidden values out of submissions.
  handleAttendanceChange();

  // Clear errors on input
  guestNameInput.addEventListener('input', () => {
    guestNameInput.classList.remove('is-invalid');
    guestNameError.textContent = '';
  });

  // Form submission handler
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    let isValid = true;
    const guestName = guestNameInput.value.trim();
    const isAttending = attendanceAccept.checked ? 'accept' : (attendanceDecline.checked ? 'decline' : null);

    // Validate Guest Name
    if (!guestName || guestName.length < 2) {
      guestNameInput.classList.add('is-invalid');
      guestNameError.textContent = 'Please enter your full name.';
      isValid = false;
    } else {
      guestNameInput.classList.remove('is-invalid');
      guestNameError.textContent = '';
    }

    // Validate Attendance Selection
    if (!isAttending) {
      attendanceError.textContent = 'Please indicate whether you can attend.';
      isValid = false;
    } else {
      attendanceError.textContent = '';
    }

    if (!isValid) return;

    // Build payload
    const rsvpPayload = {
      guestName,
      attendance: isAttending,
      attendeesCount: isAttending === 'accept' ? parseInt(attendeesCount.value, 10) : 0,
      dietaryPreference: attendanceAccept.checked && dietaryPreference ? dietaryPreference.value : 'None',
      notes: guestNotes ? guestNotes.value.trim() : '',
      submittedAt: new Date().toISOString()
    };

    // UI Loading state
    submitBtn.disabled = true;
    if (submitSpinner) submitSpinner.classList.remove('is-hidden');
    if (submitBtnLabel) submitBtnLabel.textContent = 'Sending RSVP...';

    try {
      // Execute simulated or backend submission
      await submitRsvp(rsvpPayload);

      // Display Confirmation
      form.classList.add('is-hidden');
      confirmationBox.classList.remove('is-hidden');

      if (confirmedNameEl) confirmedNameEl.textContent = guestName;

      if (isAttending === 'accept') {
        confirmedMsgEl.textContent = `We are overjoyed that you will be joining us for our special day! We have reserved ${rsvpPayload.attendeesCount} seat${rsvpPayload.attendeesCount > 1 ? 's' : ''} in your honor.`;
        confirmedSummaryEl.innerHTML = `
          <strong>RSVP Details:</strong><br>
          Status: Joyfully Attending<br>
          Guests: ${rsvpPayload.attendeesCount}<br>
          Dietary: ${rsvpPayload.dietaryPreference}
        `;
      } else {
        confirmedMsgEl.textContent = 'Thank you for letting us know. You will be dearly missed as we celebrate our wedding, but we hold your warm wishes in our hearts.';
        confirmedSummaryEl.innerHTML = `
          <strong>RSVP Details:</strong><br>
          Status: Regretfully Declining
        `;
      }

    } catch (err) {
      console.error('RSVP Submission error:', err);
      alert('There was an issue submitting your RSVP. Please try again.');
    } finally {
      submitBtn.disabled = false;
      if (submitSpinner) submitSpinner.classList.add('is-hidden');
      if (submitBtnLabel) submitBtnLabel.textContent = 'Send RSVP';
    }
  });

  // Edit response button
  if (editBtn) {
    editBtn.addEventListener('click', () => {
      confirmationBox.classList.add('is-hidden');
      form.classList.remove('is-hidden');
    });
  }
}

/**
 * Isolated RSVP submission logic.
 * Demonstrates clean separation of concerns: in production, replace with fetch() to Google Sheets,
 * Firebase, Supabase, or custom REST endpoint.
 */
async function submitRsvp(data) {
  if (WEDDING_CONFIG.rsvp.isDemoMode) {
    // Demonstration simulated delay
    console.info('[RSVP Demo Mode] Response captured locally:', data);
    return new Promise((resolve) => setTimeout(resolve, 600));
  } else {
    // Production Example:
    /*
    const response = await fetch('https://your-api-endpoint.com/rsvp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Submission failed');
    return await response.json();
    */
    return Promise.resolve({ success: true });
  }
}
