# Stripe Checkout Setup

## 1. Get Stripe API Keys

1. Go to https://dashboard.stripe.com/register and create an account (or log in)
2. Go to https://dashboard.stripe.com/test/apikeys
3. Copy your **Publishable key** (starts with `pk_test_`) and **Secret key** (starts with `sk_test_`)

## 2. Configure Keys

Edit `server/.env` and set your secret key:

```
STRIPE_SECRET_KEY=sk_test_YOUR_ACTUAL_SECRET_KEY
```

## 3. Install & Run

```bash
cd server
npm install
npm start
```

The app will run at **http://localhost:3000**

## 4. Test Payment

Use Stripe test card: `4242 4242 4242 4242` with any future expiry date and any CVC.
