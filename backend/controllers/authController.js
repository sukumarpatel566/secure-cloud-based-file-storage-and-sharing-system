const User = require("../models/User")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")

exports.register = async (req, res) => {
    const { email, password } = req.body
    const exists = await User.findOne({ email })
    if (exists) return res.status(400).json({ message: "User exists" })

    const hashed = await bcrypt.hash(password, 10)
    await User.create({ email, password: hashed })
    res.json({ message: "Registered" })
}

exports.login = async (req, res) => {
    const { email, password } = req.body
    const user = await User.findOne({ email })
    if (!user) return res.status(400).json({ message: "Invalid" })

    const ok = await bcrypt.compare(password, user.password)
    if (!ok) return res.status(400).json({ message: "Invalid" })

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1h" })
    res.json({ token })
}