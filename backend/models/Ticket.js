const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
    event: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Event',
        required: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    },
    totalPrice: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'cancelled'],
        default: 'pending'
    },
    ticketNumber: {
        type: String,
        required: true,
        unique: true
    }
}, {
    timestamps: true
});

// Generate unique ticket number before saving
ticketSchema.pre('save', async function(next) {
    if (this.isNew) {
        const count = await mongoose.model('Ticket').countDocuments();
        this.ticketNumber = `TICKET-${Date.now()}-${count + 1}`;
    }
    next();
});

const Ticket = mongoose.model('Ticket', ticketSchema);
module.exports = Ticket; 