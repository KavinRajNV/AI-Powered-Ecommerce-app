import nodemailer from "nodemailer";

/**
 * Sends an automated email alert to the admin email specified in .env
 */
export const sendEmail = async (subject, text) => {
    try {
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.Email, // Matches .env variable "Email"
                pass: process.env.Email_passoword // Matches .env variable "Email_passoword" (typo preserved as in .env)
            }
        });

        const mailOptions = {
            from: process.env.Email,
            to: process.env.Email, // Sending to self for alert purposes
            subject: subject,
            text: text
        };

        const info = await transporter.sendMail(mailOptions);
        console.log("Email sent: " + info.response);
        return true;
    } catch (error) {
        console.error("Email send error:", error);
        return false;
    }
};
