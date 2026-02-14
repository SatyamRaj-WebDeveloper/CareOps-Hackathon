import nodemailer from "nodemailer";

export const sendStatusEmail = async (customerEmail, customerName, status) => {
  console.log(`--- Email Triggered for ${customerName} (Status: ${status}) ---`);

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  // PRE-SEND CHECK: Ensures Gmail is ready to talk to your app
  try {
    await transporter.verify();
    console.log("✅ SMTP Connection Verified");
  } catch (err) {
    console.error("❌ SMTP Connection Failed:", err);
    return; // Exit early if auth is wrong
  }

  let subject = "";
  let messageContent = "";
  let color = "#4f46e5"; 

  switch (status) {
    case "Received":
      subject = "We've Received Your Request! 📩";
      messageContent = `Thank you for reaching out to us. We have successfully received your booking/inquiry and our team is currently reviewing it.`;
      break;
    case "Confirmed":
      subject = "Appointment Confirmed! ✅";
      messageContent = `Great news! Your appointment has been <strong>Confirmed</strong>. We look forward to your visit.`;
      color = "#10b981"; 
      break;
    case "Cancelled":
      subject = "Update on your Booking Request ℹ️";
      messageContent = `We are writing to inform you that your booking request has been <strong>Cancelled</strong>.`;
      color = "#ef4444"; 
      break;
    default:
      subject = "CareOps Notification";
      messageContent = "There has been an update to your booking status.";
  }

  const mailOptions = {
    from: `"CareOps Support" <${process.env.EMAIL_USER}>`,
    to: customerEmail,
    subject: subject,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 16px;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h1 style="color: ${color}; margin: 0;">CareOps</h1>
          <p style="color: #64748b; font-size: 14px;">Operational Excellence 2026</p>
        </div>
        <h2 style="color: #1e293b;">Hello ${customerName},</h2>
        <p style="color: #475569; line-height: 1.6;">${messageContent}</p>
        <hr style="border: none; border-top: 1px solid #f1f5f9; margin: 30px 0;">
        <p style="font-size: 11px; color: #94a3b8; text-align: center;">Lucknow • India • Professional Business Solutions</p>
      </div>
    `,
  };

  // FINAL SEND: Use try/catch to log success or failure
  try {
    const result = await transporter.sendMail(mailOptions);
    console.log("📧 Email sent successfully:", result.response);
    return result;
  } catch (error) {
    console.error("📧 Email send error:", error);
    throw error;
  }
};