import nodemailer from 'nodemailer';

const host = process.env.SMTP_HOST;
const port = Number(process.env.SMTP_PORT || 587);
const user = process.env.SMTP_USER;
const pass = process.env.SMTP_PASS;

let transporter: nodemailer.Transporter | null = null;
if (host && user && pass) {
  transporter = nodemailer.createTransport({ host, port, auth: { user, pass }, secure: port === 465 });
}

export async function sendBookingEmail(to: string, subject: string, html: string) {
  if (!transporter) {
    console.warn('SMTP not configured; skipping email');
    return;
  }
  await transporter.sendMail({ from: process.env.SMTP_FROM || (user as string), to, subject, html });
}

export async function sendBookingStatusEmail(
  to: string,
  status: 'confirmed' | 'cancelled' | 'completed',
  booking: {
    id: string;
    scheduledAt: Date | string;
    serviceName?: string;
    amountCents?: number;
  },
) {
  const formattedDate = new Date(booking.scheduledAt).toLocaleString('ja-JP', {
    dateStyle: 'full',
    timeStyle: 'short',
  });

  const amountText = typeof booking.amountCents === 'number'
    ? `¥${Math.round(booking.amountCents / 100).toLocaleString()}`
    : 'お問い合わせ';

  const subject = status === 'confirmed'
    ? 'ご予約の確認メール'
    : status === 'cancelled'
      ? 'ご予約のキャンセル通知'
      : 'ご利用ありがとうございました';

  const body = status === 'confirmed'
    ? `
      <p>ご予約が確認されました。</p>
      <ul>
        <li>予約ID: ${booking.id}</li>
        <li>サービス: ${booking.serviceName || 'ご予約サービス'}</li>
        <li>日時: ${formattedDate}</li>
        <li>金額: ${amountText}</li>
      </ul>
      <p>当日ご来店の際は、予約IDをご用意ください。</p>
    `
    : status === 'cancelled'
      ? `
        <p>ご予約をキャンセルいたしました。</p>
        <ul>
          <li>予約ID: ${booking.id}</li>
          <li>サービス: ${booking.serviceName || 'ご予約サービス'}</li>
          <li>日時: ${formattedDate}</li>
        </ul>
        <p>再度ご予約をご希望の際は、もう一度ご利用ください。</p>
      `
      : `
        <p>ご利用ありがとうございました。</p>
        <ul>
          <li>予約ID: ${booking.id}</li>
          <li>サービス: ${booking.serviceName || 'ご予約サービス'}</li>
          <li>日時: ${formattedDate}</li>
          <li>金額: ${amountText}</li>
        </ul>
        <p>またのご利用を心よりお待ちしております。</p>
      `;

  await sendBookingEmail(to, subject, body);
}
