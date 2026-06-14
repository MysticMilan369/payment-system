# 💳 Payment Gateway Integration Demonstration (eSewa & Khalti)

## 📖 Overview

This project serves as a practical, easy-to-understand demonstration for developers looking to integrate digital payment systems into their web applications. While it includes basic authentication, product listing, and cart functionalities to simulate a real-world checkout flow, the primary focus of this repository is the **payment integration** logic. 

This is not a full-fledged e-commerce platform, but rather a streamlined, educational reference for integrating eSewa and Khalti APIs using their testing environments.

## ✨ Key Features

- **💳 Payment Integration Focus**: Robust and clearly documented integration with **eSewa** and **Khalti** testing environments.
- **🔄 Complete Checkout Flow**: Simulates a standard checkout process from cart to payment gateway redirection and callback handling.
- **🔐 Basic Authentication**: Minimal user registration and login to support user-specific orders.
- **📦 Mock Products & Cart**: Simple product listing and cart management to facilitate the payment testing process.

## 🔄 Payment Integration Flow & Walkthrough

The payment integration logic follows a standard multi-step procedure to ensure secure transactions:

1. **Initiation**: 
   When a user clicks "Pay with eSewa/Khalti" on the frontend, a request is sent to the backend. The backend creates an `Order` in the database with a "Pending" status and generates the necessary cryptographic signatures (e.g., HMAC SHA256 for eSewa).
2. **Redirection**: 
   The backend responds with the gateway URL and form parameters (including the signature, amount, and order ID). The frontend then redirects the user to the respective payment gateway portal.
3. **User Action**: 
   The user authenticates and completes the payment on the eSewa or Khalti website.
4. **Callback & Verification**: 
   Upon completion, the gateway redirects the user back to the backend callback URL (`ESEWA_SUCCESS_URL` or `KHALTI_RETURN_URL`). 
   - The backend extracts the transaction ID and order ID from the query parameters.
   - It performs a server-to-server API call back to the payment gateway to **independently verify** the transaction status and amount.
5. **Fulfillment**: 
   If the verification is successful, the backend updates the order status to "Completed" and redirects the user to the frontend success page. If it fails, the order status is updated to "Failed", and the user is redirected to the error page.

## 🛠️ Technology Stack

### Frontend (Client-Side)
- **Framework**: [React 18](https://reactjs.org/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **HTTP Client**: [Axios](https://axios-http.com/)

### Backend (Server-Side)
- **Runtime**: [Node.js](https://nodejs.org/)
- **Framework**: [Express.js](https://expressjs.com/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Database**: [MongoDB](https://www.mongodb.com/) with [Mongoose ODM](https://mongoosejs.com/)

---

## 📂 Project Structure

```text
payment-system/
├── backend/                 # Node.js/Express API server (Payment Logic)
│   ├── src/                 
│   │   ├── config/          # Environment variables & DB setup
│   │   ├── routes/          # API handlers (payment, orders, auth)
│   │   └── app.ts           # Express initialization
│   ├── .env.example         # Required environment variables
│   └── package.json         
│
└── frontend/                # Minimal React Client (Checkout UI)
    ├── src/                 
    └── package.json         
```

---

## 🚀 Getting Started

Follow these instructions to set up the project locally.

### Prerequisites

- [Node.js](https://nodejs.org/) (v18.0.0 or higher)
- [MongoDB](https://www.mongodb.com/try/download/community) (Running locally or a MongoDB Atlas URI)

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```
*The backend server will run at `http://localhost:5000`.*

### 2. Frontend Setup

Open a new terminal window:

```bash
cd frontend
npm install
npm run dev
```
*The frontend application will be accessible at `http://localhost:5173`.*

---

## ⚙️ Environment Configuration

To successfully test the payment integrations, ensure your `backend/.env` file is properly configured with the test credentials provided by eSewa and Khalti.

```env
# Server & Database
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/payment_system
FRONTEND_URL=http://localhost:5173

# eSewa Config (Testing)
ESEWA_MERCHANT_CODE=EPAYTEST
ESEWA_SECRET_KEY=8gBm/:&EnhH.1/q
ESEWA_GATEWAY_URL=https://rc-epay.esewa.com.np/api/epay/main/v2/form
ESEWA_STATUS_URL=https://rc.esewa.com.np/api/epay/transaction/status/
ESEWA_SUCCESS_URL=http://localhost:5000/api/payment/esewa/success
ESEWA_FAILURE_URL=http://localhost:5000/api/payment/esewa/failure

# Khalti Config (Testing)
KHALTI_SECRET_KEY=test_secret_key
KHALTI_PUBLIC_KEY=test_public_key
KHALTI_GATEWAY_URL=https://dev.khalti.com/api/v2
KHALTI_RETURN_URL=http://localhost:5000/api/payment/khalti/callback
KHALTI_WEBSITE_URL=http://localhost:5173
```

---

## 📜 API Endpoints Overview

The backend API focuses on processing orders and handling payment gateway callbacks:

- **`/api/payment`**: Core endpoints for initiating transactions with eSewa/Khalti and handling their success/failure callbacks.
- **`/api/orders`**: Order placement and status tracking.
- **`/api/auth`**: Minimal authentication.
- **`/api/products` & `/api/cart`**: Basic mock endpoints to facilitate checkout.

---

## 👨‍💻 Available Scripts

### Backend (`/backend`)
- `npm run dev`: Starts the backend server in development mode.
- `npm run build`: Compiles TypeScript to JavaScript.
- `npm run seed`: Seeds the database with mock products.

### Frontend (`/frontend`)
- `npm run dev`: Starts the Vite frontend server.
- `npm run build`: Builds the client for production.

