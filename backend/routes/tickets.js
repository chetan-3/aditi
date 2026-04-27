const express = require('express');
const router = express.Router();
const Ticket = require('../models/Ticket');
const Event = require('../models/Event');
const auth = require('../middleware/auth');

// Get user's tickets
router.get('/my-tickets', auth, async (req, res) => {
    try {
        const tickets = await Ticket.find({ user: req.user._id })
            .populate('event')
            .sort({ createdAt: -1 });
        res.json(tickets);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching tickets', error: error.message });
    }
});

// Purchase ticket
router.post('/purchase', auth, async (req, res) => {
    console.log('--- /api/tickets/purchase HIT ---');
    try {
        const { eventId, quantity } = req.body;
        console.log('eventId:', eventId, 'quantity:', quantity, 'user:', req.user);

        // Restrict max tickets per purchase
        if (quantity > 10) {
            return res.status(400).json({ message: 'You can only book up to 10 tickets at a time.' });
        }

        // Find event
        const event = await Event.findById(eventId);
        if (!event) {
            console.log('Event not found');
            return res.status(404).json({ message: 'Event not found' });
        }

        // Check ticket availability
        if (event.availableTickets < quantity) {
            console.log('Not enough tickets');
            return res.status(400).json({ message: 'Not enough tickets available' });
        }

        // Calculate total price
        const totalPrice = event.price * quantity;

        // Create ticket
        const ticket = new Ticket({
            event: eventId,
            user: req.user._id,
            quantity,
            totalPrice,
            ticketNumber: `TICKET-${Date.now()}-${Math.floor(Math.random()*10000)}`
        });

        // Update available tickets
        event.availableTickets -= quantity;
        await event.save();
        await ticket.save();

        res.status(201).json(ticket);
    } catch (error) {
        console.error('Error purchasing ticket:', error);
        res.status(500).json({ message: 'Error purchasing ticket', error: error.message });
    }
});

// Cancel ticket
router.put('/:id/cancel', auth, async (req, res) => {
    try {
        const ticket = await Ticket.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found' });
        }

        if (ticket.status === 'cancelled') {
            return res.status(400).json({ message: 'Ticket already cancelled' });
        }

        // Update event available tickets
        const event = await Event.findById(ticket.event);
        event.availableTickets += ticket.quantity;
        await event.save();

        // Update ticket status
        ticket.status = 'cancelled';
        await ticket.save();

        res.json(ticket);
    } catch (error) {
        res.status(500).json({ message: 'Error cancelling ticket', error: error.message });
    }
});

module.exports = router; 