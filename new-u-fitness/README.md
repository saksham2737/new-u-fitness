# NEW U FITNESS membership website

A responsive black-and-red gym membership website with one annual plan priced at ₹10,000 and Razorpay Checkout integration.

## Run locally

1. Install Node.js (18+ recommended).
2. Open a terminal in this folder and run `npm install`.
3. Copy `.env.example` to `.env`.
4. Add your Razorpay **Test Mode** Key ID and Key Secret to `.env`.
5. Run `npm start`.
6. Open http://localhost:3000.

## Before accepting real payments

- Complete Razorpay account activation/KYC and configure the account for live payments.
- Replace test credentials with live credentials in your hosting provider's environment settings. Never put the Key Secret in browser code or commit `.env` to GitHub.
- Deploy the Node.js server over HTTPS. Static hosting alone (for example, a plain GitHub Pages site) cannot run these payment API routes.
- Add persistent booking storage, membership activation/admin workflow, refund/cancellation terms, gym address/contact details, and any required tax/invoice information before production use.
- For production-grade payment handling, also reconcile payment status server-to-server (for example, verify via Razorpay API/webhooks) and store processed payment/order IDs to prevent duplicate fulfilment. The included endpoint verifies the Checkout signature but does not save member records to a database.

The annual plan amount is set server-side to 1000000 paise (₹10,000), so the browser cannot change the price.
