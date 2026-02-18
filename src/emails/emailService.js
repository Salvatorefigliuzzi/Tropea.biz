import nodemailer from 'nodemailer';
import hbs from 'nodemailer-express-handlebars';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT, 10),
  secure: true, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  },
  tls: {
    minVersion: process.env.EMAIL_TLS_MIN_VERSION || "TLSv1",
    ciphers: process.env.EMAIL_TLS_CIPHERS || "HIGH:MEDIUM:!aNULL:!eNULL:@STRENGTH:!DH:!kEDH",
    rejectUnauthorized: process.env.EMAIL_TLS_REJECT_UNAUTHORIZED === "false" ? false : true,
  }
});

// Configure handlebars options
const handlebarOptions = {
  viewEngine: {
    extName: ".hbs",
    partialsDir: path.resolve('./src/emails/templates/'),
    defaultLayout: false,
  },
  viewPath: path.resolve('./src/emails/templates/'),
  extName: ".hbs",
};

transporter.use('compile', hbs(handlebarOptions));

export const sendEmail = async (to, subject, templateName, context) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to,
    subject,
    template: templateName, // name of the file without extension
    context // data to be replaced in the template
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error("Error sending email:", error);
    throw error;
  }
};
