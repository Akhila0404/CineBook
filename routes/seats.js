const config = require('../config/database');
const express = require('express');
const router = express.Router();
const Seat = require('../models/seat');
const mongoose = require('mongoose');
const Reservation = require('../models/reservation');
router.post('/reserve', (req, res) => {
    const { seats, personInfo, seance } = req.body;
    if (!Array.isArray(seats) || seats.length === 0 || !seance || !personInfo ||
        !personInfo.firstName || !personInfo.lastName || !personInfo.phoneNumber || !personInfo.email) {
        return res.json({
            msg: "Missing required reservation details",
            success: false,
        });
    }

    Seat.find({ _id: { $in: seats } }, (findErr, foundSeats) => {
        if (findErr) {
            return res.json({
                msg: "Failed to verify seats " + findErr,
                success: false,
            });
        }
        if (!foundSeats || foundSeats.length !== seats.length) {
            return res.json({
                msg: "One or more selected seats do not exist",
                success: false,
            });
        }
        if (foundSeats.some(seat => seat.isReserved)) {
            return res.json({
                msg: "One or more selected seats are already reserved",
                success: false,
            });
        }

        Seat.reserveSeat({ seats }, (err, done) => {
            if (err) {
                return res.json({
                    msg: "Failed to reserve seats " + err,
                    success: false,
                });
            }
            let reservation = new Reservation({
                firstName: personInfo.firstName,
                lastName: personInfo.lastName,
                phoneNumber: personInfo.phoneNumber,
                email: personInfo.email,
                seats: seats,
                seance: seance
            });
            Reservation.addReservation(reservation, (err2, reserv) => {
                if (err2) {
                    return res.json({
                        msg: "Failed to reserve seats " + err2,
                        success: false,
                    });
                }
                res.json({
                    msg: "Reservation has done",
                    success: true,
                    reservation: reserv,
                    updatedSeats: done
                });
            });
        });
    });
});

router.post('/getseats', (req, res) => {

    Seat.find({ _id: { $in: req.body.seats } }, (err, seats) => {
        if (err) {
            res.json({
                success: false,
                message: "An error occured while fetching seats: " + err,
            })
        } else {
            res.json({
                success: true,
                message: "Seats fetched",
                seats: seats
            })
        }
    })
})

router.get('/all', (req, res) => {
    Seat.find({}, (err, seats) => {
        if (err) {
            res.json({
                success: false,
                message: "An error occured while fetching seats",
            })
        } else {
            res.json({
                success: true,
                message: "Seats fetched",
                seats: seats
            })
        }
    })
})

module.exports = router;

