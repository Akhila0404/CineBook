module.exports = {
    database: process.env.MONGODB_URI || "mongodb://localhost:27017/TCinema",
    secret: process.env.JWT_SECRET || "pojaponskujakotako"
};