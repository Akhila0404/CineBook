module.exports = {
    database: process.env.MONGODB_URI || "mongodb://localhost:27017/CineBook",
    secret: process.env.JWT_SECRET || "pojaponskujakotako"
};