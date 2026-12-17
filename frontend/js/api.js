/**
 * CyberNest 0x01 — Client API Service
 * Connecte le Frontend (Page d'Accueil) au Backend REST API (Node.js / Express)
 * Inclut un mode de secours local (fallback) si le serveur backend n'est pas encore démarré.
 */

const API_BASE_URL = 'http://localhost:5000/api';

const FALLBACK_EVENT_DATA = {
  event: {
    name: 'CyberNest 0x01',
    edition: 'Première édition',
    organizer: 'Securinets ENIT',
    slogan: 'A place to learn, then fly',
    dates: '16 & 17 janvier 2027',
    location: 'ENIT',
    expectedParticipants: 100
  },
  tracks: [
    {
      id: 'debutant',
      name: 'Débutant',
      tagline: 'Fondations accessibles et pratique guidée',
      capacity: 40,
      registered: 26,
      waitlistCount: 0
    },
    {
      id: 'passerelle',
      name: 'Passerelle',
      tagline: 'Démarre en douceur puis gagne progressivement en difficulté',
      capacity: 35,
      registered: 25,
      waitlistCount: 0
    },
    {
      id: 'intermediaire',
      name: 'Intermédiaire',
      tagline: 'Défis pratiques approfondis pour apprenants expérimentés',
      capacity: 25,
      registered: 20,
      waitlistCount: 0
    }
  ],
  schedule: {
    day1: [
      { time: '07:30 - 08:30', title: "Accueil, packs de bienvenue et cérémonie d'ouverture", note: 'Remise des packs (premier arrivé, premier servi)', type: 'highlight', tag: 'Ouverture' },
      { time: '09:00 - 10:30', title: 'Ateliers pratiques — Session 1', note: 'Selon le parcours choisi (Débutant, Passerelle, Intermédiaire)', type: 'workshop', tag: 'Ateliers' },
      { time: '10:30 - 11:00', title: 'Pause café', note: 'Échanges entre membres Securinets et participants externes', type: 'break', tag: 'Networking' },
      { time: '11:00 - 12:30', title: 'Ateliers pratiques — Session 2', note: 'Mise en pratique guidée par parcours', type: 'workshop', tag: 'Ateliers' },
      { time: '12:30 - 13:15', title: 'Pause déjeuner', note: 'Déjeuner partagé sur place à l’ENIT', type: 'break', tag: 'Pause' },
      { time: '13:30 - 15:00', title: 'Ateliers pratiques — Session 3', note: 'Approfondissement technique', type: 'workshop', tag: 'Ateliers' },
      { time: '15:00 - 15:30', title: 'Pause café', note: 'Pause et discussions communautaires', type: 'break', tag: 'Networking' },
      { time: '15:30 - 16:30', title: 'Ateliers pratiques — Session 4', note: 'Clôture des ateliers du Jour 1', type: 'workshop', tag: 'Ateliers' },
      { time: '16:30', title: 'Fin de la première journée', note: 'Rendez-vous le lendemain à 09:00', type: 'break', tag: 'Fin Jour 1' }
    ],
    day2: [
      { time: '09:00 - 10:30', title: 'Ateliers pratiques — Session 5', note: 'Préparation finale avant la mini-compétition', type: 'workshop', tag: 'Ateliers' },
      { time: '10:30 - 11:00', title: 'Pause café', note: 'Networking & préparation des équipes', type: 'break', tag: 'Networking' },
      { time: '11:00 - 12:30', title: 'Ateliers pratiques — Session 6', note: 'Dernière session pratique par parcours', type: 'workshop', tag: 'Ateliers' },
      { time: '12:30 - 13:15', title: 'Pause déjeuner', note: 'Déjeuner avant le lancement des défis', type: 'break', tag: 'Pause' },
      { time: '13:30 - 16:00', title: 'Mini-compétition CyberNest 0x01', note: 'Mise en pratique des compétences acquises durant les deux jours', type: 'highlight', tag: 'Compétition' },
      { time: '16:00 - 17:00', title: 'Cérémonie de clôture et annonce des gagnants', note: 'Remise des distinctions et validation des attestations', type: 'highlight', tag: 'Clôture' },
      { time: '17:00', title: 'Fin de l’événement', note: 'A place to learn, then fly — Securinets ENIT', type: 'break', tag: 'Fin' }
    ]
  },
  certificates: {
    'CN01-2027-001': {
      code: 'CN01-2027-001',
      participantName: 'Amine Trabelsi',
      track: 'Passerelle',
      edition: 'CyberNest 0x01',
      dates: '16 & 17 janvier 2027',
      organizer: 'Securinets ENIT',
      verified: true
    },
    'CN01-2027-042': {
      code: 'CN01-2027-042',
      participantName: 'Sarra Mejri',
      track: 'Débutant',
      edition: 'CyberNest 0x01',
      dates: '16 & 17 janvier 2027',
      organizer: 'Securinets ENIT',
      verified: true
    }
  }
};

class CyberNestAPI {
  constructor() {
    this.isOnline = false;
    this.localState = JSON.parse(JSON.stringify(FALLBACK_EVENT_DATA));
  }

  async fetchEventOverview() {
    try {
      const response = await fetch(`${API_BASE_URL}/event`);
      if (!response.ok) throw new Error('Backend indisponible');
      const data = await response.json();
      this.isOnline = true;
      return { source: 'backend', data };
    } catch (_err) {
      this.isOnline = false;
      return { source: 'local', data: this.localState };
    }
  }

  async registerParticipant(payload) {
    try {
      const response = await fetch(`${API_BASE_URL}/registrations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Erreur lors de l'inscription");
      }
      this.isOnline = true;
      return data;
    } catch (err) {
      // Fallback local simulation if backend is not running yet
      if (this.isOnline) throw err;

      const track = this.localState.tracks.find((t) => t.id === payload.track);
      if (!track) throw new Error('Parcours invalide.');

      const isWaitlist = track.registered >= track.capacity;
      if (isWaitlist) {
        track.waitlistCount += 1;
      } else {
        track.registered += 1;
      }

      const ticketId = `CN01-REG-${Math.floor(1000 + Math.random() * 9000)}`;
      return {
        success: true,
        status: isWaitlist ? 'waitlist' : 'confirmed',
        ticketId,
        trackName: track.name,
        waitlistPosition: isWaitlist ? track.waitlistCount : null,
        message: isWaitlist
          ? `Le parcours ${track.name} est complet. Vous êtes inscrit(e) en liste d'attente (#${track.waitlistCount}).`
          : `Inscription confirmée pour le parcours ${track.name} ! Votre identifiant : ${ticketId}`
      };
    }
  }

  async verifyCertificate(code) {
    const cleanCode = code.trim().toUpperCase();
    try {
      const response = await fetch(`${API_BASE_URL}/certificates/${encodeURIComponent(cleanCode)}`);
      const data = await response.json();
      this.isOnline = true;
      return data;
    } catch (_err) {
      const cert = this.localState.certificates[cleanCode];
      if (!cert) {
        return {
          valid: false,
          message: `Aucune attestation trouvée pour le code "${cleanCode}".`
        };
      }
      return { valid: true, certificate: cert };
    }
  }
}

window.cyberNestApi = new CyberNestAPI();
