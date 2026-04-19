# BirdSense — API Documentation

Base URL: `http://localhost:8000/api`  
Interactive Docs: `http://localhost:8000/api/docs` (Swagger UI)  
ReDoc: `http://localhost:8000/api/redoc`

---

## Authentication

All protected endpoints require a JWT Bearer token in the `Authorization` header:

```
Authorization: Bearer <access_token>
```

Tokens are obtained via `/api/auth/login` or `/api/auth/register`.

---

## Endpoints

### 🔐 Auth

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/auth/register` | Public | Create new user account |
| `POST` | `/auth/login` | Public | Login and receive JWT tokens |
| `GET`  | `/auth/me` | User | Get current user profile |
| `POST` | `/auth/logout` | User | Logout (client discards token) |

#### POST `/auth/register`
```json
// Request
{
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "password": "securepass123"
}

// Response 201
{
  "access_token": "eyJhbGci...",
  "refresh_token": "eyJhbGci...",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "name": "Aarav Sharma",
    "email": "aarav@example.com",
    "role": "user",
    "is_active": true,
    "created_at": "2024-01-15T10:00:00"
  }
}
```

#### POST `/auth/login`
```json
// Request
{ "email": "aarav@example.com", "password": "securepass123" }

// Response 200 — same structure as register
```

---

### 🎤 Predictions

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/predict` | Optional | Upload audio and get prediction |
| `GET`  | `/predict/history` | User | Get user's prediction history |
| `GET`  | `/predict/{id}` | User | Get single prediction by ID |

#### POST `/predict`

**Content-Type:** `multipart/form-data`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `audio` | File | ✅ | Audio file (MP3/WAV/OGG/FLAC, max 10 MB) |

```json
// Response 201
{
  "id": 42,
  "bird_id": 1,
  "bird_name": "Indian Peafowl",
  "confidence": 94.7,
  "recognized": true,
  "top_predictions": [
    { "bird_name": "Indian Peafowl",    "confidence": 94.7 },
    { "bird_name": "Indian Robin",      "confidence": 3.1  },
    { "bird_name": "Common Myna",       "confidence": 1.2  }
  ],
  "bird": {
    "id": 1,
    "name": "Indian Peafowl",
    "scientific_name": "Pavo cristatus",
    "type": "Gamebird",
    "region": "Pan-India",
    "habitat": "Dry deciduous forests, grasslands",
    "image_url": "/uploads/images/bird_1_abc123.jpg",
    "tags": ["National Bird", "Grassland"]
  },
  "created_at": "2024-01-15T10:23:00"
}
```

**When confidence < 60%:**
```json
{
  "bird_name": "Unrecognized Bird",
  "confidence": 32.1,
  "recognized": false,
  "top_predictions": [...],
  "bird": null
}
```

#### GET `/predict/history`
```
Query params: skip=0, limit=20
```
Returns a list of the authenticated user's past predictions.

---

### 🐦 Birds

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET`  | `/birds` | Public | List all birds (with filters) |
| `GET`  | `/birds/search?q=` | Public | Search birds by name |
| `GET`  | `/birds/{id}` | Public | Get full bird details |
| `POST` | `/birds` | Admin | Create a new bird |
| `PUT`  | `/birds/{id}` | Admin | Update bird data |
| `DELETE` | `/birds/{id}` | Admin | Soft-delete bird |
| `POST` | `/birds/{id}/image` | Admin | Upload bird image |
| `POST` | `/birds/{id}/audio` | Admin | Upload bird audio sample |

#### GET `/birds`
```
Query params:
  q       — search query (name / scientific name)
  region  — filter by region
  type    — filter by type
  skip    — pagination offset (default 0)
  limit   — page size (default 40, max 200)
```

```json
// Response 200
[
  {
    "id": 1,
    "name": "Indian Peafowl",
    "scientific_name": "Pavo cristatus",
    "type": "Gamebird",
    "region": "Pan-India",
    "tags": ["National Bird", "Grassland"],
    "image_url": "/uploads/images/bird_1.jpg"
  }
]
```

#### POST `/birds` (Admin only)
```json
// Request
{
  "name": "Indian Peafowl",
  "scientific_name": "Pavo cristatus",
  "family": "Phasianidae",
  "type": "Gamebird",
  "region": "Pan-India",
  "habitat": "Dry deciduous forests",
  "diet": "Omnivorous",
  "description": "The national bird of India...",
  "iucn_status": "LC",
  "avg_length_cm": 100,
  "avg_weight_kg": 4.0,
  "lifespan_years": 20,
  "tags": ["National Bird", "Grassland"]
}
```

#### POST `/birds/{id}/image`
**Content-Type:** `multipart/form-data`  
Field: `image` (JPEG/PNG/WebP, max 5 MB)

#### POST `/birds/{id}/audio`
**Content-Type:** `multipart/form-data`  
Field: `audio` (MP3/WAV, max 10 MB)

---

### 🛠️ Admin

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET`  | `/admin/stats` | Admin | Dashboard statistics |
| `GET`  | `/admin/users` | Admin | List all users |
| `PUT`  | `/admin/users/{id}` | Admin | Update user role/status |
| `DELETE` | `/admin/users/{id}` | Admin | Delete a user |
| `GET`  | `/admin/predictions` | Admin | All prediction logs |

#### GET `/admin/stats`
```json
{
  "total_birds": 203,
  "total_users": 1248,
  "total_predictions": 18743,
  "recognized_count": 17204,
  "accuracy": 91.8
}
```

---

## Error Responses

All errors follow a consistent format:

```json
{
  "detail": "Human-readable error message"
}
```

| Status Code | Meaning |
|-------------|---------|
| `400` | Bad request / validation error |
| `401` | Not authenticated |
| `403` | Forbidden (insufficient permissions) |
| `404` | Resource not found |
| `409` | Conflict (e.g., duplicate email) |
| `413` | File too large |
| `415` | Unsupported media type |
| `422` | Unprocessable entity (audio processing failed) |
| `500` | Internal server error |

---

## Rate Limiting

In production, implement rate limiting via a reverse proxy (nginx) or middleware:

- Auth endpoints: 10 req/min per IP
- Predict endpoint: 20 req/min per user
- Birds list: 60 req/min per IP

---

## Webhook / Async (Future)

For long audio files, consider an async prediction flow:

```
POST /predict/async  →  { "job_id": "abc123" }
GET  /predict/job/abc123  →  { "status": "processing"|"done"|"failed", "result": {...} }
```
