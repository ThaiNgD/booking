# Keyloop Technical Assessment: The Unified Service Scheduler

**Scenario A** • **Domain:** Ownership

## 1. Project Overview

This repository contains the solution for **Scenario A: The Unified Service Scheduler**. The goal is to replace manual automotive booking systems with a streamlined, resource-constrained scheduling application.

**Architectural Inspiration:** The technical foundation of this project is inspired by the comprehensive tutorial:
> *(2) Build and Deploy a Full Stack Car Rental Booking App using React js & ImageKit | MERN Stack Project - YouTube*
>
> The core concepts from that single-asset booking application have been heavily adapted to meet the complex, multi-asset constraints (Technician + Service Bay) required for Keyloop's dealership service environment.

### Core Requirements Addressed
1. **Resource Constrained Booking:** Users can request a service appointment for a specific vehicle, service type, and dealership at a desired time.
2. **Real-Time Availability Check:** The system verifies the simultaneous availability of a ServiceBay and a qualified Technician for the entire service duration before confirming.
3. **Confirmed Appointment Record:** Upon success, a persistent `Appointment` record is created, securely linking the customer, vehicle, technician, and service bay.

---

## 2. System Design Document

The system utilizes a decoupled **Modular Monolith** Client-Server architecture built on the MERN stack, extended with multi-portal separation (**Customer**, **Dealer/Owner**, **Admin**), **Nginx** reverse proxying, **Redis** caching/locking, **ImageKit** direct media uploads, and an **AI Agent** service.

### 2.1 Architecture Diagram (Runtime & Free-Tier Infrastructure)

```mermaid
flowchart TB
    subgraph Clients["Clients (Web Portals & Mobile)"]
        Web["3 Web Portals (Customer / Dealer / Admin - React + Vite)"]
        Mobile["Mobile App (Expo / React Native)"]
    end

    CF_Pages["Cloudflare Pages (Free Global CDN for Static SPAs)"]
    CF_Proxy["Cloudflare DNS + SSL + WAF (Free)"]

    subgraph Backend["Backend Host (Docker on Oracle Cloud Always Free or Render Free)"]
        Nginx["Nginx Reverse Proxy (SSL, Rate Limit, Socket.IO WS, AI SSE)"]
        API["Node.js / Express API (REST + Socket.IO)"]
        Worker["BullMQ Worker (Reminders, Hold Expiration)"]
        AI["AI Agent Service (Tool Calling + SSE Streaming)"]
    end

    subgraph External["Data, Cache & Media Services (Free Tier)"]
        Redis["Redis (Cache, Distributed Lock, Queue, Socket Adapter)"]
        Mongo["MongoDB Atlas M0 (Primary DB)"]
        LLM["Gemini API / Groq (Free Tier LLM)"]
        ImageKit["ImageKit.io CDN (Direct Signed Upload + Transform)"]
    end

    Web -->|"1. Static SPA delivery"| CF_Pages
    Web & Mobile -->|"2. API / WebSocket / AI SSE"| CF_Proxy --> Nginx

    Nginx -->|"/api/* & /socket.io/*"| API
    Nginx -->|"/api/ai/stream"| AI

    API <--> Redis
    API <--> Mongo
    Worker <--> Redis
    Worker <--> Mongo
    AI <-->|"RBAC-scoped Tools"| API
    AI <--> Redis
    AI <--> LLM

    API -.->|"3a. Issue upload signature"| Web & Mobile
    Web & Mobile -->|"3b. Direct Signed Upload"| ImageKit
    ImageKit -.->|"3c. Return URL & Transforms"| Web & Mobile
```

### 2.2 Technology Stack

| Layer | Technology | Justification |
| :--- | :--- | :--- |
| **Frontend (3 Portals & Mobile)** | React (Vite), TypeScript & Expo | Component-driven UI split into Customer, Dealer/Owner, and Admin portals (monorepo with shared Zod schemas/DTOs). TypeScript ensures type safety across API payloads. |
| **Media Management** | ImageKit.io | Direct signed uploads from client to CDN eliminate backend bandwidth bottlenecks. Automatic format conversion and dynamic transforms (`?tr=w-480,h-320,fo-auto,q-75,f-auto`) optimize vehicle photos, technician avatars, and service bay layouts. |
| **Gateway & Reverse Proxy** | Nginx (1.27 Alpine) | Handles TLS/HTTP2 termination, per-route rate limiting (`/api/auth`, `/api/ai`, `/api`), WebSocket upgrades for Socket.IO, and unbuffered SSE streaming for the AI Agent. |
| **Backend API & Workers** | Node.js, Express.js & BullMQ | Lightweight, non-blocking runtime for concurrent booking requests, REST API routing, real-time updates, and asynchronous background jobs (notifications, expiring pending holds). |
| **Caching & Concurrency** | Redis (Docker / Upstash) | Cache-aside for read-heavy availability/catalog queries, distributed locks to prevent double-booking race conditions, JWT revocation/rate limiting, and BullMQ backing store. |
| **Database** | MongoDB & Mongoose | Document-based structure with compound indexes and aggregation pipelines for flexible storage and real-time overlap checks across customers, bays, and technicians. |
| **AI Agent** | Node.js/TS Service + Gemini/Groq | Dedicated SSE-streaming agent supporting natural-language booking search, dealership schedule summaries, and admin anomaly triage with strict server-side RBAC. |
| **Containerization & CI/CD** | Docker Compose & GitHub Actions | Multi-stage Dockerfiles and environment-specific Compose overrides (`dev`, `sit`, `prod`) automated via GitHub Actions and Cloudflare Pages. |

### 2.3 Documented Assumptions (Addressing Ambiguity)
* **Standardized Durations:** The duration of an appointment is derived entirely from the `serviceType` (e.g., Oil Change = 1 hour) rather than user input.
* **Concurrency:** In the event of race conditions (two users booking the exact same slot), the system combines **Redis Distributed Locks** (`SET lock:slot:{bayId}:{techId} NX EX 10`) at the application layer with **MongoDB optimistic concurrency control** to atomically reject conflicting requests.

---

## 3. Data Flow & Core Database Schemas

### The Booking Lifecycle
1. **Selection & Media Retrieval:** The user selects their vehicle and service type. ImageKit serves optimized thumbnail images (and handles direct signed uploads for any user-submitted vehicle photos).
2. **Availability Check (`GET /api/availability`):** The React client queries the Express backend for available time slots based on duration. Frequently queried read data is served via Redis cache-aside and invalidated on booking mutations.
3. **Resource Constraint Validation:** The backend runs a MongoDB aggregation pipeline. A slot is returned as "Available" *only* if both a `Technician` (with the required skill) and a `ServiceBay` are unbooked for the requested time.
4. **Confirmation (`POST /api/appointments`):** The user confirms the booking. The backend acquires a short-lived Redis distributed lock for the target resources, validates overlap, persists the `Appointment` record, invalidates affected availability cache keys, and enqueues confirmation notifications in BullMQ.

### Core Database Schemas (MongoDB)

**1. `Technician`**
```json
{
  "_id": "ObjectId",
  "name": "String",
  "avatarUrl": "String", // Hosted on ImageKit
  "skills": ["Diagnostics", "Oil Change", "Brakes"]
}
```

**2. `ServiceBay`**
```json
{
  "_id": "ObjectId",
  "bayNumber": "String",
  "imageUrl": "String", // Hosted on ImageKit
  "isActive": "Boolean"
}
```

**3. `Appointment` (Source of Truth)**
```json
{
  "_id": "ObjectId",
  "customerId": "ObjectId",
  "vehicleId": "String",
  "serviceType": "String",
  "technicianId": "ObjectId",
  "serviceBayId": "ObjectId",
  "startTime": "ISODate",
  "endTime": "ISODate",
  "status": "Confirmed"
}
```

---

## 4. Caching, Gateway & AI Agent Design

### 4.1 Redis Usage Strategy
| Purpose | Key / Mechanism | Policy |
| :--- | :--- | :--- |
| **Read Cache** | `availability:{dealershipId}:{date}`, `services:catalog` | TTL 2–10 mins; actively invalidated when appointments are created/updated/canceled. |
| **Double-Booking Lock** | `SET lock:slot:{bayId}:{techId} {reqId} NX EX 10` | Short-lived lock wrapping overlap validation and appointment persistence. |
| **Rate Limit & Auth** | `rate-limit-redis` + `blacklist:jti:{tokenId}` | Protects `/api/auth/*` and `/api/ai/*`; supports immediate token revocation. |
| **Background Queue** | BullMQ + `@socket.io/redis-adapter` | Offloads reminder emails, expired hold cleanup, and horizontal Socket.IO scaling. |

### 4.2 Nginx Gateway Routing
* **3 Subdomain Portals:** Serves Customer (`app.domain.com`), Dealer/Owner (`dealer.domain.com`), and Admin (`admin.domain.com`) with strict security headers (`HSTS`, `X-Content-Type-Options`, `X-Frame-Options`, optional IP allowlisting on Admin).
* **Dedicated Route Profiles on `api.domain.com`:**
  * `/api/auth/*`: Strict rate limiting (`5r/m`, `burst=5`) against brute-force attempts.
  * `/api/ai/stream`: `proxy_buffering off` and `X-Accel-Buffering: no` for low-latency SSE streaming (`10r/m`).
  * `/socket.io/`: HTTP/1.1 WebSocket upgrade headers with extended read/send timeouts for live bay/appointment status updates.
  * `/api/`: Standard REST routing (`20r/s`, `burst=40`).

### 4.3 AI Agent Guardrails
* **Server-Enforced RBAC:** User identity and role are extracted from the verified JWT on the backend and injected into tool wrappers—the LLM cannot override `customerId`, `dealershipId`, or invoke admin tools.
* **Read-Only Default, Confirmed Writes:** Tools such as `checkAvailability` and `estimateServiceDuration` run automatically; state-changing actions (`createAppointment`, `cancelAppointment`) return a structured action payload for explicit UI confirmation.
* **Cost & Memory Control:** Short-term conversation state is stored in Redis (30–60 min TTL) with per-user rate limits.

---

## 5. Multi-Environment Docker & Zero-Cost ("Free All") CI/CD Flow

To support daily development, QA bug testing, and production releases at **$0/month**, environments are isolated via Git branches, Docker Compose overrides (`docker-compose.yml` + `dev`/`sit`/`prod`), and logical resource prefixes (`DB name`, `REDIS_PREFIX`, `IMAGEKIT_FOLDER`).

### 5.1 CI/CD & 3-Environment Pipeline

```mermaid
flowchart LR
    subgraph Local["1. Develop (Daily - Local)"]
        Dev["Dev commits on develop"]
        LocalDocker["Docker Compose Dev (API + Worker + AI + Local Mongo/Redis)"]
        CI_Dev["GitHub Actions (Lint, Typecheck, Unit Tests)"]
        Dev --> LocalDocker
        Dev -->|"Push develop"| CI_Dev
    end

    subgraph SIT["2. SIT (QA / Tester)"]
        MergeSIT["Merge PR: develop -> sit"]
        CF_SIT["Cloudflare Pages (3 SIT Preview URLs)"]
        GHA_SIT["GitHub Actions (Auto Deploy SIT)"]
        BE_SIT["Backend SIT (DB: scheduler_sit | Redis: sit: | ImageKit: /sit)"]
        Tester["Tester validates & logs bugs"]

        CI_Dev -->|"Pass"| MergeSIT
        MergeSIT --> CF_SIT
        MergeSIT --> GHA_SIT --> BE_SIT
        CF_SIT & BE_SIT --> Tester
    end

    subgraph PROD["3. Production"]
        MergeProd["Merge PR: sit -> main"]
        Approve{"Manual Approval (GitHub Env)"}
        CF_Prod["Cloudflare Pages (Prod Domains)"]
        GHA_Prod["GitHub Actions (Deploy Prod)"]
        BE_Prod["Backend Prod (DB: scheduler_prod | Redis: prod: | ImageKit: /prod)"]

        Tester -->|"Sign-off"| MergeProd
        MergeProd --> CF_Prod
        MergeProd --> Approve --> GHA_Prod --> BE_Prod
    end
```

### 5.2 Environment & Free-Tier Mapping

| Environment | Git Branch | Hosting (Free Tier) | Database | Redis Prefix | ImageKit Folder |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Develop (Daily)** | `develop` | Local Docker (`docker-compose.dev.yml`) | Local MongoDB Container | `dev:` | `/dev` |
| **SIT (Testing)** | `sit` | Cloudflare Pages + Oracle Free VPS (or Render Free) | MongoDB Atlas M0 (`scheduler_sit`) | `sit:` | `/sit` |
| **Production** | `main` | Cloudflare Pages + Oracle Free VPS (or Render Free) | MongoDB Atlas M0 (`scheduler_prod`) | `prod:` | `/prod` |

---

## 6. AI Collaboration Narrative

Generative AI tools (like Google Gemini and GitHub Copilot) were utilized as essential pair-programmers during the development of this full-stack application.

* **Architectural Bridging:** I utilized AI to help map the logic of a standard "Car Rental Booking" flow (booking a single asset) to the more complex Keyloop requirement of a "Service Booking" flow (simultaneously booking two assets).
* **Backend Query Optimization:** I directed the AI to generate the initial Mongoose queries for the real-time availability check. When the AI suggested fetching all records into memory to find overlaps, I refined its prompt to mandate a MongoDB Aggregation Pipeline, ensuring the filtering happened efficiently at the database level.
* **ImageKit Integration:** AI tools generated the boilerplate for integrating the ImageKit React SDK, allowing me to focus on wiring up the business logic for the booking constraints rather than debugging media upload workflows.
* **Testing:** I independently wrote the critical path tests for the availability algorithm *before* accepting the AI's functional code (Test-Driven Development) to ensure absolute compliance with the assessment requirements.

---

## 7. Setup & Installation Instructions

### Prerequisites
* Node.js (v18+) & Docker / Docker Compose (for containerized environments)
* MongoDB URI (Local or Atlas M0)
* Redis URL (Local Docker or Upstash)
* ImageKit.io Account (for media management)

### 1. Clone & Install
```bash
git clone <repository_url>
cd keyloop-service-scheduler

# Install Server Dependencies
cd server
npm install

# Install Client Dependencies
cd ../client
npm install
```

### 2. Environment Configuration
Create a `.env` file in the **`/server`** directory:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
REDIS_URL=redis://localhost:6379
REDIS_PREFIX=dev:
IMAGEKIT_PUBLIC_KEY=your_public_key
IMAGEKIT_PRIVATE_KEY=your_private_key
IMAGEKIT_URL_ENDPOINT=[https://ik.imagekit.io/your_endpoint](https://ik.imagekit.io/your_endpoint)
IMAGEKIT_FOLDER=/dev
```

Create a `.env` file in the **`/client`** directory:
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_IMAGEKIT_URL_ENDPOINT=[https://ik.imagekit.io/your_endpoint](https://ik.imagekit.io/your_endpoint)
VITE_IMAGEKIT_PUBLIC_KEY=your_public_key
```

### 3. Run the Application

**Option A — Local Node.js (Two Terminals):**
```bash
# Terminal 1 (Backend)
cd server && npm run dev

# Terminal 2 (Frontend)
cd client && npm run dev
```

**Option B — Multi-Environment Docker Compose:**
```bash
# Develop (daily local with hot reload & local Mongo/Redis)
docker compose -p scheduler-dev -f infra/docker/docker-compose.yml -f infra/docker/docker-compose.dev.yml up -d --build

# SIT (QA testing environment)
docker compose -p scheduler-sit -f infra/docker/docker-compose.yml -f infra/docker/docker-compose.sit.yml up -d --build

# Production
docker compose -p scheduler-prod -f infra/docker/docker-compose.yml -f infra/docker/docker-compose.prod.yml up -d --build
```

### 4. Run the Test Suite
The core business logic (specifically the Real-Time Availability Check and Resource Allocation) is heavily unit tested to ensure booking integrity.

```bash
# Run backend tests (Jest/Supertest)
cd server
npm run test
```
