# FlowLens Analytics

FlowLens Analytics is a modern, full-stack user behavior analytics platform. It tracks user engagement events (such as page views and scroll-invariant clicks) on client webpages using an embedded tracking script, ingests them into a MongoDB database through a Node/Express API, and visualizes them on a sleek, SaaS-style Next.js dashboard.

---

## Features

### 1. Standalone Event Tracking Script (`tracker.js`)
* **Auto Page View tracking**: Automatically logs page views when a page loads.
* **Interact Clicks tracking**: Monitors all clicks on the page, capturing the absolute scroll-invariant coordinates (`pageX`, `pageY`).
* **Session Management**: Automatically generates a unique UUID `session_id` and persists it in `localStorage` to identify repeat visits.
* **Smart Iframe Prevention**: Does not track clicks or page views if the page is loaded in an iframe, preventing feedback loops when rendering heatmaps in the dashboard.
* **Configurable API Endpoint**: Easily configure the ingestion backend URL using `data-api-url` on the script tag.

### 2. Backend Analytics API
* **Ingestion Endpoint (`POST /api/events`)**: Receives and validates payloads. Automatically parses the browser, operating system, and device type from the client User-Agent. Captures client IP and resolves geographical origin.
* **Sessions Endpoint (`GET /api/sessions`)**: Compiles a sorted summary of all active sessions, including total event count, device types, origin country, and last activity timestamp.
* **Session Journey Timeline (`GET /api/sessions/:sessionId`)**: Retraces the chronological action sequence of a single user session.
* **Heatmap Coordinates API (`GET /api/heatmap`)**: Returns coordinates of all click events on a specific page URL.
* **Dashboard Summary API (`GET /api/stats`)**: Provides aggregated KPIs, daily event volume logs, popular pages visited, and browser/device/geographic breakdowns.

### 3. SaaS Analytics Dashboard
* **Glassmorphic UI**: Beautiful, dark-mode-first dashboard with glass-panels, vibrant indicators, and micro-animations.
* **Overview Tab**: Displays total metrics (Sessions, Events, Clicks, Tracked Pages) alongside charts for daily volumes and page popularity using Recharts.
* **Sessions Tab**: Offers searchable, paginated, and sortable tables of all sessions. Clicking a session opens a detailed, vertical vertical timeline panel representing the user journey with icons.
* **Heatmap Tab**: Overlays click hotspots onto a scaled preview iframe of the selected page URL. Includes zoom capabilities, coordinate hover tooltips, and naturally accumulating glow intensities for overlapping clicks.
* **CSV Export**: Ability to download session analytics as a CSV spreadsheet.

---

## Tech Stack

* **Frontend**: Next.js 15 (App Router), React, Lucide Icons, Recharts, Tailwind CSS, Axios, and pure JavaScript/JSX.
* **Backend**: Node.js, Express.js, Mongoose, MongoDB (MongoDB Atlas ready), and CORS.

---

## Installation & Setup

### Prerequisites
* [Node.js](https://nodejs.org/) (v18+)
* [MongoDB](https://www.mongodb.com/) (Local instance or MongoDB Atlas cluster connection string)

### 1. Configure the Backend
1. Navigate to the `backend/` folder.
2. Verify or create `.env` file containing:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_uri
   ```
3. Install dependencies and start server:
   ```bash
   npm install
   npm run dev
   ```
   The backend will run on `http://localhost:5000`.

### 2. Configure the Frontend
1. Navigate to the `frontend/` folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Next.js development server:
   ```bash
   npm run dev
   ```
   The frontend dashboard will run on `http://localhost:3000`.

---

## API Documentation

### 1. Ingest Event
* **Endpoint**: `POST /api/events`
* **Payload**:
  ```json
  {
    "session_id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    "event_type": "click",
    "page_url": "/demo",
    "timestamp": "2026-06-24T12:00:00Z",
    "x": 340,
    "y": 180
  }
  ```
* **Response (Success)**:
  ```json
  { "success": true }
  ```

### 2. List Sessions
* **Endpoint**: `GET /api/sessions`
* **Response**:
  ```json
  [
    {
      "session_id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
      "event_count": 15,
      "last_activity": "2026-06-24T12:00:00Z",
      "browser": "Chrome 120",
      "os": "Windows",
      "device": "Desktop",
      "country": "United States"
    }
  ]
  ```

### 3. Session Journey
* **Endpoint**: `GET /api/sessions/:sessionId`
* **Response**:
  ```json
  [
    {
      "event_type": "page_view",
      "page_url": "/demo",
      "timestamp": "2026-06-24T12:00:00Z",
      "x": null,
      "y": null,
      "browser": "Chrome 120",
      "os": "Windows",
      "device": "Desktop",
      "ip": "127.0.0.1",
      "country": "United States"
    }
  ]
  ```

### 4. Page Heatmap
* **Endpoint**: `GET /api/heatmap?pageUrl=/demo`
* **Response**:
  ```json
  [
    { "x": 340, "y": 180 },
    { "x": 420, "y": 210 }
  ]
  ```

---

## Assumptions & Design Trade-offs

1. **Document-relative coordinates**: For the heatmap clicks mapping, we utilize `pageX`/`pageY` (absolute document height and width) instead of viewport-relative `clientX`/`clientY`. This ensures that even if users scroll down to click a card at the bottom of the page, the click maps correctly relative to the webpage preview, keeping it scroll-invariant.
2. **Iframe Prevention**: When rendering the page inside the heatmap view, we load the route inside an iframe. To avoid generating false page view and click events from the dashboard viewer, `tracker.js` verifies `window.self === window.top` and aborts if nested.
3. **Pure JS/JSX Directive**: In accordance with instructions, no TypeScript (`.ts` or `.tsx` files) was used. All files are standard JavaScript, ensuring beginner-friendliness and zero compilation hurdles.
4. **Mocked GeoIP**: To simulate realistic geographical data in the dashboard without external, paid GeoIP API dependencies, the backend resolves local loopback IPs (`127.0.0.1`) to pseudo-random countries based on a hash of the `session_id`. Real external IPs are parsed accordingly.

---

## Future Improvements
* **Real-time pipeline**: Integration of WebSockets (Socket.io) to stream events from tracker to dashboard live.
* **Canvas Replays**: Storing DOM mutation records alongside mouse movements to provide fully interactive session replays.
* **Auth Protection**: Add OAuth2/JWT authentication middleware to the `/api/stats` and dashboard query routes to restrict public access.
