const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const User = require('../models/User');
const Ticket = require('../models/Ticket');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

// Admin stats endpoint
router.get('/stats', [auth, admin], async (req, res) => {
  try {
    const totalEvents = await Event.countDocuments();
    const totalUsers = await User.countDocuments();
    const totalRevenueAgg = await Ticket.aggregate([
      { $match: { status: 'confirmed' } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);
    const totalRevenue = totalRevenueAgg[0]?.total || 0;
    const recentEvents = await Event.find().sort({ createdAt: -1 }).limit(5);
    const recentUsers = await User.find().sort({ createdAt: -1 }).limit(5);
    res.json({ totalEvents, totalUsers, totalRevenue, recentEvents, recentUsers });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching admin stats', error: error.message });
  }
});

// Get all users (admin only)
router.get('/users', [auth, admin], async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
});

// Get all tickets (admin only)
router.get('/all-tickets', [auth, admin], async (req, res) => {
  try {
    const tickets = await Ticket.find()
      .populate('user', 'name email')
      .populate('event', 'title date location')
      .sort({ createdAt: -1 });
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching tickets', error: error.message });
  }
});

// Approve ticket (admin only)
router.put('/tickets/:id/approve', [auth, admin], async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
    if (ticket.status === 'confirmed') return res.status(400).json({ message: 'Ticket already approved' });
    ticket.status = 'confirmed';
    await ticket.save();
    res.json(ticket);
  } catch (error) {
    res.status(500).json({ message: 'Error approving ticket', error: error.message });
  }
});

module.exports = router; 