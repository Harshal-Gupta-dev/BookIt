const mongoose = require("mongoose")

const otpSchema = new mongoose.Schema({
    phoneno: {
        type: Number,
        required: [true, "Phone no is required to make an account"],
        unique: true,
        sparse: true,
    },
    name:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true
    },
    otp: {
        type: String,
        unique: [true, "Otp should be unique"],
        require:[true,"otp must be required"]
    }
}, {
    timestamps: true
})

otpSchema.index({ createdAt: 1 }, {
    expireAfterSeconds: 60 * 5 //5min
})

const otpModel = mongoose.model("otp", otpSchema)
module.exports = otpModel
