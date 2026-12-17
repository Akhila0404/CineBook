const mongoose = require('mongoose');
const config = require('../config/database');
const Movie = require('../models/movie');
const Seance = require('../models/seance')
const Room = require('../models/room');
const express = require('express');
const router = express.Router();
const Seat = require('../models/seat')

router.post('/remove', (req, res) => {
    Seance.findByIdAndDelete(req.body.seanceId, (err, deleted) => {
        if (err || !deleted) {
            return res.json({
                success: false,
                msg: "err " + (err || "Seance not found")
            });
        }
        const seatIds = (deleted.seats || []).map(s => s._id || s);
        if (seatIds.length > 0) {
            Seat.deleteMany({ _id: { $in: seatIds } }, () => {
                res.json({
                    success: true,
                    deleted: deleted
                });
            });
        } else {
            res.json({
                success: true,
                deleted: deleted
            });
        }
    });
});

router.post('/add', (req, res) => {
    if (!req.body.dates || !Array.isArray(req.body.dates) || req.body.dates.length === 0 ||
        !req.body.room || !req.body.room.id || !req.body.movie || !req.body.movie.id) {
        return res.json({
            success: false,
            message: "Room, movie, and at least one date are required"
        });
    }

    let newSeats = [];
    for (let d = 0; d < req.body.dates.length; d++) {
        for (let i = 1; i <= req.body.room.rows; i++) {
            for (let j = 1; j <= req.body.room.columns; j++) {
                newSeats.push(new Seat({ date: req.body.dates[d], row: i, column: j }));
            }
        }
    }
    const newSeance = new Seance({
        dates: req.body.dates,
        movie: req.body.movie.id,
        room: req.body.room.id,
        seats: newSeats
    });
    Seance.addSeance(newSeance, (err, seance) => {
        if (err) {
            res.json({
                success: false,
                message: "An error occured while adding new seance: " + err,
            });
        } else {
            Seat.addMany(newSeats, (e, seats) => {
                if (e) {
                    res.json({
                        success: false,
                        message: "An error occured while adding seats: " + e,
                    });
                } else {
                    res.json({
                        success: true,
                        message: "Added new seance",
                        seance: seance,
                        seats: seats
                    });
                }
            })
        }
    });

});

router.delete('/remove', (req, res) => {
    const seanceIds = req.body.seances;
    if (!Array.isArray(seanceIds) || seanceIds.length === 0) {
        return res.json({
            success: true,
            message: "No seances to remove"
        });
    }
    Seance.find({ _id: { $in: seanceIds } }, (findErr, seancesToDelete) => {
        if (findErr) {
            return res.json({
                message: "error: " + findErr,
                success: false,
            });
        }
        const seatIds = [];
        for (const s of (seancesToDelete || [])) {
            for (const seat of (s.seats || [])) {
                seatIds.push(seat._id || seat);
            }
        }
        Seance.removeSeances(seanceIds, (err) => {
            if (err) {
                return res.json({
                    message: "error: " + err,
                    success: false,
                });
            }
            if (seatIds.length > 0) {
                Seat.deleteMany({ _id: { $in: seatIds } }, () => {
                    res.json({
                        success: true,
                        message: "All seances removed"
                    });
                });
            } else {
                res.json({
                    success: true,
                    message: "All seances removed"
                });
            }
        });
    });
});

router.put('/update', (req, res) => {
    let query = { 'seances._id': req.body.seanceId }
    Seance.findOneAndUpdate(query, { $set: { "seances.&.seats._id": req.body.seatId } }, (err, doc, ress) => {
        if (err) {
            res.json({
                message: "error: " + err,
                success: false,
            })
        } else {
            res.json({
                success: true,
                message: doc, ress
            });
        }
    })
});

router.get('/all', (req, res) => {
    Seance.find({}, (err, seances) => {
        if (err) {
            res.json({
                success: false,
                message: "An error occured while adding new seance",
            })
        } else {
            res.json({
                success: true,
                message: "Seances fetched",
                seances: seances
            })
        }
    })
})

module.exports = router;