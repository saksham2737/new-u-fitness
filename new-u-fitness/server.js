const express = require('express');
const QRCode = require('qrcode');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(express.json({ limit: '20kb' }));
app.use(express.static(path.join(__dirname, 'public')));

const AMOUNT_RUPEES = 10000;
const UPI_ID = '7549224775@ybl';

app.get('/health', (_req, res) => res.status(200).send('OK'));

app.get('/api/payment-qr', async (_req, res) => {
  try {
    const upiLink = new URL('upi://pay');
    upiLink.searchParams.set('pa', UPI_ID);
    upiLink.searchParams.set('pn', 'NEW U FITNESS');
    upiLink.searchParams.set('am', String(AMOUNT_RUPEES));
    upiLink.searchParams.set('cu', 'INR');
    upiLink.searchParams.set('tn', 'NEW U FITNESS Annual Membership');
    const qr = await QRCode.toBuffer(upiLink.toString(), { type: 'png', width: 420, margin: 2 });
    res.type('png').set('Cache-Control', 'public, max-age=3600').send(qr);
  } catch (error) {
    console.error('QR generation failed:', error.message);
    res.status(500).json({ error: 'Unable to generate the payment QR code.' });
  }
});

app.post('/api/submit-booking', async (req, res) => {
  try {
    const { name, email, phone, transactionId } = req.body || {};
    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100) return res.status(400).json({ error: 'Enter a valid full name.' });
    if (typeof email !== 'string' || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email) || email.length > 150) return res.status(400).json({ error: 'Enter a valid email address.' });
    if (typeof phone !== 'string' || !/^[0-9+() -]{8,18}$/.test(phone)) return res.status(400).json({ error: 'Enter a valid mobile number.' });
    if (typeof transactionId !== 'string' || transactionId.trim().length < 6 || transactionId.trim().length > 100) return res.status(400).json({ error: 'Enter a valid UPI transaction/reference ID.' });

    const apiKey = process.env.RESEND_API_KEY;
    const ownerEmail = process.env.OWNER_EMAIL;
    const fromEmail = process.env.EMAIL_FROM;
    if (!apiKey || !ownerEmail || !fromEmail) {
      console.error('Resend email configuration is incomplete. Check RESEND_API_KEY, OWNER_EMAIL, and EMAIL_FROM.');
      return res.status(503).json({ error: 'Booking email is not configured yet. Please contact the gym before submitting payment details.' });
    }

    const clean = {
      name: name.trim(), email: email.trim(), phone: phone.trim(),
      transactionId: transactionId.trim()
    };
    const submittedAt = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
    const text = [
      'NEW U FITNESS — New annual membership booking',
      '',
      'Status: PENDING MANUAL PAYMENT VERIFICATION',
      'Membership: Annual (12 months)',
      'Amount: INR 10,000',
      'Customer name: ' + clean.name,
      'Customer email: ' + clean.email,
      'Customer phone: ' + clean.phone,
      'UPI transaction/reference ID: ' + clean.transactionId,
      'Submitted at: ' + submittedAt,
      '',
      'Verify the payment in the UPI/bank account before confirming membership.'
    ].join('\\n');

    const resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [ownerEmail],
        reply_to: clean.email,
        subject: 'NEW U FITNESS — Membership payment verification required',
        text
      })
    });

    const resendResult = await resendResponse.json().catch(() => ({}));
    if (!resendResponse.ok) {
      console.error('Resend API rejected booking notification:', resendResponse.status, JSON.stringify(resendResult));
      return res.status(502).json({ error: 'We could not send the booking notification. Please contact the gym with your UPI receipt.' });
    }

    console.log('Booking notification accepted by Resend. Email ID:', resendResult.id || 'not returned');
    res.json({ submitted: true, status: 'pending_manual_verification' });
  } catch (error) {
    console.error('Booking notification failed:', error.message);
    res.status(500).json({ error: 'We could not email your booking. Do not submit again if money was deducted; contact the gym with your UPI receipt.' });
  }
});

const port = Number(process.env.PORT || 3000);
app.listen(port, '0.0.0.0', () => console.log(`NEW U FITNESS website running on port ${port}`));
