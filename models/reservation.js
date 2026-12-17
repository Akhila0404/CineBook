const mongoose = require('mongoose');
const config = require('../config/database');

const ReservationSchema = mongoose.Schema({
    firstName: {
        type: String,
        required: true
    },
    lastName: {
        type: String,
        required: true
    },
    phoneNumber: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        trim: true
    },
    seats: [{
        type: mongoose.Schema.Types.ObjectId, ref: 'Seat',
        required: true,
    }],
    seance: {
        type: mongoose.Schema.Types.ObjectId, ref: 'Seance',
        required: true,
    },
});

const Reservation = module.exports = mongoose.model("Reservation", ReservationSchema);

module.exports.addReservation = function (newReservation, callback) {
    newReservation.save(callback)
};

module.exports.allReservations = function (callback) {
    Reservation.find({}, callback);
}

module.exports.findReservation = function (phoneNum, callback) {
    const normalized = String(phoneNum || '').trim();
    Reservation.
        find({ phoneNumber: normalized }).
        populate({ path: 'seance', select: 'movie dates room', populate: { path: 'movie' } }).
        populate('seats').
        exec(callback);
}