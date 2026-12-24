# NEW U FITNESS membership website

A responsive black-and-red gym membership website with a ₹10,000 annual plan, manual UPI QR payment, and email notifications for payment verification requests.

## Run locally

1. Install Node.js 18 or later.
2. Open a terminal in this folder and run `npm install`.
3. Copy `.env.example` to `.env`.
4. Configure the SMTP settings in `.env` (see below).
5. Run `npm start`.
6. Open http://localhost:3000.

## Email notifications

The website sends booking details and the customer's UPI transaction/reference ID to **jhasaksham97@gmail.com** using SMTP.

For Gmail SMTP:
- Set `SMTP_HOST=smtp.gmail.com`.
- Set `SMTP_PORT=465`.
- Set `SMTP_USER` to the sending Gmail account.
- Set `SMTP_PASS` to a Google App Password (not the normal Gmail password).
- Optionally set `SMTP_FROM` to the sender display name/address.

Keep `.env` and all SMTP credentials private. Never commit secrets to GitHub. In production, configure these values as environment variables in the hosting provider.

## Payment flow

- Annual membership: ₹10,000.
- UPI ID: `7549224775@ybl`.
- The site generates a UPI QR code for the exact membership amount.
- Customers submit their name, phone, email, and UPI transaction/reference ID.
- The server emails the booking to the configured notification address.
- Membership is **not** automatically activated. The gym must manually verify the payment in its bank/UPI account first.

## Production checklist

- Deploy the Node.js server on a host that supports Express and HTTPS. GitHub Pages alone cannot run the API routes.
- Set SMTP environment variables in the hosting dashboard.
- Test the QR code with a UPI app and verify the payee name/account before accepting customer payments.
- Add persistent booking storage and an admin verification/approval workflow before relying on this for production. The current version emails booking submissions but does not store them in a database.
- Publish clear cancellation/refund terms and gym contact details.
