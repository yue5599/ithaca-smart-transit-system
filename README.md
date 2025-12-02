# Ithaca Public Smart Transit Optimization

A web application for optimizing public transit in Ithaca, NY (TCAT system).

**GitHub Repository:** [https://github.com/yue5599/ithaca-smart-transit-system](https://github.com/yue5599/ithaca-smart-transit-system)

## Features

- Interactive map showing bus routes and real-time locations
- Trip planning with route suggestions
- Personal trip tracking with delays and weather alerts
- Real-time weather information with warnings
- Real-time bus information for all routes
- User feedback system

## Quick Start

Simply open `index.html` in your web browser.

**Note**: The website now uses real GTFS data from TCAT. The data is processed and stored in `routes-data.json`. To update the data, run:

```bash
python3 process_gtfs.py
```

See `GTFS_INTEGRATION.md` for detailed information about GTFS data integration.

## Deployment

See `DEPLOYMENT.md` for deployment instructions.

## API Configuration

The application expects a backend API at `http://localhost:3000/api`. See `API_DOCUMENTATION.md` for API details.

## Files Structure

```
ithaca-transit-project/
├── index.html              # Main page
├── bus-info.html          # Bus route details page
├── styles.css             # Stylesheet
├── app.js                 # JavaScript functionality
├── API_DOCUMENTATION.md   # Backend API documentation
└── README.md              # This file
```


