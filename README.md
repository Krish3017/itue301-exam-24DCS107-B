# SwiftParcel — Courier Booking & Tracking System

SwiftParcel is a full-stack courier booking, hub management, and parcel tracking application built for the ITUE301 Set A practical examination. Customers can register, log in, book parcels from operational hubs with live fare estimation, filter their shipments, and cancel booked parcels. Agents can manage hub availability and advance parcel delivery statuses through a lazy-loaded Agent Panel.

## Technology Stack

### Frontend
- React 18 & Vite
- JavaScript (ES6+)
- React Router DOM
- React Context API & React Hooks
- Axios (`VITE_API_URL` configuration)
- `React.lazy` and `Suspense` for code-splitting
- Custom CSS design system

### Backend
- Node.js & Express.js
- MongoDB & Mongoose
- JSON Web Token (`jsonwebtoken`)
- `bcrypt` password hashing
- `node-cache` (in-memory TTL caching)
- Node.js `EventEmitter` (asynchronous notifications)

## Folder Structure

```text
itue301-exam-24DCS107-B/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── NavBar.jsx
│   │   │   ├── ParcelCard.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── BookParcelPage.jsx
│   │   │   ├── MyParcelsPage.jsx
│   │   │   └── AgentPanel.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── middleware/
│   │   ├── requestLogger.js
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── validateParcel.js
│   │   └── errorHandler.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── hubController.js
│   │   └── parcelController.js
│   ├── events/
│   │   └── parcelEvents.js
│   ├── listeners/
│   │   └── notificationListener.js
│   ├── utils/
│   │   ├── calculateCharge.js
│   │   └── generateTrackingId.js
│   ├── scripts/
│   │   ├── seedHubs.js
│   │   └── createAgent.js
│   ├── app.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
│
├── README.md
└── .gitignore
```

## MongoDB Setup

1. Start a local MongoDB instance on `mongodb://localhost:27017/swiftparcel` or create a free cluster on MongoDB Atlas.
2. Copy the connection string into `backend/.env` as `MONGO_URI`.
3. Mongoose automatically creates the `Customer`, `Hub`, and `Parcel` collections with timestamps and the `{ customerId: 1, createdAt: -1 }` compound index on `Parcel`.

## Environment Configuration

Create `.env` files from the provided `.env.example` templates before running the servers.

**`backend/.env`** (see `backend/.env.example`):
```env
MONGO_URI=mongodb://localhost:27017/swiftparcel
JWT_SECRET=your_super_secret_jwt_key
PORT=5000
```

**`frontend/.env`** (see `frontend/.env.example`):
```env
VITE_API_URL=http://localhost:5000
```

## Backend Installation and Run Instructions

```bash
cd backend
npm install
npm start
# or: node server.js
```

## Frontend Installation and Run Instructions

```bash
cd frontend
npm install
npm run dev
```

To create a production build:
```bash
cd frontend
npm run build
```

## How to Seed Hubs

Run the seed script once after configuring `backend/.env`:
```bash
cd backend
npm run seed
# or: node scripts/seedHubs.js
```
This inserts 4 sample hubs (3 operational, 1 non-operational). If hubs already exist in the database, the script skips insertion so existing data is never overwritten.

## How to Create an Agent Account

Run the agent creation script from `backend/`:
```bash
cd backend
npm run create-agent
# or: node scripts/createAgent.js "Agent Name" agent@swiftparcel.com Agent@123 9876543210
```
Default credentials if no arguments are passed: `agent@swiftparcel.com` / `Agent@123`.

## API Endpoint Table

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Public | Register a new customer (`role` forced to `customer`) |
| POST | `/api/v1/auth/login` | Public | Authenticate user and issue 1-hour JWT |
| GET | `/api/v1/hubs` | Public | List all hubs (cached 60s with `X-Cache` header) |
| PATCH | `/api/v1/hubs/:id` | Agent | Update hub details/operational status & invalidate cache |
| POST | `/api/v1/parcels` | Customer | Validate input, compute server-side charge, book parcel |
| GET | `/api/v1/parcels/my` | Customer | List logged-in customer's parcels (newest first) |
| PATCH | `/api/v1/parcels/:id/cancel` | Owner only | Cancel a `booked` parcel belonging to the customer |
| PATCH | `/api/v1/parcels/:id/status` | Agent | Advance parcel status along the linear delivery flow |

## Authentication Explanation

Passwords are hashed using `bcrypt` (10 salt rounds) during registration and verified with `bcrypt.compare` at login. Upon successful login, the server signs a JWT containing `{ id, role }` with a 1-hour expiration (`expiresIn: '1h'`). Protected routes use `authGuard` to verify the `Authorization: Bearer <token>` header and attach `req.user`, followed by `authorize(...roles)` to enforce role-based access control (returning `401` for missing/invalid/expired tokens and `403` for unauthorized roles).

## Richardson Maturity Model

**Level Reached: Level 2 (HTTP Verbs + Resource URIs + Status Codes)**

The API models distinct domain resources (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) and uses appropriate HTTP methods (`GET`, `POST`, `PATCH`) along with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not implement HATEOAS hypermedia links in responses, so it stops at Level 2 rather than Level 3.

## Lazy-Loading Bundle Size Comparison

Measured via `npm run build` (`vite build`) in `frontend/`:

| Build Variant | Main JS Bundle Size (Raw / Gzip) | AgentPanel Chunk |
|---|---|---|
| Before adding `React.lazy` | 260.62 kB / 87.00 kB gzip | Bundled inside main chunk |
| After adding `React.lazy` | 258.22 kB / 86.81 kB gzip | Separate `AgentPanel-CuYvIwvJ.js` (3.85 kB / 1.45 kB gzip) |

## Cache Response-Time Measurements

Measured in Postman against `GET /api/v1/hubs` (60-second TTL, key `hubs:all`):

| Request | Run 1 | Run 2 | Run 3 | Average |
|---|---:|---:|---:|---:|
| MISS | *Measure in Postman* | *Measure in Postman* | *Measure in Postman* | *Pending* |
| HIT | *Measure in Postman* | *Measure in Postman* | *Measure in Postman* | *Pending* |

**Interpretation:** Cache `HIT` responses are significantly faster than `MISS` responses because `node-cache` serves the hub list directly from server RAM, avoiding a MongoDB network round-trip and query execution.

## EventEmitter Asynchronous Processing

`events/parcelEvents.js` exports a singleton `ParcelEventEmitter` extending Node.js `EventEmitter`. When the server starts, `listeners/notificationListener.js` registers a listener for `'parcel-booked'` that simulates a 2-second SMS notification using `setTimeout` and logs `[NOTIFY] start` and `[NOTIFY] done` with timestamps inside a `try/catch` block. Because `parcelEvents.emit('parcel-booked', ...)` schedules the `setTimeout` asynchronously, `POST /api/v1/parcels` immediately returns HTTP `201` (and `requestLogger` logs the response) before `[NOTIFY] done` appears in the console.

## Scaling Analysis

If SwiftParcel runs three backend instances behind a load balancer, `node-cache` becomes inconsistent because each instance maintains its own isolated in-memory cache—an agent updating a hub on Instance A only invalidates Instance A's cache while Instances B and C continue serving stale hub data until their TTL expires. Similarly, an in-process `EventEmitter` is scoped to a single Node.js process and cannot notify listeners or workers running on other instances. To keep the backend stateless and horizontally scalable, `node-cache` should be replaced with a shared distributed cache such as **Redis**, and the in-process `EventEmitter` should be replaced with a distributed message broker or event bus such as **RabbitMQ**, **Apache Kafka**, or **Redis Pub/Sub / BullMQ**.

## Testing Instructions

1. **Start MongoDB** and configure `backend/.env` and `frontend/.env`.
2. **Seed data & create agent:**
   ```bash
   cd backend
   npm run seed
   npm run create-agent
   ```
3. **Run backend & frontend:**
   - Terminal 1: `cd backend && npm start`
   - Terminal 2: `cd frontend && npm run dev`
4. **Verify flows:**
   - Register a customer on `/` and log in.
   - Book a parcel on `/book` (verify live charge calculation and `trackingId` output).
   - View, filter, and cancel a `booked` parcel on `/my-parcels`.
   - Log in as `agent@swiftparcel.com` / `Agent@123`, open `/agent`, toggle a hub (verify `X-Cache: MISS` after invalidation), and advance a parcel's status.
