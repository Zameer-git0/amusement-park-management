import nodemailer from "nodemailer";

export async function sendOTPEmail(email: string, otp: string) {
  // Create a test ETHEREAL account for development
  const testAccount = await nodemailer.createTestAccount();

  const transporter = nodemailer.createTransport({
    host: testAccount.smtp.host,
    port: testAccount.smtp.port,
    secure: testAccount.smtp.secure,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  });

  const info = await transporter.sendMail({
    from: '"Amusement Park" <no-reply@amusementpark.com>',
    to: email,
    subject: "Your OTP Code",
    text: `Your OTP is: ${otp}`,
    html: `<h2>Your OTP is: ${otp}</h2>`,
  });

  console.log("OTP SENT:", otp);
  console.log("Preview Email URL:", nodemailer.getTestMessageUrl(info));

  return true;
}
