const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'data', 'db.json');

function readDb() {
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(raw);
}

function writeDb(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

exports.getHealth = (_req, res) => {
  res.json({
    status: 'OK',
    service: 'CyberNest 0x01 Backend API',
    organizer: 'Securinets ENIT',
    timestamp: new Date().toISOString()
  });
};

exports.getEventOverview = (_req, res) => {
  const db = readDb();
  res.json({
    event: db.event,
    tracks: db.tracks,
    schedule: db.schedule
  });
};

exports.getTracks = (_req, res) => {
  const db = readDb();
  res.json({ tracks: db.tracks });
};

exports.createRegistration = (req, res) => {
  const { fullName, email, organization, participantType, track } = req.body || {};

  if (!fullName || !email || !organization || !track) {
    return res.status(400).json({
      success: false,
      message: 'Tous les champs obligatoires doivent être renseignés.'
    });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      message: 'Adresse email invalide.'
    });
  }

  const db = readDb();
  const alreadyExists = db.registrations.find(
    (r) => r.email.toLowerCase() === email.toLowerCase()
  );
  if (alreadyExists) {
    return res.status(409).json({
      success: false,
      message: `Cette adresse email est déjà inscrite (Ticket : ${alreadyExists.ticketId}).`
    });
  }

  const selectedTrack = db.tracks.find((t) => t.id === track);
  if (!selectedTrack) {
    return res.status(400).json({
      success: false,
      message: 'Parcours sélectionné invalide (debutant, passerelle ou intermediaire).'
    });
  }

  const isWaitlist = selectedTrack.registered >= selectedTrack.capacity;
  if (isWaitlist) {
    selectedTrack.waitlistCount += 1;
  } else {
    selectedTrack.registered += 1;
  }

  const ticketId = `CN01-REG-${String(db.registrations.length + 101).padStart(4, '0')}`;
  const registrationRecord = {
    ticketId,
    fullName,
    email,
    organization,
    participantType: participantType || 'externe',
    track: selectedTrack.id,
    trackName: selectedTrack.name,
    status: isWaitlist ? 'waitlist' : 'confirmed',
    waitlistPosition: isWaitlist ? selectedTrack.waitlistCount : null,
    createdAt: new Date().toISOString()
  };

  db.registrations.push(registrationRecord);
  writeDb(db);

  return res.status(201).json({
    success: true,
    status: registrationRecord.status,
    ticketId,
    trackName: selectedTrack.name,
    waitlistPosition: registrationRecord.waitlistPosition,
    message: isWaitlist
      ? `Le parcours ${selectedTrack.name} est complet. Vous êtes placé(e) en liste d'attente (#${selectedTrack.waitlistCount}).`
      : `Inscription confirmée pour le parcours ${selectedTrack.name} ! Votre identifiant : ${ticketId}`
  });
};

exports.verifyCertificate = (req, res) => {
  const code = (req.params.code || '').trim().toUpperCase();
  const db = readDb();
  const cert = db.certificates.find((c) => c.code.toUpperCase() === code);

  if (!cert) {
    return res.status(404).json({
      valid: false,
      message: `Aucune attestation officielle trouvée pour l'identifiant "${code}".`
    });
  }

  return res.json({
    valid: true,
    certificate: cert
  });
};
