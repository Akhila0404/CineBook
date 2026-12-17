const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { app, connectDatabase } = require('../index');

let mongod;
let server;
let baseUrl;

async function request(method, path, body, headers = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers
    },
    body: body !== undefined ? JSON.stringify(body) : undefined
  });
  const text = await res.text();
  try {
    return { status: res.status, data: JSON.parse(text) };
  } catch {
    return { status: res.status, data: text };
  }
}

describe('CineBook Backend API Integration Tests', () => {
  before(async () => {
    mongod = await MongoMemoryServer.create({
      binary: { version: '5.0.19' }
    });
    await connectDatabase(mongod.getUri('CineBook'));
    await new Promise((resolve) => {
      server = http.createServer(app).listen(0, '127.0.0.1', () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await mongoose.disconnect();
    if (mongod) {
      await mongod.stop();
    }
  });

  it('GET / returns API health status', async () => {
    const res = await request('GET', '/');
    assert.equal(res.status, 200);
    assert.equal(res.data.status, 'ok');
  });

  it('supports user registration, JWT authentication, and protected profile route', async () => {
    const reg = await request('POST', '/users/register', {
      firstName: 'Jan',
      lastName: 'Kowalski',
      email: 'jan@example.com',
      phoneNumber: '732 239 505',
      password: 'Password123!'
    });
    assert.equal(reg.data.success, true);

    const dup = await request('POST', '/users/register', {
      firstName: 'Jan',
      lastName: 'Kowalski',
      email: 'jan@example.com',
      phoneNumber: '732 239 505',
      password: 'Password123!'
    });
    assert.equal(dup.data.success, false);

    const badLogin = await request('POST', '/users/authenticate', {
      email: 'jan@example.com',
      password: 'wrong'
    });
    assert.equal(badLogin.data.success, false);

    const login = await request('POST', '/users/authenticate', {
      email: 'jan@example.com',
      password: 'Password123!'
    });
    assert.equal(login.data.success, true);
    assert.ok(login.data.token.startsWith('bearer '));

    const profile = await request('GET', '/users/profile', undefined, {
      Authorization: login.data.token
    });
    assert.equal(profile.status, 200);
    assert.equal(profile.data.user.email, 'jan@example.com');
  });

  it('supports full movie, room, seance, seat reservation, and reservation lookup workflow', async () => {
    // 1. Add movie
    const movieRes = await request('POST', '/movie/add', {
      title: 'Inception',
      productionYear: '2010',
      director: 'Christopher Nolan'
    });
    assert.equal(movieRes.data.success, true);
    const movieId = movieRes.data.movieId;

    const moviesList = await request('GET', '/movie/all');
    assert.equal(moviesList.data.success, true);
    assert.equal(moviesList.data.movies.length, 1);

    // 2. Add room
    const roomRes = await request('POST', '/room/add', {
      number: 1,
      rows: 2,
      columns: 3
    });
    assert.equal(roomRes.data.success, true);
    const roomId = roomRes.data.roomId;

    const roomFetch = await request('POST', '/room/getRoom', { roomID: roomId });
    assert.equal(roomFetch.data.success, true);
    assert.equal(roomFetch.data.room.number, 1);

    const missingRoomFetch = await request('POST', '/room/getRoom', { roomID: '000000000000000000000000' });
    assert.equal(missingRoomFetch.data.success, false);

    // 3. Add seance (2 rows x 3 cols = 6 seats)
    const seanceDate = new Date('2026-12-20T18:00:00.000Z');
    const seanceRes = await request('POST', '/seance/add', {
      room: { id: roomId, rows: 2, columns: 3 },
      movie: { id: movieId },
      dates: [seanceDate]
    });
    assert.equal(seanceRes.data.success, true);
    assert.equal(seanceRes.data.seats.length, 6);
    const seanceId = seanceRes.data.seance._id;
    const seatIds = seanceRes.data.seats.map((s) => s._id);

    // 4. Fetch seats for seance
    const seatsRes = await request('POST', '/seats/getseats', { seats: seatIds });
    assert.equal(seatsRes.data.success, true);
    assert.equal(seatsRes.data.seats.length, 6);

    // 5. Reserve 2 seats
    const selectedSeats = seatIds.slice(0, 2);
    const reserveRes = await request('POST', '/seats/reserve', {
      seance: seanceId,
      seats: selectedSeats,
      personInfo: {
        firstName: 'Anna',
        lastName: 'Nowak',
        phoneNumber: '732 239 505',
        email: 'anna@example.com'
      }
    });
    assert.equal(reserveRes.data.success, true);

    // 6. Prevent double-booking the same seat
    const doubleBook = await request('POST', '/seats/reserve', {
      seance: seanceId,
      seats: [selectedSeats[0]],
      personInfo: {
        firstName: 'Bob',
        lastName: 'Smith',
        phoneNumber: '111 222 333',
        email: 'bob@example.com'
      }
    });
    assert.equal(doubleBook.data.success, false);

    // 7. Search reservation by phone number (with populated movie & seats)
    const searchRes = await request('POST', '/reservation/get', {
      phoneNumber: '732 239 505'
    });
    assert.equal(searchRes.data.success, true);
    assert.equal(searchRes.data.reservation.length, 1);
    assert.equal(searchRes.data.reservation[0].seance.movie.title, 'Inception');
    assert.equal(searchRes.data.reservation[0].seats.length, 2);

    // 8. Delete seance and verify orphan seats are cleaned up
    const delSeance = await request('DELETE', '/seance/remove', {
      seances: [seanceId]
    });
    assert.equal(delSeance.data.success, true);

    const remainingSeats = await request('GET', '/seats/all');
    assert.equal(remainingSeats.data.seats.length, 0);

    // 9. Delete room & movie
    const delRoom = await request('DELETE', '/room/remove', { number: 1 });
    assert.equal(delRoom.data.success, true);

    const delMissingRoom = await request('DELETE', '/room/remove', { number: 999 });
    assert.equal(delMissingRoom.data.success, false);

    const delMovie = await request('DELETE', '/movie/remove', { id: movieId });
    assert.equal(delMovie.data.success, true);
  });
});
