require('dotenv').config();
const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cors = require('cors');
const passport = require('passport');
const config = require('./config/database');

const usersRoute = require('./routes/users');
const seanceRoute = require('./routes/seances');
const seatsRoute = require('./routes/seats');
const movieRoute = require('./routes/movies');
const roomsRoute = require('./routes/rooms');
const reservationRoute = require('./routes/reservations');

const app = express();
const originsWhitelist = (process.env.CORS_ORIGIN || 'http://localhost:4200')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);

const corsOptions = {
    origin: function (origin, callback) {
        if (!origin || originsWhitelist.indexOf(origin) !== -1) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
};

app.use(cors(corsOptions));
app.use(bodyParser.json({ limit: "50mb" }));
app.use(bodyParser.urlencoded({ limit: "50mb", extended: true, parameterLimit: 50000 }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(passport.initialize());
require('./config/passport')(passport);

app.get('/', (req, res) => {
    res.json({ status: 'ok', message: 'CineBook API is running' });
});

app.use('/seance', seanceRoute);
app.use('/users', usersRoute);
app.use('/movie', movieRoute);
app.use('/seats', seatsRoute);
app.use('/room', roomsRoute);
app.use('/reservation', reservationRoute);

const port = process.env.PORT || 8080;

function connectDatabase(uri = config.database) {
    return mongoose.connect(uri, {
        useNewUrlParser: true
    });
}

if (require.main === module) {
    connectDatabase()
        .then(() => {
            console.log("Connected succesfully to the database");
        })
        .catch((err) => {
            console.log("An error occured with database: " + err);
        });

    app.listen(port, () => {
        console.log("server listening on port " + port);
    });
}

module.exports = { app, connectDatabase };