import nodemailer from "nodemailer";

/**
 * Professional Mail Service using Nodemailer
 */
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.Email,
        pass: process.env.Email_password
    }
});

/**
 * Sends an email with HTML content
 * @param {string} to - Recipient email
 * @param {string} subject - Email subject
 * @param {string} html - HTML body content
 */
export const sendEmail = async (to, subject, html) => {
    try {
        const mailOptions = {
            from: `"Forever Fashion" <${process.env.Email}>`,
            to: to,
            subject: subject,
            html: html
        };

        const info = await transporter.sendMail(mailOptions);
        console.log(`Email Sent: ${info.messageId}`);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error("Mail Service Error:", error);
        return { success: false, error: error.message };
    }
};
