const ParticipantRegistration = require('../models/ParticipantRegistration');
const Tournament = require('../models/Tournament');

exports.createRegistration = async (req, res, next) => {
  try {
    const {
      tournament,
      participantName,
      phone,
      email,
      teamName,
      emergencyContact,
      notes,
    } = req.body;

    if (!tournament || !participantName || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Please provide tournament, name, and phone',
      });
    }

    const tournamentDoc = await Tournament.findById(tournament);
    if (!tournamentDoc) {
      return res.status(404).json({ success: false, message: 'Tournament not found' });
    }
    if (!['upcoming', 'active'].includes(tournamentDoc.status)) {
      return res.status(400).json({
        success: false,
        message: 'Registration is only open for approved upcoming/active activities',
      });
    }
     
     if (tournamentDoc.registrationDeadline && new Date() > new Date(tournamentDoc.registrationDeadline)) {
  return res.status(400).json({
    success: false,
    message: 'Registration deadline has passed',
  });
}


    const existing = await ParticipantRegistration.findOne({
      tournament,
      user: req.user._id,
      status: { $ne: 'cancelled' },
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'You are already registered for this tournament',
      });
    }

    const registration = await ParticipantRegistration.create({
      tournament,
      user: req.user._id,
      participantName,
      phone,
      email: email || req.user.email,
      teamName,
      emergencyContact,
      notes,
    });

    await registration.populate('tournament', 'name sport status startDate endDate');

    res.status(201).json({ success: true, data: registration });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'You are already registered for this tournament',
      });
    }
    next(error);
  }
};

exports.getMyRegistrations = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = { user: req.user._id };
    if (status) filter.status = status;

    const list = await ParticipantRegistration.find(filter)
      .populate('tournament', 'name sport status startDate endDate')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: list.length, data: list });
  } catch (error) {
    next(error);
  }
};

exports.getTournamentRegistrations = async (req, res, next) => {
  try {
    const { tournamentId } = req.params;
    const { status, q } = req.query;

    const filter = { tournament: tournamentId };
    if (status) filter.status = status;
    if (q) {
      filter.$or = [
        { participantName: { $regex: q, $options: 'i' } },
        { phone: { $regex: q, $options: 'i' } },
        { teamName: { $regex: q, $options: 'i' } },
      ];
    }

    const list = await ParticipantRegistration.find(filter)
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    const summary = {
      total: list.length,
      pending: list.filter((r) => r.status === 'pending').length,
      confirmed: list.filter((r) => r.status === 'confirmed').length,
    };

    res.json({ success: true, summary, data: list });
  } catch (error) {
    next(error);
  }
};

exports.updateRegistrationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['pending', 'confirmed', 'cancelled'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const registration = await ParticipantRegistration.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).populate('tournament', 'name');

    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    res.json({ success: true, data: registration });
  } catch (error) {
    next(error);
  }
};

exports.cancelRegistration = async (req, res, next) => {
  try {
    const registration = await ParticipantRegistration.findById(req.params.id);

    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    const isOwner = registration.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not allowed' });
    }

    registration.status = 'cancelled';
    await registration.save();

    res.json({ success: true, message: 'Registration cancelled', data: registration });
  } catch (error) {
    next(error);
  }
};

exports.getRegistrationCount = async (req, res, next) => {
  try {
    const { tournamentId } = req.params;
    const count = await ParticipantRegistration.countDocuments({
      tournament: tournamentId,
      status: { $ne: 'cancelled' },
    });
    res.json({ success: true, count });
  } catch (error) {
    next(error);
  }
};