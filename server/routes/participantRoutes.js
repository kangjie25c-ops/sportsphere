const express = require('express');
const {
  createRegistration,
  getMyRegistrations,
  getTournamentRegistrations,
  updateRegistrationStatus,
  cancelRegistration,
  getRegistrationCount,
} = require('../controllers/participantController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, createRegistration);
router.get('/my', protect, getMyRegistrations);
router.get('/tournament/:tournamentId/count', protect, getRegistrationCount);
router.get('/tournament/:tournamentId', protect, getTournamentRegistrations);
router.patch('/:id/status', protect, adminOnly, updateRegistrationStatus);
router.delete('/:id', protect, cancelRegistration);

module.exports = router;
