const express = require('express');
const {
  getTournaments,
  getTournament,
  createTournament,
  updateTournament,
  deleteTournament,
  approveTournament,
  rejectTournament,
  cancelTournament,
} = require('../controllers/tournamentController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, getTournaments);
router.get('/:id', protect, getTournament);
router.post('/', protect, createTournament);
router.patch('/:id/approve', protect, adminOnly, approveTournament);
router.patch('/:id/reject', protect, adminOnly, rejectTournament);
router.patch('/:id/cancel', protect, cancelTournament);
router.put('/:id', protect, adminOnly, updateTournament);
router.delete('/:id', protect, adminOnly, deleteTournament);

module.exports = router;
