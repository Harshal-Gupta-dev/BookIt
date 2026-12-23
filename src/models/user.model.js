const mongoose = require("mongoose")

const userSchema = new mongoose.Schema({
    phoneno: {
        type: Number,
        required: [true, "Phone no is required to make an account"],
        unique: true,
        sparse: true
    },
    name: {
        type: String,
        required: [true, "Name is required"]
    },
    email: {
        type: String,
        required: [true, "Email id is required"],
        match: [/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, "Please enter a valid email id"],
        unique: true
    }
}, {
    timestamps: true
})

const userModel = mongoose.model("users", userSchema)
module.exports = userModel