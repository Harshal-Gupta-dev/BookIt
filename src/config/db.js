const mongoose = require("mongoose");

async function connectToDb() {
    const MONGO_URI = process.env.MONGO_URI;

    if (!MONGO_URI) {
        console.error("Error: MONGO_URI is not defined in environment variables.");
        process.exit(1);
    }

    try {
        await mongoose.connect(MONGO_URI);
        console.log("Database connected successfully");
    } catch (error) {
        console.error("Database connection failed:", error.message);
        process.exit(1);
    }
}

module.exports = connectToDb;