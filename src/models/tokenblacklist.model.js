const mongoose = require("mongoose")

const tokenblacklistSchema = new mongoose.Schema({
    token: {
        type: String,
        unique: [true, "Token must be unique"],
        required: [true, "Token must be required to blacklist"]
    }
}, {
    timestamps: true
})


tokenblacklistSchema.index({ createdAt: 1 }, {
    expireAfterSeconds: 60 * 60 * 24 * 3 // 3 days 
})

const tokenBlacklistModel = mongoose.model("blacklisttoken",tokenblacklistSchema)

module.exports = tokenBlacklistModel