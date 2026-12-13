# Grocery Basket

Grocery Basket is a full stack grocery shopping application. Customers can create an account, browse and search products, manage a basket, submit delivery details, and place orders using cash on delivery or Razorpay. Admins can manage products, review contact messages, and view and accept customer orders.

## Technology

- Frontend: React, Vite, React Router, Zustand, Axios
- Backend: Node.js, Express, MongoDB, Mongoose
- Authentication: JWT; customer registration uses email OTP and password, while login uses email and password
- Payments: cash on delivery and Razorpay Checkout

## Project folders

```text
groceries/
├── backend/
│   ├── controllers/       # Request handling for products, users, carts, contacts, orders, payments, and admin orders
│   ├── email/             # OTP creation and email delivery
│   ├── middlewares/       # Customer/admin authentication and product image upload
│   ├── models/            # MongoDB schemas for users, admins, products, carts, contacts, and orders
│   ├── routes/            # Express API routes
│   ├── scripts/           # Product seeding script
│   ├── services/          # Shared order and Razorpay API helpers
│   └── server.js          # Express app, MongoDB connection, and route mounting
└── frontend/basket/
    ├── components/        # Shop, landing page, basket, product details, auth, and admin screens
    ├── public/            # Static frontend assets
    └── src/
        ├── store/         # Zustand session and basket state
        ├── apis.js        # Frontend API endpoint URLs
        ├── App.jsx        # Application routes and shared layout
        └── App.css        # Application styles
```

## Important backend files

| File | Purpose |
| --- | --- |
| `backend/server.js` | Connects MongoDB and mounts the API routes. |
| `backend/controllers/productController.js` | Lists, creates, edits, and deletes products. |
| `backend/controllers/searchcontroller.js` | Searches product names. |
| `backend/controllers/emailcontroller.js` | Starts email OTP registration, verifies OTPs, and handles customer login. |
| `backend/controllers/cartcontroller.js` | Reads and updates a signed-in customer's basket. |
| `backend/controllers/contactcontroller.js` | Stores contact form submissions and provides admin read/delete actions. |
| `backend/controllers/ordercontroller.js` | Creates cash-on-delivery orders. |
| `backend/controllers/paymentcontroller.js` | Creates Razorpay orders and verifies/captures payments. |
| `backend/controllers/orderadmincontroller.js` | Lists orders for admins and accepts eligible orders. |
| `backend/services/orderService.js` | Validates delivery details, snapshots basket products, and shares payment request helpers. |
| `backend/models/order.js` | Stores order items, delivery address, payment state, and order state. |
| `backend/middlewares/emailmiddleware.js` | Checks customer JWTs for protected customer routes. |
| `backend/middlewares/adminmiddleware.js` | Checks admin JWTs for protected admin routes. |

## Important frontend files

| File | Purpose |
| --- | --- |
| `frontend/basket/src/App.jsx` | Defines the homepage, shop, sign-in, product detail, basket, and admin routes. |
| `frontend/basket/src/apis.js` | Central list of backend API URLs. |
| `frontend/basket/src/store/appStore.js` | Keeps customer/admin sessions and basket state. |
| `frontend/basket/components/landingpage.jsx` | Public marketing homepage and contact form. |
| `frontend/basket/components/allproducts.jsx` | Product catalog, category browsing, and product search. |
| `frontend/basket/components/cart.jsx` | Basket, delivery form, payment selection, and order submission. |
| `frontend/basket/components/admin.jsx` | Admin login, product management, order inbox, and contact messages. |
| `frontend/basket/components/sendotp.jsx` and `verifyotp.jsx` | Customer login and OTP-based registration screens. |
| `frontend/basket/components/detailedcomponent.jsx` | Product detail page. |
| `frontend/basket/src/App.css` and `frontend/basket/components/landingpage.css` | Shop and homepage styling. |

## API overview

The Vite development server proxies `/api` to `http://localhost:3000` and removes the `/api` prefix. The frontend can also use a different backend prefix through `VITE_API_BASE_URL`.

| Prefix | Use |
| --- | --- |
| `/products` | Public product list; admin-only create, update, and delete. |
| `/products/search?search=...` | Product name search. |
| `/email` | Customer registration OTP, OTP verification, and login. |
| `/cart` | Customer basket actions; requires a customer token. |
| `/orders/cash-on-delivery` | Places a cash-on-delivery order; requires a customer token. |
| `/payments/razorpay/create` and `/payments/razorpay/verify` | Starts and verifies online payment; requires a customer token. |
| `/admin/orders` | Lists orders and accepts eligible orders; requires an admin token. |
| `/contacts` | Public contact submission; admin-only read and delete. |
| `/admin` | Admin registration, login, and token verification. |

Razorpay orders stay pending until payment has been verified as captured. Admins can accept cash-on-delivery orders and paid Razorpay orders.

## Run locally

### 1. Configure the backend

Create `backend/.env` with the values for your own services:

```dotenv
MONGO_URI=mongodb_connection_string
JWT_SECRET_KEY=long_random_secret
SMTP_USER=your_gmail_address
SMTP_PASS=your_gmail_app_password
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

`RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` are needed only for online payments. Keep `.env` private and do not commit real credentials.

Install dependencies and start the API from the backend directory:

```powershell
cd backend
npm install
npm start
```

The API listens on port `3000`.

### 2. Start the frontend

In another terminal:

```powershell
cd frontend/basket
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

### 3. Load sample products

After setting `MONGO_URI`, run this once from the backend directory:

```powershell
npm run seed:products
```

The script adds the sample catalog and associates images from `backend/itemsproducts/`.

## Main workflows

1. A new customer registers with a name, email, and password. An OTP is sent through Gmail SMTP; successful verification creates the customer session.
2. A signed-in customer browses the catalog, adds products to the basket, and submits their delivery details.
3. Cash-on-delivery orders are saved immediately. For Razorpay, the backend creates a payment order, verifies the provider signature and captured payment, then marks the order paid.
4. An admin signs in at `/admin`, opens **View orders**, reviews customer, item, payment, and address details, and accepts eligible orders.
5. The admin can also manage catalog products and review or delete contact submissions from the same page.

## Notes

- Create an admin account through the `/admin/register` API before signing in to `/admin`.
- OTP registration requires working Gmail SMTP credentials. For Gmail, use an app password for `SMTP_PASS`.
- Product images are stored in `backend/itemsproducts/` or uploaded into `backend/uploads/`.
- The frontend development proxy is configured in `frontend/basket/vite.config.js`.
