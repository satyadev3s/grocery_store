const nodemailer = require("nodemailer");
const dotenv = require("dotenv");

dotenv.config();

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

exports.sendotpemail = async (email, otp) => {
  try {
    const info = await transporter.sendMail({
      from: '"OTP Verification from " <' + process.env.SMTP_USER + '>',
      to: email,
      subject: "Your OTP Code",
      html: "<b>idgi go ra ne  OTP code : " + otp + " bega enter ra sahu the CR </b> <h>Valid for 5 minutes</h>",
    });
    console.log("Message sent: %s", info.messageId);
    console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
  } catch (err) {
    console.error("Error while sending mail:", err);
    throw err;
  }
};

exports.sendcontactemail = async ({ name, email, message }) => {
  const info = await transporter.sendMail({
    from: '"Grocery Basket Contact" <' + process.env.SMTP_USER + '>',
    to: process.env.SMTP_USER,
    replyTo: email,
    subject: "Website contact from " + name,
    text: "Name: " + name + "\nEmail: " + email + "\n\n" + message,
  });
  return info;
};
