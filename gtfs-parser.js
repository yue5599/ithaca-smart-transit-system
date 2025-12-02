const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync');
const fetch = require('node-fetch');
const AdmZip = require('adm-zip');

const GTFS_URL = 'https://s3.amazonaws.com/tcat-gtfs/tcat-ny-us.zip';
const GTFS_DIR = path.join(__dirname, 'gtfs-data');
const GTFS_ZIP_PATH = path.join(__dirname, 'gtfs-data.zip');

// Ensure GTFS directory exists
if (!fs.existsSync(GTFS_DIR)) {
    fs.mkdirSync(GTFS_DIR, { recursive: true });
}

/**
 * Download GTFS data from URL
 */
async function downloadGTFS() {
    console.log('Downloading GTFS data...');
    try {
        const response = await fetch(GTFS_URL);
        if (!response.ok) {
            throw new Error(`Failed to download GTFS: ${response.statusText}`);
        }
        const buffer = await response.buffer();
        fs.writeFileSync(GTFS_ZIP_PATH, buffer);
        console.log('GTFS data downloaded successfully');
        return true;
    } catch (error) {
        console.error('Error downloading GTFS:', error);
        return false;
    }
}

/**
 * Extract GTFS zip file
 */
function extractGTFS() {
    console.log('Extracting GTFS data...');
    try {
        const zip = new AdmZip(GTFS_ZIP_PATH);
        zip.extractAllTo(GTFS_DIR, true);
        console.log('GTFS data extracted successfully');
        return true;
    } catch (error) {
        console.error('Error extracting GTFS:', error);
        return false;
    }
}

/**
 * Parse CSV file from GTFS directory
 */
function parseCSV(filename) {
    const filePath = path.join(GTFS_DIR, filename);
    if (!fs.existsSync(filePath)) {
        console.warn(`File not found: ${filename}`);
        return [];
    }
    
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const records = parse(fileContent, {
        columns: true,
        skip_empty_lines: true,
        trim: true
    });
    return records;
}

/**
 * Load and parse all GTFS data
 */
async function loadGTFSData() {
    // Check if data already exists
    const routesFile = path.join(GTFS_DIR, 'routes.txt');
    
    if (!fs.existsSync(routesFile)) {
        console.log('GTFS data not found locally, downloading...');
        const downloaded = await downloadGTFS();
        if (!downloaded) {
            throw new Error('Failed to download GTFS data');
        }
        extractGTFS();
    }
    
    console.log('Loading GTFS data...');
    
    const routes = parseCSV('routes.txt');
    const trips = parseCSV('trips.txt');
    const stopTimes = parseCSV('stop_times.txt');
    const stops = parseCSV('stops.txt');
    
    console.log(`Loaded ${routes.length} routes, ${trips.length} trips, ${stopTimes.length} stop times, ${stops.length} stops`);
    
    return { routes, trips, stopTimes, stops };
}

/**
 * Process GTFS data to get routes with their stops
 * This follows the logic:
 * 1. Get all route_id from routes.txt
 * 2. Find all trip_id for each route from trips.txt
 * 3. Join with stop_times.txt (sorted by trip_id + stop_sequence)
 * 4. Replace stop_id with stop details from stops.txt
 */
function processRoutesWithStops(gtfsData) {
    const { routes, trips, stopTimes, stops } = gtfsData;
    
    // Create lookup maps for faster access
    const stopsMap = new Map();
    stops.forEach(stop => {
        stopsMap.set(stop.stop_id, {
            id: stop.stop_id,
            name: stop.stop_name,
            lat: parseFloat(stop.stop_lat),
            lng: parseFloat(stop.stop_lon),
            code: stop.stop_code || null
        });
    });
    
    const tripsByRoute = new Map();
    trips.forEach(trip => {
        const routeId = trip.route_id;
        if (!tripsByRoute.has(routeId)) {
            tripsByRoute.set(routeId, []);
        }
        tripsByRoute.get(routeId).push(trip.trip_id);
    });
    
    // Group stop_times by trip_id
    const stopTimesByTrip = new Map();
    stopTimes.forEach(st => {
        const tripId = st.trip_id;
        if (!stopTimesByTrip.has(tripId)) {
            stopTimesByTrip.set(tripId, []);
        }
        stopTimesByTrip.get(tripId).push({
            stopId: st.stop_id,
            stopSequence: parseInt(st.stop_sequence),
            arrivalTime: st.arrival_time,
            departureTime: st.departure_time
        });
    });
    
    // Process each route
    const routesWithStops = routes.map(route => {
        const routeId = route.route_id;
        const routeTrips = tripsByRoute.get(routeId) || [];
        
        // Get all unique stops for this route (from all trips)
        const routeStopsMap = new Map();
        
        routeTrips.forEach(tripId => {
            const tripStopTimes = stopTimesByTrip.get(tripId) || [];
            // Sort by stop_sequence
            tripStopTimes.sort((a, b) => a.stopSequence - b.stopSequence);
            
            tripStopTimes.forEach(st => {
                const stopInfo = stopsMap.get(st.stopId);
                if (stopInfo && !routeStopsMap.has(st.stopId)) {
                    routeStopsMap.set(st.stopId, {
                        ...stopInfo,
                        sequence: st.stopSequence,
                        arrivalTime: st.arrivalTime,
                        departureTime: st.departureTime
                    });
                }
            });
        });
        
        // Convert to array and sort by sequence
        const routeStops = Array.from(routeStopsMap.values())
            .sort((a, b) => a.sequence - b.sequence)
            .map(stop => ({
                id: stop.id,
                name: stop.name,
                lat: stop.lat,
                lng: stop.lng,
                code: stop.code
            }));
        
        return {
            id: routeId,
            shortName: route.route_short_name || routeId,
            longName: route.route_long_name || '',
            type: parseInt(route.route_type) || 3, // 3 = bus
            color: route.route_color ? `#${route.route_color}` : '#3498db',
            stops: routeStops
        };
    });
    
    return routesWithStops;
}

/**
 * Get all routes with stops
 */
async function getAllRoutesWithStops() {
    const gtfsData = await loadGTFSData();
    return processRoutesWithStops(gtfsData);
}

/**
 * Get a specific route with its stops
 */
async function getRouteWithStops(routeId) {
    const allRoutes = await getAllRoutesWithStops();
    return allRoutes.find(route => route.id === routeId || route.shortName === routeId);
}

module.exports = {
    loadGTFSData,
    getAllRoutesWithStops,
    getRouteWithStops,
    processRoutesWithStops
};

