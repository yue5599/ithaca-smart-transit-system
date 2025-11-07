# TCAT Transit API Documentation

This document describes the backend API endpoints that need to be implemented for the Ithaca Public Smart Transit Optimization system.

## Base URL
```
http://localhost:3000/api
```

## API Endpoints

### 1. Routes

#### Get All Routes
```http
GET /api/routes
```

**Response:**
```json
{
  "routes": [
    {
      "id": "10",
      "name": "Route 10",
      "color": "#3498db",
      "stops": [
        {"id": "stop1", "name": "Downtown", "lat": 42.4440, "lng": -76.5019},
        {"id": "stop2", "name": "Cornell Campus", "lat": 42.4500, "lng": -76.4950}
      ]
    }
  ]
}
```

#### Get Route Details
```http
GET /api/routes/:routeId
```

**Response:**
```json
{
  "id": "10",
  "name": "Route 10",
  "schedule": [...],
  "stops": [...],
  "currentStatus": "on-time"
}
```

### 2. Bus Stops

#### Get All Stops
```http
GET /api/stops
```

**Response:**
```json
{
  "stops": [
    {
      "id": "stop1",
      "name": "Downtown Terminal",
      "lat": 42.4440,
      "lng": -76.5019,
      "routes": ["10", "11", "13"]
    }
  ]
}
```

### 3. Real-time Bus Tracking

#### Get Bus Locations
```http
GET /api/buses/locations
```

**Response:**
```json
{
  "buses": [
    {
      "id": "bus1",
      "route": "10",
      "position": {"lat": 42.4460, "lng": -76.4990},
      "occupancy": 65,
      "status": "in-service",
      "nextStop": "stop2",
      "estimatedArrival": "2025-01-15T10:30:00Z"
    }
  ]
}
```

#### Get Bus Status
```http
GET /api/buses/:busId/status
```

**Response:**
```json
{
  "id": "bus1",
  "route": "10",
  "position": {"lat": 42.4460, "lng": -76.4990},
  "occupancy": 65,
  "speed": 25,
  "direction": 180,
  "nextStop": "stop2",
  "estimatedArrival": "2 minutes"
}
```

### 4. Passenger Load & Occupancy

#### Get Passenger Load
```http
GET /api/passengers/load
```

**Response:**
```json
{
  "totalPassengers": 150,
  "byRoute": {
    "10": 45,
    "11": 30,
    "13": 75
  }
}
```

#### Get Route Occupancy
```http
GET /api/occupancy/:routeId
```

**Response:**
```json
{
  "routeId": "10",
  "averageOccupancy": 65,
  "peakOccupancy": 85,
  "currentOccupancy": 70,
  "buses": [
    {"busId": "bus1", "occupancy": 65},
    {"busId": "bus2", "occupancy": 75}
  ]
}
```

### 5. Predictions

#### Get Predictions
```http
GET /api/predictions?routeId=10&stopId=stop1
```

**Response:**
```json
{
  "predictions": [
    {
      "routeId": "10",
      "stopId": "stop1",
      "estimatedArrival": "2025-01-15T10:30:00Z",
      "delay": 2,
      "crowdingLevel": "moderate"
    }
  ]
}
```

### 6. Scheduling

#### Get Schedule
```http
GET /api/schedule?routeId=10&date=2025-01-15
```

**Response:**
```json
{
  "schedule": [
    {
      "time": "08:00",
      "stops": [...]
    }
  ]
}
```

#### Get Dynamic Schedule Suggestions
```http
GET /api/schedule/dynamic
```

**Response:**
```json
{
  "suggestions": [
    {
      "routeId": "10",
      "action": "add-extra-bus",
      "reason": "high-demand",
      "recommendedTime": "17:00"
    }
  ]
}
```

### 7. Alternative Routes

#### Get Alternative Routes
```http
GET /api/routes/alternatives?origin=42.4440,-76.5019&destination=42.4500,-76.4950
```

**Response:**
```json
{
  "alternatives": [
    {
      "routeId": "10",
      "duration": 15,
      "transfers": 0,
      "crowdingLevel": "moderate"
    },
    {
      "routeId": "11",
      "duration": 20,
      "transfers": 1,
      "crowdingLevel": "low"
    }
  ]
}
```

### 8. Crowding Levels

#### Get Crowding Level
```http
GET /api/crowding/:routeId
```

**Response:**
```json
{
  "routeId": "10",
  "crowdingLevel": "moderate",
  "percentage": 65,
  "recommendation": "comfortable",
  "forecast": {
    "nextHour": "high",
    "nextTwoHours": "moderate"
  }
}
```

### 9. Historical Data

#### Get Historical Data
```http
GET /api/data/historical?routeId=10&startDate=2025-01-01&endDate=2025-01-14
```

**Response:**
```json
{
  "data": [
    {
      "date": "2025-01-14",
      "averageDelay": 5,
      "peakOccupancy": 85,
      "ridership": 1200
    }
  ]
}
```

### 10. Events

#### Get Events
```http
GET /api/events
```

**Response:**
```json
{
  "events": [
    {
      "id": "event1",
      "name": "Cornell Graduation",
      "date": "2025-05-25",
      "impact": "high",
      "affectedRoutes": ["10", "11", "13"]
    }
  ]
}
```

### 11. Weather

#### Get Weather Data
```http
GET /api/weather
```

**Response:**
```json
{
  "current": {
    "condition": "snow",
    "temperature": 25,
    "impact": "high"
  },
  "forecast": [
    {
      "date": "2025-01-16",
      "condition": "snow",
      "impact": "high"
    }
  ]
}
```

## Error Responses

All endpoints should return appropriate HTTP status codes:

- `200 OK` - Success
- `400 Bad Request` - Invalid request parameters
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

Error response format:
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Error description"
  }
}
```

## Authentication (Optional)

For future implementation, you may want to add authentication:

```http
Authorization: Bearer <token>
```

## Rate Limiting

Consider implementing rate limiting to prevent abuse:
- Public endpoints: 100 requests per minute
- Authenticated endpoints: 1000 requests per minute

## CORS

Ensure CORS is enabled for frontend access:
```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, PUT, DELETE
Access-Control-Allow-Headers: Content-Type, Authorization
```


