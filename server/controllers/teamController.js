const Team = require('../models/Team');

exports.getTeams = async (req, res, next) => {
  try {
    const filter = {};
    const { tournamentId, q } = req.query;

    if (tournamentId) filter.tournament = tournamentId;
    if (q) filter.name = { $regex: q, $options: 'i' };

    const teams = await Team.find(filter)
      .populate('tournament', 'name sport')
      .populate('captain', 'name email')
      .sort({ name: 1 });

    res.json({ success: true, count: teams.length, data: teams });
  } catch (error) {
    next(error);
  }
};

exports.getTeam = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate('tournament', 'name sport')
      .populate('captain', 'name email')
      .populate('members', 'name email');

    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found' });
    }

    res.json({ success: true, data: team });
  } catch (error) {
    next(error);
  }
};

exports.createTeam = async (req, res, next) => {
  try {
    const { name, tournament, members, captain } = req.body;

    if (!name || !tournament) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name and tournament',
      });
    }

    const team = await Team.create({ name, tournament, members, captain });
    res.status(201).json({ success: true, data: team });
  } catch (error) {
    next(error);
  }
};

exports.updateTeam = async (req, res, next) => {
  try {
    const team = await Team.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found' });
    }

    res.json({ success: true, data: team });
  } catch (error) {
    next(error);
  }
};

exports.deleteTeam = async (req, res, next) => {
  try {
    const team = await Team.findByIdAndDelete(req.params.id);

    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found' });
    }

    res.json({ success: true, message: 'Team deleted' });
  } catch (error) {
    next(error);
  }
};
