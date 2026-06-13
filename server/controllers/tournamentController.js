const Tournament = require('../models/Tournament');

const PUBLIC_STATUSES = ['upcoming', 'active', 'completed'];

exports.getTournaments = async (req, res, next) => {
  try {
    const filter = {};
    const { sport, status, q, mine, pending } = req.query;
    const isAdmin = req.user.role === 'admin';

    if (pending === 'true' && isAdmin) {
      filter.status = 'pending_approval';
    } else if (mine === 'true') {
      filter.createdBy = req.user._id;
    } else if (isAdmin && req.query.all === 'true') {
      // admin sees everything when all=true
    } else if (status) {
      filter.status = status;
    } else {
      filter.status = { $in: PUBLIC_STATUSES };
    }

    if (sport) filter.sport = new RegExp(sport, 'i');
    if (q) filter.name = { $regex: q, $options: 'i' };

    const tournaments = await Tournament.find(filter)
      .populate('createdBy', 'name email role')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: tournaments.length, data: tournaments });
  } catch (error) {
    next(error);
  }
};

exports.getTournament = async (req, res, next) => {
  try {
    const tournament = await Tournament.findById(req.params.id).populate(
      'createdBy',
      'name email'
    );

    if (!tournament) {
      return res.status(404).json({ success: false, message: 'Tournament not found' });
    }

    const isAdmin = req.user.role === 'admin';
    const isOwner =
      tournament.createdBy &&
      tournament.createdBy._id.toString() === req.user._id.toString();
    const isPublic = PUBLIC_STATUSES.includes(tournament.status);

    if (!isPublic && !isAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'This activity is not available yet',
      });
    }

    res.json({ success: true, data: tournament });
  } catch (error) {
    next(error);
  }
};

exports.createTournament = async (req, res, next) => {
  try {
const { name, sport, description, startDate, endDate, startTime, endTime, registrationDeadline, location, status } = req.body;
    const isAdmin = req.user.role === 'admin';

    if (!name || !sport || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, sport, startDate, and endDate',
      });
    }

    let finalStatus;
    if (isAdmin) {
      finalStatus = status && status !== 'pending_approval' ? status : 'upcoming';
    } else {
      finalStatus = 'pending_approval';
    }

const tournament = await Tournament.create({
  name,
  sport,
  description,
  startDate,
  endDate,
  startTime: startTime || '',
  endTime: endTime || '',
  registrationDeadline: registrationDeadline || null,
   location: location || '',
  status: finalStatus,
  createdBy: req.user._id,
});

    const message = isAdmin
      ? 'Tournament created and published'
      : 'Activity submitted — waiting for admin approval';

    res.status(201).json({ success: true, message, data: tournament });
  } catch (error) {
    next(error);
  }
};

exports.approveTournament = async (req, res, next) => {
  try {
    const tournament = await Tournament.findById(req.params.id);

    if (!tournament) {
      return res.status(404).json({ success: false, message: 'Tournament not found' });
    }

    if (tournament.status !== 'pending_approval') {
      return res.status(400).json({
        success: false,
        message: 'Only pending activities can be approved',
      });
    }

    tournament.status = 'upcoming';
    tournament.adminNote = req.body?.adminNote || '';  // ← 修复这里
    await tournament.save();

    res.json({
      success: true,
      message: 'Activity approved — now visible to all users',
      data: tournament,
    });
  } catch (error) {
    next(error);
  }
};

exports.rejectTournament = async (req, res, next) => {
  try {
    const tournament = await Tournament.findById(req.params.id);

    if (!tournament) {
      return res.status(404).json({ success: false, message: 'Tournament not found' });
    }

    if (tournament.status !== 'pending_approval') {
      return res.status(400).json({
        success: false,
        message: 'Only pending activities can be rejected',
      });
    }

    tournament.status = 'rejected';
    tournament.adminNote = req.body.adminNote || 'Rejected by admin';
    await tournament.save();

    res.json({ success: true, message: 'Activity rejected', data: tournament });
  } catch (error) {
    next(error);
  }
};

exports.cancelTournament = async (req, res, next) => {
  try {
    const tournament = await Tournament.findById(req.params.id);

    if (!tournament) {
      return res.status(404).json({ success: false, message: 'Tournament not found' });
    }

    const isAdmin = req.user.role === 'admin';
    const isOwner = tournament.createdBy.toString() === req.user._id.toString();

    if (!isAdmin && !isOwner) {
      return res.status(403).json({ success: false, message: 'Not allowed' });
    }

    if (!isAdmin && !['pending_approval', 'upcoming'].includes(tournament.status)) {
      return res.status(400).json({
        success: false,
        message: 'You can only cancel pending or upcoming activities you created',
      });
    }

    if (['cancelled', 'completed', 'rejected'].includes(tournament.status)) {
      return res.status(400).json({
        success: false,
        message: 'Activity is already closed',
      });
    }

    tournament.status = 'cancelled';
    tournament.adminNote = req.body.adminNote || (isAdmin ? 'Cancelled by admin' : 'Cancelled by user');
    await tournament.save();

    res.json({ success: true, message: 'Activity cancelled', data: tournament });
  } catch (error) {
    next(error);
  }
};

exports.updateTournament = async (req, res, next) => {
  try {
    const updates = { ...req.body };
    delete updates.createdBy;
    if (req.user.role !== 'admin') {
      delete updates.status;
    }

    const tournament = await Tournament.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!tournament) {
      return res.status(404).json({ success: false, message: 'Tournament not found' });
    }

    res.json({ success: true, data: tournament });
  } catch (error) {
    next(error);
  }
};

exports.deleteTournament = async (req, res, next) => {
  try {
    const tournament = await Tournament.findByIdAndDelete(req.params.id);

    if (!tournament) {
      return res.status(404).json({ success: false, message: 'Tournament not found' });
    }

    res.json({ success: true, message: 'Tournament deleted' });
  } catch (error) {
    next(error);
  }
};
