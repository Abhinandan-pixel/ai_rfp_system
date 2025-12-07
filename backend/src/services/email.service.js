import nodemailer from 'nodemailer';

export const sendEmail = async ({to, subject, body}) => {
    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT),
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        }
    });

    return transporter.sendMail({
        from: `"Procurement System" <${process.env.SMTP_USER}>`,
        to,
        subject,
        text: body
    })
}