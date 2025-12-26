const mongoose = require("mongoose")

const UserSchema = new mongoose.Schema({
  email: { type: String, unique: true },
  password: String,
  googleUser: { type: Boolean, default: false },
  otp: String,
  otpExpiry: Number
})

module.exports = mongoose.model("User", UserSchema)

