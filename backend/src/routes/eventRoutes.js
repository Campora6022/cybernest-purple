const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');

router.get('/health', eventController.getHealth);
router.get('/event', eventController.getEventOverview);
router.get('/tracks', eventController.getTracks);
router.post('/registrations', eventController.createRegistration);
router.get('/certificates/:code', eventController.verifyCertificate);

module.exports = router;
