# Food Ordering Application — Deployment & Rollback

A beginner-friendly React and Express food ordering application with Docker support. It has no database; menu and orders are held in memory. Version 1 is the stable release. Version 2 adds server-side coupon validation.

## Technologies

- React 18 and Vite
- Node.js and Express
- Nginx (production frontend and `/api` proxy)
- Docker and Docker Compose

## Folder structure

```text
food-deployment-rollback/
├── v1/
│   ├── frontend/
│   └── backend/
├── v2/
│   ├── frontend/
│   └── backend/
├── docker-compose.yml
└── README.md
```

Each version is isolated and has its own Dockerfiles and source code.

## Run locally (without Docker)

Local defaults are provided in each version's `backend/.env` and `frontend/.env`.
The backend reads `PORT` and `APP_VERSION`. The frontend uses `VITE_API_BASE_URL=/api`;
Vite proxies `/api` to `VITE_API_PROXY_TARGET` (default `http://localhost:3000`).
Copy either `.env.example` to `.env` if you change the defaults.

Start the v1 backend:

```bash
cd v1/backend
npm install
npm start
```

In a second terminal, start the frontend:

```bash
cd v1/frontend
npm install
npm run dev
```

The v1 frontend is available on `http://localhost:5173` and proxies API requests to port 3000.
To run v2 locally, repeat with `v2` in separate terminals. Do not run v1 and v2 backends on the same port simultaneously.

## Docker Compose

Docker Compose profiles keep v1 and v2 separate because each version uses host port 8080. Build and run v1:

```bash
docker compose --profile v1 up --build
```

Open `http://localhost:8080`.

Stop v1, then run v2:

```bash
docker compose --profile v1 down
docker compose --profile v2 up --build
```

Open `http://localhost:8080`.

The frontend Nginx container proxies `/api/*` to the matching Express backend container. `APP_VERSION` is set to `v1` or `v2` by Compose.

## API endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health and running version |
| GET | `/api/menu` | Food menu |
| POST | `/api/orders` | Validate and store an order in memory |
| POST | `/api/coupon` | Validate a coupon (v2 only) |

Example:

```bash
curl http://localhost:8080/api/health
curl http://localhost:8080/api/menu
```

Coupon request:

```bash
curl -X POST http://localhost:8080/api/coupon \
  -H 'Content-Type: application/json' \
  -d '{"code":"FOOD10","subtotal":500}'
```

Use coupon code `FOOD10` for 10% off.

## Version differences

- **v1:** complete menu, cart, quantity controls, order placement and confirmation.
- **v2:** includes all v1 features plus a coupon input and backend coupon module (`v2/backend/coupon.js`). Coupon validation is not performed by frontend-only logic.

Docker build configurations are located in each `frontend` and `backend` directory.

## Ubuntu VM notes

Install Docker Engine and Docker Compose, copy or clone this project, and use the Compose commands above. When switching versions, stop the active profile before starting the next one to avoid a port 8080 conflict.
