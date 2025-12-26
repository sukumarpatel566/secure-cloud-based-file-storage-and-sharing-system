const nodemailer = require("nodemailer")

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
})

module.exports = async (email, otp) => {
  await transporter.sendMail({
    from: "Secure Cloud",
    to: email,
    subject: "Secure Cloud OTP Verification",
    text: `Your OTP is ${otp}. Valid for 5 minutes.`
  })
}
