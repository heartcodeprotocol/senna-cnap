// sennaMail.ts
import nodemailer from 'nodemailer';
import { SENNA_WATERMARK, runSennaEngine } from './sennaJusticeLock';

export async function sendSennaEmail({
  from,
  to,
  subject,
  text,
  requestor
}: {
  from: string,
  to: string,
  subject: string,
  text: string,
  requestor: string
}) {
  console.log(SENNA_WATERMARK);
  const lockResult = runSennaEngine(requestor);
  console.log(lockResult);
  if (!lockResult.includes("Welcome")) {
    throw new Error("Justice Lock: Unauthorized to send email.");
  }

  // This should be a user approval prompt in real UI:
  const consent = true;
  if (!consent) throw new Error("Email send canceled by user.");

  let transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: from,
      pass: process.env.EMAIL_APP_PASSWORD || '', // Use environment variable!
    }
  });

  let info = await transporter.sendMail({
    from,
    to,
    subject,
    text,
  });

  console.log(`[Heartcode] Email sent by Senna for ${requestor}: ${subject}`);
  return info;
}
