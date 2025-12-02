# Ithaca Public Smart Transit Optimization

A web application for optimizing public transit in Ithaca, NY (TCAT system).

**🌐 Live Website:** [https://yue5599.github.io/ithaca-smart-transit-system/](https://yue5599.github.io/ithaca-smart-transit-system/)

**📦 GitHub Repository:** [https://github.com/yue5599/ithaca-smart-transit-system](https://github.com/yue5599/ithaca-smart-transit-system)

## Features

- **Interactive Map**: Shows bus routes and real-time bus locations from My Trips
- **Trip Planning**: Smart route recommendations with scrollable results (3 visible at once)
- **My Trips Management**: Add/remove routes, track your personal trips
- **Real-Time Bus Information**: Displays only routes from My Trips with live bus data
- **Real-Time Tracking**: Integrated with TCAT real-time API for live bus positions
- **GTFS Data Integration**: Uses official TCAT GTFS data (25 routes, 633 stops)
- **Weather Information**: Current weather and 3-day forecast
- **User Feedback System**: Submit feedback about your transit experience

## Quick Start

### Online Access
Visit the live website: **https://yue5599.github.io/ithaca-smart-transit-system/**

### Local Development
Simply open `index.html` in your web browser, or run:
```bash
python3 -m http.server 8000
```
Then visit: http://localhost:8000

### Update GTFS Data
The website uses real GTFS data from TCAT. To update the data, run:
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
├── routes-data.json       # GTFS processed data (25 routes)
├── process_gtfs.py        # GTFS data processor
├── API_DOCUMENTATION.md   # Backend API documentation
├── GTFS_INTEGRATION.md    # GTFS data integration guide
├── FEATURE_UPDATE.md      # Latest feature updates
└── README.md              # This file
```

## Recent Updates

- ✅ **GTFS Data Integration**: Real TCAT bus data (25 routes, 633 stops)
- ✅ **My Trips Management**: Add/remove routes, persistent storage
- ✅ **Real-Time Tracking**: Live bus positions from TCAT API
- ✅ **Smart Route Planning**: Intelligent route recommendations
- ✅ **Scrollable Route Options**: View 3 options at once with smooth scrolling
- ✅ **Dynamic Map Display**: Shows only My Trips routes with real-time positions

See `FEATURE_UPDATE.md` for complete update details.


