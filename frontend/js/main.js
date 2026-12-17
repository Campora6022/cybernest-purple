/**
 * CyberNest 0x01 — Version 4 (Tactical HUD & Bento Edition)
 * Logique interactive : Cooldown grand format vers le 16 Janvier 2027,
 * Matrice des 5 objectifs, jauges des 3 parcours, agenda filtrable Jour 1 / Jour 2,
 * pass participant & vérification d'attestations.
 */

const AXES_DATA = {
  pedagogique: {
    title: '01 // Axe Pédagogique — Progression structurée',
    description:
      'Accueillir les débutants en cybersécurité et les former grâce à des ateliers pratiques, tout en maintenant un véritable équilibre entre les niveaux débutant, passerelle et intermédiaire.'
  },
  technique: {
    title: '02 // Axe Technique — Mise en pratique immédiate',
    description:
      'Consolider et appliquer directement les compétences acquises durant les ateliers lors d’une mini-compétition organisée le second jour (dimanche 17 janvier 2027).'
  },
  communautaire: {
    title: '03 // Axe Communautaire — Synergie Securinets & Externes',
    description:
      'Renforcer la communauté Securinets ENIT et favoriser des échanges durables entre membres du club et participants externes autour de pauses café et déjeuners partagés.'
  },
  professionnel: {
    title: '04 // Axe Professionnel — Attestations vérifiables',
    description:
      'Valoriser l’engagement de chaque participant présent par la délivrance d’une attestation officielle de présence consultable et vérifiable directement sur ce site.'
  },
  perennite: {
    title: '05 // Axe Pérennité — Un rendez-vous annuel reconnu',
    description:
      'Poser les fondations d’un événement annuel emblématique de Securinets ENIT, doté d’une identité visuelle forte et d’une plateforme web dédiée.'
  }
};

document.addEventListener('DOMContentLoaded', async () => {
  // 0. Écran de chargement Securinets ENIT de 3 secondes (logo uniquement)
  const preloader = document.getElementById('secuPreloader');
  if (preloader) {
    document.body.classList.add('is-loading');
    setTimeout(() => {
      preloader.classList.add('hidden');
      document.body.classList.remove('is-loading');
    }, 3000);
  }

  const api = window.cyberNestApi;
  let currentSchedule = null;
  let currentDay = 'day1';
  let currentFilter = 'all';

  // 1. Mobile Navigation Toggle
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');
  if (mobileMenuBtn && navLinks) {
    mobileMenuBtn.addEventListener('click', () => {
      const expanded = navLinks.classList.toggle('open');
      mobileMenuBtn.setAttribute('aria-expanded', String(expanded));
    });
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 1b. Minimisation automatique de la barre flottante dès qu'on glisse en bas de la 1ère page
  const floatingNavWrap = document.getElementById('top');
  const heroSection = document.getElementById('hero');
  if (floatingNavWrap) {
    const handleNavbarMinimize = () => {
      const threshold = heroSection ? Math.max(180, heroSection.offsetHeight - 120) : 520;
      if (window.scrollY > threshold) {
        floatingNavWrap.classList.add('is-minimized');
      } else {
        floatingNavWrap.classList.remove('is-minimized');
      }
    };
    handleNavbarMinimize();
    window.addEventListener('scroll', handleNavbarMinimize, { passive: true });
    window.addEventListener('resize', handleNavbarMinimize, { passive: true });
  }

  // 2. Mega Cooldown / Countdown — Déchiffrement Cryptographique au Scroll (Cyber Decrypt)
  const eventStart = new Date('2027-01-16T07:30:00+01:00').getTime();
  const HEX_GLYPHS = '0123456789ABCDEF#X';
  const UNIT_KEYS = ['days', 'hours', 'minutes', 'seconds'];
  const elMap = {
    days: document.getElementById('cdDays'),
    hours: document.getElementById('cdHours'),
    minutes: document.getElementById('cdMinutes'),
    seconds: document.getElementById('cdSeconds')
  };
  const boxMap = {
    days: document.querySelector('.mega-cd-box[data-unit="days"]'),
    hours: document.querySelector('.mega-cd-box[data-unit="hours"]'),
    minutes: document.querySelector('.mega-cd-box[data-unit="minutes"]'),
    seconds: document.querySelector('.mega-cd-box[data-unit="seconds"]')
  };
  const lockedUnits = { days: true, hours: true, minutes: true, seconds: true };
  const prevValues = { days: null, hours: null, minutes: null, seconds: null };
  let isSequenceRunning = false;

  function computeFormattedCountdown() {
    const now = Date.now();
    const diff = Math.max(0, eventStart - now);
    return {
      days: String(Math.floor(diff / (1000 * 60 * 60 * 24))).padStart(3, '0'),
      hours: String(Math.floor((diff / (1000 * 60 * 60)) % 24)).padStart(2, '0'),
      minutes: String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, '0'),
      seconds: String(Math.floor((diff / 1000) % 60)).padStart(2, '0')
    };
  }

  function randomCipherText(length) {
    let out = '';
    for (let i = 0; i < length; i += 1) {
      out += HEX_GLYPHS[Math.floor(Math.random() * HEX_GLYPHS.length)];
    }
    return out;
  }

  function restartSecondsBar() {
    const bar = document.getElementById('secondsPulseBar');
    if (!bar) return;
    bar.classList.remove('is-running');
    void bar.offsetWidth;
    bar.classList.add('is-running');
  }

  function microDecodeUnit(unitKey, finalValue) {
    const el = elMap[unitKey];
    const box = boxMap[unitKey];
    if (!el || !box) return;

    box.classList.add('is-ticking');
    let step = 0;
    const microTimer = setInterval(() => {
      step += 1;
      if (step < 3) {
        el.textContent = randomCipherText(finalValue.length);
      } else {
        clearInterval(microTimer);
        el.textContent = finalValue;
        setTimeout(() => box.classList.remove('is-ticking'), 180);
      }
    }, 45);
  }

  function updateCountdownLive() {
    const values = computeFormattedCountdown();
    UNIT_KEYS.forEach((key) => {
      if (!lockedUnits[key]) return;
      const el = elMap[key];
      if (!el) return;

      if (prevValues[key] === null) {
        el.textContent = values[key];
        prevValues[key] = values[key];
      } else if (prevValues[key] !== values[key]) {
        prevValues[key] = values[key];
        microDecodeUnit(key, values[key]);
      }
    });
    restartSecondsBar();
  }

  function runCyberDecryptSequence() {
    if (isSequenceRunning) return;
    isSequenceRunning = true;

    const panel = document.getElementById('cyberDecryptPanel');
    const statusTag = document.getElementById('decryptStatusTag');

    if (panel) {
      panel.classList.remove('is-scanning');
      void panel.offsetWidth;
      panel.classList.add('is-scanning');
    }

    if (statusTag) {
      statusTag.textContent = 'DÉCHIFFREMENT...';
      statusTag.classList.remove('is-synced');
    }

    const lockDelays = {
      days: 360,
      hours: 620,
      minutes: 880,
      seconds: 1140
    };

    UNIT_KEYS.forEach((key) => {
      lockedUnits[key] = false;
      const box = boxMap[key];
      const el = elMap[key];
      if (box) {
        box.classList.remove('is-locked', 'is-just-locked');
        box.classList.add('is-scrambling');
      }

      const len = key === 'days' ? 3 : 2;
      const scrambleInterval = setInterval(() => {
        if (el) el.textContent = randomCipherText(len);
      }, 42);

      setTimeout(() => {
        clearInterval(scrambleInterval);
        lockedUnits[key] = true;
        const fresh = computeFormattedCountdown();
        prevValues[key] = fresh[key];
        if (el) el.textContent = fresh[key];
        if (box) {
          box.classList.remove('is-scrambling');
          box.classList.add('is-locked', 'is-just-locked');
        }

        if (key === 'seconds') {
          isSequenceRunning = false;
          if (statusTag) {
            statusTag.textContent = 'CHRONO SYNCHRONISÉ';
            statusTag.classList.add('is-synced');
          }
          restartSecondsBar();
        }
      }, lockDelays[key]);
    });
  }

  // Initialisation immédiate + mise à jour chaque seconde
  updateCountdownLive();
  setInterval(updateCountdownLive, 1000);

  // Déclenchement automatique du déchiffrement dès l'arrivée sur la section
  const decryptPanel = document.getElementById('cyberDecryptPanel');
  const replayDecryptBtn = document.getElementById('replayDecryptBtn');
  let hasAutoDecrypted = false;

  if (decryptPanel) {
    if ('IntersectionObserver' in window) {
      const decryptObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !hasAutoDecrypted) {
              hasAutoDecrypted = true;
              runCyberDecryptSequence();
              decryptObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.25 }
      );
      decryptObserver.observe(decryptPanel);
    } else {
      runCyberDecryptSequence();
    }
  }

  if (replayDecryptBtn) {
    replayDecryptBtn.addEventListener('click', () => {
      runCyberDecryptSequence();
    });
  }

  // 3. Interactive 5-Axis Selector
  const axisDetailPanel = document.getElementById('axisDetailPanel');
  function renderAxis(axisKey) {
    const info = AXES_DATA[axisKey] || AXES_DATA.pedagogique;
    if (axisDetailPanel) {
      axisDetailPanel.innerHTML = `
        <h4>${info.title}</h4>
        <p>${info.description}</p>
      `;
    }
  }
  renderAxis('pedagogique');

  document.querySelectorAll('.axis-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.axis-pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderAxis(btn.dataset.axis);
    });
  });

  // 4. Render Tracks & Live Capacity
  function renderTracks(tracks) {
    let totalRemaining = 0;

    tracks.forEach((track) => {
      const remaining = Math.max(0, track.capacity - track.registered);
      totalRemaining += remaining;
      const pct = Math.min(100, Math.round((track.registered / track.capacity) * 100));
      const isFull = remaining === 0;

      const badgeEl = document.getElementById(`badge-${track.id}`);
      const spotsEl = document.getElementById(`spots-${track.id}`);
      const barEl = document.getElementById(`bar-${track.id}`);

      if (badgeEl) {
        if (isFull) {
          badgeEl.textContent = `Liste d'attente (${track.waitlistCount})`;
          badgeEl.className = 'track-status badge-waitlist';
        } else {
          badgeEl.textContent = `${remaining} places restantes`;
          badgeEl.className = 'track-status badge-open';
        }
      }

      if (spotsEl) {
        spotsEl.textContent = `${track.registered} / ${track.capacity} places`;
      }

      if (barEl) {
        barEl.style.width = `${pct}%`;
      }
    });

    const heroRemainingEl = document.getElementById('heroLiveRemaining');
    if (heroRemainingEl) {
      heroRemainingEl.textContent = `${totalRemaining} places disponibles`;
    }
  }

  // 5. Render Schedule Timeline (Day 1 / Day 2 + Category Filter)
  function renderSchedule() {
    const timeline = document.getElementById('scheduleTimeline');
    if (!timeline || !currentSchedule) return;

    const rawItems = currentSchedule[currentDay] || [];
    const items =
      currentFilter === 'all'
        ? rawItems
        : rawItems.filter((item) => item.type === currentFilter);

    if (items.length === 0) {
      timeline.innerHTML = `<div class="timeline-item"><div class="tl-time">--:--</div><div><div class="tl-title">Aucun créneau dans ce filtre</div></div><span class="tl-tag">Info</span></div>`;
      return;
    }

    timeline.innerHTML = items
      .map(
        (item) => `
        <div class="timeline-item type-${item.type}">
          <div class="tl-time">${item.time}</div>
          <div>
            <div class="tl-title">${item.title}</div>
            <div class="tl-note">${item.note}</div>
          </div>
          <span class="tl-tag">${item.tag}</span>
        </div>
      `
      )
      .join('');
  }

  async function syncEventData() {
    const { source, data } = await api.fetchEventOverview();
    const apiStatusEl = document.getElementById('apiStatus');
    if (apiStatusEl) {
      apiStatusEl.classList.toggle('online', source === 'backend');
      apiStatusEl.classList.toggle('offline', source !== 'backend');
      apiStatusEl.querySelector('.status-label').textContent =
        source === 'backend' ? 'API: ONLINE' : 'MODE DEMO';
    }

    currentSchedule = data.schedule;
    renderTracks(data.tracks);
    renderSchedule();
  }

  await syncEventData();

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      currentDay = btn.dataset.day;
      renderSchedule();
    });
  });

  document.querySelectorAll('.filter-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.filter-chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      currentFilter = chip.dataset.filter;
      renderSchedule();
    });
  });

  document.querySelectorAll('.select-track-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const trackId = btn.dataset.track;
      const selectEl = document.getElementById('trackSelect');
      if (selectEl) {
        selectEl.value = trackId;
      }
      document.getElementById('inscription').scrollIntoView({ behavior: 'smooth' });
      document.getElementById('fullName').focus();
    });
  });

  // 6. Handle Registration Form Submission + Digital Ticket Preview
  const regForm = document.getElementById('registrationForm');
  const regFeedback = document.getElementById('regFeedback');
  const submitRegBtn = document.getElementById('submitRegBtn');

  if (regForm) {
    regForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      regFeedback.className = 'form-feedback';
      regFeedback.textContent = 'Enregistrement de votre dossier...';
      submitRegBtn.disabled = true;

      const payload = {
        fullName: document.getElementById('fullName').value.trim(),
        email: document.getElementById('email').value.trim(),
        organization: document.getElementById('organization').value.trim(),
        participantType: document.getElementById('participantType').value,
        track: document.getElementById('trackSelect').value
      };

      if (!payload.fullName || !payload.email || !payload.organization) {
        regFeedback.className = 'form-feedback error';
        regFeedback.textContent = 'Veuillez remplir tous les champs obligatoires.';
        submitRegBtn.disabled = false;
        return;
      }

      try {
        const res = await api.registerParticipant(payload);
        regFeedback.className =
          res.status === 'waitlist' ? 'form-feedback waitlist' : 'form-feedback success';
        regFeedback.innerHTML = `
          <strong>${res.status === 'waitlist' ? '⏳ Liste d’attente activée' : '✅ Place réservée — CyberNest 0x01'}</strong><br/>
          ${res.message}
          <div class="ticket-box">
            <div><strong class="text-green">PASS PARTICIPANT :</strong> ${payload.fullName}</div>
            <div><strong>Parcours :</strong> ${res.trackName} • <strong>ID :</strong> <code>${res.ticketId}</code></div>
            <div><strong>Rendez-vous :</strong> Samedi 16 Janvier 2027 à 07:30 — ENIT</div>
          </div>
        `;
        regForm.reset();
        await syncEventData();
      } catch (err) {
        regFeedback.className = 'form-feedback error';
        regFeedback.textContent = err.message || 'Une erreur est survenue.';
      } finally {
        submitRegBtn.disabled = false;
      }
    });
  }

  // 7. Handle Certificate Verification
  const certForm = document.getElementById('certificateForm');
  const certInput = document.getElementById('certCode');
  const certResult = document.getElementById('certResult');

  async function runCertificateCheck(code) {
    if (!code) return;
    certResult.className = 'cert-result';
    certResult.innerHTML = '<span>Contrôle de signature en cours...</span>';

    const res = await api.verifyCertificate(code);
    if (res.valid && res.certificate) {
      const c = res.certificate;
      certResult.className = 'cert-result cert-valid';
      certResult.innerHTML = `
        <div class="text-green" style="font-weight:700; margin-bottom:0.45rem;">✔ ATTESTATION OFFICIELLE AUTHENTIFIÉE</div>
        <div><strong>Titulaire :</strong> ${c.participantName}</div>
        <div><strong>Parcours suivi :</strong> ${c.track}</div>
        <div><strong>Édition :</strong> ${c.edition} (${c.dates})</div>
        <div><strong>Délivrée par :</strong> ${c.organizer}</div>
        <div><strong>Identifiant :</strong> <code>${c.code}</code></div>
      `;
    } else {
      certResult.className = 'cert-result cert-invalid';
      certResult.innerHTML = `
        <div style="color:#f87171; font-weight:700;">✖ ATTESTATION INTROUVABLE</div>
        <div>${res.message || 'Code invalide.'}</div>
      `;
    }
  }

  if (certForm) {
    certForm.addEventListener('submit', (e) => {
      e.preventDefault();
      runCertificateCheck(certInput.value);
    });
  }

  document.querySelectorAll('.code-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      certInput.value = chip.dataset.code;
      runCertificateCheck(chip.dataset.code);
    });
  });
});
