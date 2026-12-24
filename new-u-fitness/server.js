const express = require('express');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(express.json({ limit: '20kb' }));
app.use(express.static(path.join(__dirname, 'public')));

const required = ['RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET'];
const missing = required.filter((key) => !process.env[key]);
let razorpay;
if (missing.length === 0) {
  razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
}
const AMOUNT_PAISE = 1000000; // ₹10,000

app.post('/api/create-order', async (req, res) => {
  try {
    if (!razorpay) return res.status(503).json({ error: 'Razorpay is not configured. Add your API keys to the server environment.' });
    const { name, email, phone } = req.body || {};
    if (typeof name !== 'string' || name.trim().length < 2 || name.length > 100) return res.status(400).json({ error: 'Enter a valid full name.' });
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 150) return res.status(400).json({ error: 'Enter a valid email address.' });
    if (typeof phone !== 'string' || !/^[0-9+() -]{8,18}$/.test(phone)) return res.status(400).json({ error: 'Enter a valid mobile number.' });
    const order = await razorpay.orders.create({ amount: AMOUNT_PAISE, currency: 'INR', receipt: `nufit_${Date.now()}`, notes: { customer_name: name.trim(), customer_email: email.trim(), customer_phone: phone.trim(), membership: 'Annual - 12 months' } });
    res.json({ keyId: process.env.RAZORPAY_KEY_ID, orderId: order.id, amount: order.amount, currency: order.currency });
  } catch (error) {
    console.error('Order creation failed:', error.message);
    res.status(500).json({ error: 'Unable to create payment order. Please try again.' });
  }
});

app.post('/api/verify-payment', (req, res) => {
  try {
    if (!process.env.RAZORPAY_KEY_SECRET) return res.status(503).json({ error: 'Payment verification is not configured.' });
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
    if (![razorpay_order_id, razorpay_payment_id, razorpay_signature].every((v) => typeof v === 'string' && v.length > 0)) return res.status(400).json({ error: 'Payment details are incomplete.' });
    const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest('hex');
    const a = Buffer.from(expected, 'hex');
    const b = Buffer.from(razorpay_signature, 'hex');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(400).json({ error: 'Payment signature could not be verified. Contact the gym before retrying.' });
    res.json({ verified: true, paymentId: razorpay_payment_id, message: 'Payment signature verified.' });
  } catch (error) {
    console.error('Payment verification failed:', error.message);
    res.status(500).json({ error: 'Could not verify payment. Please contact the gym.' });
  }
});

const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`NEW U FITNESS website running at http://localhost:${port}`));
