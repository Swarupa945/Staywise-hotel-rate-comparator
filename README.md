# 🏨 StayWise – Hotel Rate Comparator Using Temporal Workflows

**Compare hotel prices. Find the best deal. Make smarter travel decisions.**

StayWise is a full-stack hotel rate comparison application built using React, TypeScript, Node.js, and Temporal Workflows. It compares hotel offers from multiple mock suppliers concurrently, handles temporary supplier failures through retries, and identifies the cheapest available option.

The project demonstrates how durable workflow orchestration can coordinate multiple external services reliably.

## ✨ Key Features

- **Multi-Supplier Comparison:** Fetches hotel offers from two independent mock suppliers.
- **Parallel Execution:** Uses Temporal Workflows to execute supplier requests concurrently.
- **Fault Tolerance:** Implements retry mechanisms to handle temporary supplier failures.
- **Failure Handling:** Handles supplier errors without necessarily failing the entire search.
- **Cheapest Rate Selection:** Compares available offers and identifies the lowest price.
- **Interactive UI:** Provides a simple interface to enter destination and travel dates.
- **REST API:** Connects the frontend with the backend through HTTP requests.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express.js |
| Workflow Orchestration | Temporal |
| Programming Language | TypeScript |
| Testing | Jest |
| Development Tools | VS Code, npm, Git, GitHub |

## 🏗️ System Architecture

The application follows a frontend–backend–workflow architecture.

1. **Frontend:** The user enters a destination, check-in date, and check-out date.
2. **Backend API:** Express receives the hotel search request.
3. **Temporal Workflow:** The backend starts a Temporal workflow to coordinate supplier requests.
4. **Supplier Activities:** Two supplier activities execute concurrently to fetch hotel offers.
5. **Retry Mechanism:** Temporal retries activities when temporary failures occur.
6. **Rate Comparison:** The workflow compares the successful supplier responses and selects the cheapest available offer.
7. **Frontend Response:** The selected result is returned to the frontend.

### Architecture Flow

```text
        USER
         |
         v
   REACT FRONTEND
         |
         v
   EXPRESS BACKEND
         |
         v
  TEMPORAL WORKFLOW
         |
         +-------------------+
         |                   |
         v                   v
    SUPPLIER A           SUPPLIER B
         |                   |
         v                   v
    HOTEL OFFERS         HOTEL OFFERS
         |                   |
         +---------+---------+
                   |
                   v
           RATE COMPARISON
                   |
                   v
           CHEAPEST RESULT
                   |
                   v
             FRONTEND
```

## 📂 Project Structure

```text
hotel-rate-comparator/
│
├── backend/
│   ├── src/
│   │   ├── server.ts
│   │   ├── worker.ts
│   │   ├── workflows/
│   │   ├── activities/
│   │   └── suppliers/
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   ├── package.json
│   └── vite.config.ts
│
├── package.json
├── .gitignore
└── README.md
```

*Note: The structure above is a high-level overview; individual filenames may vary.*

## ⚙️ Installation and Setup

### Prerequisites

Install the following before running the application:

- Node.js and npm
- Temporal CLI
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Swarupa945/Staywise-hotel-rate-comparator.git
```

Navigate into the project directory:

```bash
cd Staywise-hotel-rate-comparator/hotel-rate-comparator
```

### 2. Install Dependencies

```bash
npm run install:all
```

### 3. Start the Temporal Development Server

Open a terminal and run:

```bash
temporal server start-dev
```

Temporal UI:

http://localhost:8233

### 4. Start the Backend API

Open another terminal:

```bash
cd backend
npm run dev
```

Backend URL:

http://localhost:4000

### 5. Start the Temporal Worker

Open another terminal:

```bash
cd backend
npm run worker
```

The worker listens on the `hotel-search-queue` task queue.

### 6. Start the Frontend

Open another terminal:

```bash
cd frontend
npm run dev
```

Open the local URL displayed in your terminal (usually http://localhost:5173).

**Keep all four services running while using the application.**

## 🧪 Testing

The backend includes Jest tests for workflow and supplier-related scenarios.

To run the backend tests:

```bash
cd backend
npm test
```

To build the backend:

```bash
npm run build
```

To build the frontend:

```bash
cd frontend
npm run build
```

## 🔍 Important Implementation Details

- Supplier requests are executed concurrently using `Promise.allSettled`.
- Temporal Activities are used to isolate supplier communication.
- Retry policies help recover from transient failures.
- Successful supplier responses are compared to determine the lowest available rate.
- Supplier A is used as the deterministic tie-breaker when prices are equal.

## 🚀 Future Enhancements

- Integrate real hotel booking APIs.
- Add hotel images, ratings, and amenities.
- Support more hotel suppliers.
- Add user authentication and saved searches.
- Include currency conversion.
- Deploy the application to a cloud platform.
- Improve monitoring and workflow observability.

## 🎯 Project Objective

The main objective of StayWise is to demonstrate the use of Temporal Workflows in a real-world-style application that requires coordination between multiple external services.

It highlights practical concepts such as parallel execution, fault tolerance, retry mechanisms, API integration, and distributed workflow orchestration.

---

**Developed as a full-stack workflow orchestration project.**

**Author:** Swarupa

[GitHub Repository](https://github.com/Swarupa945/Staywise-hotel-rate-comparator)
