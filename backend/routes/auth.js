const express = require("express")
const bcrypt = require("bcryptjs")
const User = require("../models/User")
const sendOtp = require("../utils/sendOtp")
const { OAuth2Client } = require("google-auth-library")

const router = express.Router()
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID)

/* ======================
   REGISTER
====================== */
router.post("/register", async (req, res) => {
  const { email, password } = req.body

  const exists = await User.findOne({ email })
  if (exists) {
    return res.json({ message: "User already exists" })
  }

  const hashed = await bcrypt.hash(password, 10)
  await User.create({ email, password: hashed })

  res.json({ message: "Registered" })
})

/* ======================
   LOGIN → SEND OTP
====================== */
router.post("/login", async (req, res) => {
  const { email, password } = req.body

  const user = await User.findOne({ email })
  if (!user) return res.json({ message: "User not found" })

  if (user.googleUser) {
    return res.json({ message: "Use Google Sign-In" })
  }

  const valid = await bcrypt.compare(password, user.password)
  if (!valid) return res.json({ message: "Invalid credentials" })

  const otp = Math.floor(100000 + Math.random() * 900000).toString()
  user.otp = otp
  user.otpExpiry = Date.now() + 5 * 60 * 1000
  await user.save()

  await sendOtp(email, otp)
  res.json({ message: "OTP sent" })
})

/* ======================
   VERIFY OTP
====================== */
router.post("/verify-otp", async (req, res) => {
  const { email, otp } = req.body

  const user = await User.findOne({ email })
  if (!user) return res.json({ message: "User not found" })

  if (user.otp !== otp || user.otpExpiry < Date.now()) {
    return res.json({ message: "Invalid or expired OTP" })
  }

  user.otp = null
  user.otpExpiry = null
  await user.save()

  res.json({ message: "Login successful" })
})

/* ======================
   GOOGLE AUTH
====================== */
router.post("/google", async (req, res) => {
  const { token } = req.body

  const ticket = await client.verifyIdToken({
    idToken: token,
    audience: process.env.GOOGLE_CLIENT_ID
  })

  const { email } = ticket.getPayload()

  let user = await User.findOne({ email })
  if (!user) {
    user = await User.create({ email, googleUser: true })
  }

  res.json({ message: "Google login successful" })
})

module.exports = router
