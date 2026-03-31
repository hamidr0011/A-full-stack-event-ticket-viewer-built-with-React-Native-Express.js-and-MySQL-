# Tickets Mobile

A full-stack mobile application built with React Native (Expo) and a Node.js/Express backend. The app fetches event ticket records stored in a MySQL database and displays them on an Android or iOS device. The backend auto-detects the host machine IP so the mobile client requires zero manual configuration when both devices share the same Wi-Fi network.

---

## Repository Name

**`tickets-mobile`**

## GitHub Description

> Full-stack event ticket viewer built with React Native (Expo) and Express.js, backed by MySQL. Zero-config LAN connection between mobile and server.

---

## Table of Contents

- [Overview](#overview)
- [Project Structure](#project-structure)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Database Setup](#database-setup)
- [Backend Setup](#backend-setup)
- [Mobile Setup](#mobile-setup)
- [How It Works](#how-it-works)
- [API Reference](#api-reference)
- [Known Limitations](#known-limitations)

---

## Overview

This project demonstrates a minimal but complete mobile application workflow:

1. A MySQL database holds event ticket records.
2. An Express.js server exposes those records over a REST API.
3. A React Native (Expo) app running on a physical device or emulator fetches and displays the records in real time.

The mobile client automatically resolves the backend host using Expo's `Constants.expoConfig.hostUri`, so no hardcoded IP address is required as long as the phone and the laptop are on the same local network.

---

## Project Structure

```
2_tickets/
├── server.js           # Express backend, MySQL connection, REST API
├── database.sql        # Database schema and seed data
├── package.json        # Backend dependencies
├── .gitignore
└── mobile/
    ├── App.js          # React Native root component
    ├── app.json        # Expo application config
    ├── babel.config.js # Babel preset for Expo
    └── package.json    # Mobile dependencies
```

---

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Mobile   | React Native 0.81, Expo SDK 54, React 19 |
| Backend  | Node.js, Express 5                  |
| Database | MySQL 8 (via mysql2 driver)         |
| Tooling  | Expo CLI, CORS middleware           |

---

## Prerequisites

Before running this project, ensure the following are installed on your machine:

- [Node.js](https://nodejs.org/) v18 or later
- [MySQL](https://dev.mysql.com/downloads/) v8 or later (running locally)
- [Expo Go](https://expo.dev/client) app installed on your Android or iOS device
- The mobile device and the development machine must be connected to the same Wi-Fi network

---

## Database Setup

Open your MySQL client (MySQL Workbench, XAMPP, or the command line) and run the contents of `database.sql`:

```sql
CREATE DATABASE IF NOT EXISTS tickets_db;
USE tickets_db;

CREATE TABLE IF NOT EXISTS tickets (
    id       INT AUTO_INCREMENT PRIMARY KEY,
    user_name VARCHAR(255),
    event     VARCHAR(255),
    seat_no   VARCHAR(50)
);

INSERT INTO tickets (user_name, event, seat_no)
VALUES ('Hamid Saleem', 'MAD Review', 'Row A');
```

The script is idempotent and safe to re-run.

---

## Backend Setup

1. Navigate to the project root:

   ```bash
   cd 2_tickets
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the server:

   ```bash
   node server.js
   ```

   You should see:

   ```
   Connected to MySQL: tickets_db
   Server running on port 3002
   ```

The server listens on `http://localhost:3002`. Make sure your firewall allows inbound connections on port `3002` so the mobile device can reach the server over LAN.

---

## Mobile Setup

1. Navigate to the mobile directory:

   ```bash
   cd 2_tickets/mobile
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the Expo development server:

   ```bash
   npm start
   ```

4. Scan the QR code from the terminal using the Expo Go app on your device.

The app will automatically detect the backend URL from Expo's host URI and connect to port `3002`. If detection fails, a message is displayed prompting you to verify that both devices are on the same Wi-Fi network.

---

## How It Works

### Auto IP Detection

The mobile client does not rely on a hardcoded IP address. Instead, it reads the host from Expo's runtime constants at startup:

```js
function getAutoBaseUrl(port) {
  const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.manifest2?.extra?.expoGo?.debuggerHost ||
    Constants.manifest?.debuggerHost ||
    '';

  const host = String(hostUri).split(':')[0];
  if (!host) return '';
  return `http://${host}:${port}`;
}
```

This means the backend URL is derived from whichever IP address the Expo development server is using, which is the same IP as the laptop running the Node.js server.

### Data Rendering

Ticket records are rendered using a `FlatList` component. Each row is passed to a `RowCard` component that iterates over the object's key-value pairs and renders them as labeled text fields. This makes the card component generic and reusable for any table schema without any code changes.

---

## API Reference

### GET /tickets

Returns all ticket records from the database.

**Response**

```json
[
  {
    "id": 1,
    "user_name": "Hamid Saleem",
    "event": "MAD Review",
    "seat_no": "Row A"
  }
]
```

| Status | Meaning                                      |
|--------|----------------------------------------------|
| 200    | Success. Returns an array of ticket objects. |
| 500    | Database query failed. Returns error message.|

---

## Known Limitations

- The backend currently exposes a single read-only endpoint. No create, update, or delete operations are implemented.
- Database credentials are hardcoded in `server.js`. For any deployment beyond local development, move them to environment variables using a `.env` file and the `dotenv` package.
- The auto IP detection only works when running through the Expo Go app on a physical device or the Expo emulator. It will not resolve correctly in a standalone production build.
