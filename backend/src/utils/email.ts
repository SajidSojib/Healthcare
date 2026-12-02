import nodemailer from "nodemailer";
import { envConfig } from "../config";
import path from "path";
import ejs from "ejs";
import AppError from "./appError";
import status from "http-status";

const transporter = nodemailer.createTransport({
    host: envConfig.EMAIL_SENDER.SMTP_HOST,
    port: envConfig.EMAIL_SENDER.SMTP_PORT,
    secure: true, // true for 465, false for other ports
    auth: {
        user: envConfig.EMAIL_SENDER.SMTP_USER,
        pass: envConfig.EMAIL_SENDER.SMTP_PASS,
    },
})

interface SendEmailOptions {
    to: string;
    subject: string;
    templateName: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    templateData: Record<string, any>;
    attachments?: { filename: string; content: Buffer | string, contentType?: string }[];
}

export const sendEmail = async ({ to, subject, templateName, templateData, attachments }: SendEmailOptions) => {
    try {
        const templatePath = path.resolve(
          process.cwd(),
          `src/templates/${templateName}.ejs`,
        );
        const html = await ejs.renderFile(templatePath, templateData);

        const info = await transporter.sendMail({
            from: envConfig.EMAIL_SENDER.SMTP_FROM,
            to,
            subject,
            html,
            attachments: attachments?.map((attachment) => ({
                filename: attachment.filename,
                content: attachment.content,
                contentType: attachment.contentType,
            })),
        });

        console.log(`Email sent to ${to}: `, info.messageId);

    } catch (error) {
        console.log("Email sending error ", error instanceof Error ? error.message : error);
        throw new AppError(status.INTERNAL_SERVER_ERROR, "Failed to send email");
    }
    
}