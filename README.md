# 📊 Real-Time Analytics & Heatmap Platform

A full-stack, real-time web analytics system featuring client-side event tracking, a high-concurrency ingestion service, cached data aggregations, and an interactive admin dashboard with live event feeds and canvas-based click heatmaps.

> [!IMPORTANT]
> ### 🎬 [**Watch the Platform Demo Video**](https://drive.google.com/file/d/126nuS8iIK6rsxvmHy7KNvJKNH5dFPSZ2/view?usp=sharing)
> Check out the complete platform walkthrough to see live telemetry ingestion, real-time Socket.io feeds, and density-based canvas heatmap rendering in action!

---

## 🛠️ Tech Stack & Architecture

This platform utilizes a **dual-service microservice architecture** to balance ingestion speed and data processing efficiency:

```
┌────────────────────────────────────────────────────────────────────┐
│                        CLIENT BROWSER                              │
│  ┌─────────────────────┐        ┌──────────────────────────────┐   │
│  │   tracker.js (lib)  │        │   Next.js Dashboard (React)  │   │
│  │  - page_view events │        │   - Sessions View            │   │
│  │  - click events     │        │   - Heatmap View             │   │
│  │  - session_id mgmt  │        │   - Real-time updates (WS)   │   │
│  └──────────┬──────────┘        └──────────────┬───────────────┘   │
└─────────────┼──────────────────────────────────┼───────────────────┘
              │ HTTP POST /events                │ REST + WebSocket
              ▼                                  ▼
┌─────────────────────────┐      ┌────────────────────────────────────┐
│   Node.js / Express     │      │     Python / FastAPI               │
│   (Ingestion Service)   │      │     (Analytics Microservice)       │
│                         │      │                                    │
│   - POST /events        │      │   - GET /sessions                  │
│   - WebSocket emitter   │      │   - GET /heatmap                   │
│   - CORS policy handling│      │   - Aggregation pipelines          │
│   - Schema validation   │      │   - Redis caching                  │
└──────────┬──────────────┘      └───────────────┬────────────────────┘
           │                                     │
           │   Write events                      │ Read + Aggregate
           ▼                                     ▼
┌──────────────────────────────────────────────────────────────────────┐
│                         MongoDB (Atlas)                              │
│    Collection: events  │  Collection: sessions  │  Indexes + TTL     │
└──────────────────────────────────────────────────────────────────────┘
           │                                     │
           └──────────────┬──────────────────────┘
                          ▼
                     ┌───────────┐
                     │   Redis   │
                     └───────────┘
```

- **Client-Side Tracker**: A lightweight (`< 2KB`) script that generates session IDs, automatically tracks page views and mouse clicks (with normalized screen coordinates), and queues failed events.
- **Ingestion Backend (Node.js & Express)**: Built for high-frequency writes. Validates payloads via Zod, checks sliding-window rate limits in Redis, updates MongoDB, and publishes events to Redis Pub/Sub.
- **Analytics Microservice (Python & FastAPI)**: Handles complex database aggregations. Retrieves session timelines, compiles click coordinates for heatmaps, and caches results in Redis.
- **Admin Dashboard (Next.js 14 & SWR)**: Features a virtualized sessions table, event journey timeline, SWR-backed caching, and a custom HTML5 canvas click heatmap.

---

## 🔑 Key & Database Setup

Before starting the services, you will need active database credentials.

### 1. MongoDB Atlas

1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Go to **Database Access** and create a user with read/write access.
3. Go to **Network Access** and whitelist your IP (or allow access from anywhere `0.0.0.0/0` for testing).
4. Get your connection string in the format:
   `mongodb+srv://<username>:<password>@<cluster>.mongodb.net/analytics?retryWrites=true&w=majority`
   _(Make sure to append `/analytics` to specify the database name)_.

### 2. Redis (Upstash)

1. Register a free Redis instance on [Upstash](https://upstash.com).
2. Grab the connection URL in the format:
   `rediss://:<password>@<host>:<port>`
   _(Note the double `s` in `rediss://` which enables secure TLS connection)_.

---

## ⚙️ Environment Configuration

You must create the environment files in each subdirectory:

### `backend/.env`

Create a `.env` file in the `backend/` folder:

```env
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/analytics?retryWrites=true&w=majority
REDIS_URL=rediss://:<password>@<host>:<port>
PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000,http://localhost:3001
```

### `analytics/.env`

Create a `.env` file in the `analytics/` folder:

```env
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/analytics?retryWrites=true&w=majority
REDIS_URL=rediss://:<password>@<host>:<port>
MONGO_DB_NAME=analytics
REDIS_KEY_PREFIX=analytics:
```

### `dashboard/.env.local`

Create a `.env.local` file in the `dashboard/` folder:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_PY_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=http://localhost:3001
```

---

## 🚀 How to Run the Project

Open 4 separate terminal windows to run all parts of the application locally:

### 1. Ingestion Backend (Node.js)

```bash
cd backend
npm install
npm run dev
```

_Health check endpoint:_ `http://localhost:3001/health`

### 2. Analytics Service (Python)

```bash
cd analytics
# Create and activate virtual environment
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

_API documentation (Swagger UI):_ `http://localhost:8000/api/py/docs`

### 3. Tracker Script (Compilation)

Compile and minify the client-side tracking script:

```bash
cd tracker
npm install
npm run build
```

_Outputs to:_ `tracker/dist/tracker.min.js`

### 4. Admin Dashboard (Next.js)

```bash
cd dashboard
npm install
npm run dev
```

_Access UI:_ [http://localhost:3000](http://localhost:3000)

---

## 🧪 Testing the Ingestion & Heatmap

1. Open the tracker demo page by navigating to:
   [http://localhost:3001/demo/index.html](http://localhost:3001/demo/index.html)
   _(Or open `tracker/demo/index.html` directly in your browser)_.
2. Click around, scroll, or navigate to see logs appear on the bottom-right **Live Event Feed** and in the backend terminal console.
3. Open the Dashboard at [http://localhost:3000/sessions](http://localhost:3000/sessions) to see your sessions list updating in real time.
4. Navigate to **Heatmap** page, input `http://localhost:3001/demo/index.html#` in the Page URL field, and click **Apply** to view the click-density heatmap.

---

## 🧠 Assumptions & Trade-offs

During the design and implementation of this analytics platform, several architectural and technical decisions were made:

| Decision                                      | Trade-off / Implementation Details                          | Rationale                                                                                                                                                         |
| :-------------------------------------------- | :---------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Dual Backend Services**                     | Higher initial orchestration complexity.                    | Mimics enterprise structures: Node.js/Express provides high-concurrency event ingestion, while Python/FastAPI handles heavier CPU-bound database aggregations.    |
| **Materialized `sessions` Collection**        | An extra write/update operation on every incoming event.    | Drastically avoids expensive `O(N)` DB aggregations on the sessions list page. Read latency is prioritized since page load is critical for dashboard performance. |
| **Redis Cache on Sessions API**               | SWR updates can show up to 10 seconds of cached/stale data. | Restricts database load under high dashboard traffic. Real-time updates are maintained by WebSockets anyway.                                                      |
| **Normalized Coordinates (`x_pct`, `y_pct`)** | Minor client/server CPU overhead during click logging.      | Viewport dimensions vary across mobile, tablet, and desktop. Storing ratios (0.0 to 1.0) ensures the canvas heatmap draws correctly regardless of screen size.    |
| **`navigator.sendBeacon` for Tracker**        | Fire-and-forget payload without response body.              | Standard for telemetry tracking scripts. It runs asynchronously and survives page unloads, ensuring minimal impact on user experience.                            |
| **No Authentication on Ingestion**            | The `/api/events` endpoint is open.                         | Intended for ease of demonstration. In a production pipeline, this would require origin-bounded API keys and domain checking.                                     |
