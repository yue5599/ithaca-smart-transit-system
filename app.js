// API Configuration
const API_CONFIG = {
    baseURL: 'http://localhost:3000/api', // Backend API base URL
    endpoints: {
        // Bus routes and stops
        routes: '/routes',
        stops: '/stops',
        routeDetails: (routeId) => `/routes/${routeId}`,
        
        // Real-time bus tracking
        busLocations: '/buses/locations',
        busStatus: (busId) => `/buses/${busId}/status`,
        
        // Passenger data
        passengerLoad: '/passengers/load',
        occupancy: (routeId) => `/occupancy/${routeId}`,
        
        // Predictions and scheduling
        predictions: '/predictions',
        schedule: '/schedule',
        dynamicSchedule: '/schedule/dynamic',
        
        // User features
        alternativeRoutes: '/routes/alternatives',
        crowdingLevel: (routeId) => `/crowding/${routeId}`,
        
        // Historical data
        historicalData: '/data/historical',
        events: '/events',
        weather: '/weather',
        
        // Trip planning
        planTrip: '/trips/plan',
        myTrips: '/trips/my',
        
        // Feedback
        submitFeedback: '/feedback'
    }
};

// API Helper Functions
class TransitAPI {
    constructor(baseURL) {
        this.baseURL = baseURL;
    }

    async request(endpoint, options = {}) {
        try {
            const response = await fetch(`${this.baseURL}${endpoint}`, {
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                ...options
            });
            
            if (!response.ok) {
                throw new Error(`API Error: ${response.status} ${response.statusText}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('API Request failed:', error);
            throw error;
        }
    }

    // Get all bus routes
    async getRoutes() {
        return this.request(API_CONFIG.endpoints.routes);
    }

    // Get all bus stops
    async getStops() {
        return this.request(API_CONFIG.endpoints.stops);
    }

    // Get real-time bus locations
    async getBusLocations() {
        return this.request(API_CONFIG.endpoints.busLocations);
    }

    // Get real-time bus data from TCAT API
    async getRealtimeBusData() {
        try {
            const response = await fetch(REALTIME_API_URL);
            if (!response.ok) {
                throw new Error(`Failed to fetch real-time data: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Error fetching real-time bus data:', error);
            return [];
        }
    }

    // Plan a trip
    async planTrip(origin, destination) {
        return this.request(API_CONFIG.endpoints.planTrip, {
            method: 'POST',
            body: JSON.stringify({ origin, destination })
        });
    }

    // Get my trips
    async getMyTrips() {
        return this.request(API_CONFIG.endpoints.myTrips);
    }

    // Get alternative routes
    async getAlternativeRoutes(origin, destination) {
        return this.request(`${API_CONFIG.endpoints.alternativeRoutes}?origin=${origin}&destination=${destination}`);
    }

    // Get weather information
    async getWeather() {
        return this.request(API_CONFIG.endpoints.weather);
    }

    // Submit feedback
    async submitFeedback(feedbackData) {
        return this.request(API_CONFIG.endpoints.submitFeedback, {
            method: 'POST',
            body: JSON.stringify(feedbackData)
        });
    }
}

// Initialize API instance
const transitAPI = new TransitAPI(API_CONFIG.baseURL);

// Initialize Interactive Map
let map;
let busMarkers = [];
let routeLayers = [];

// TCAT Service Area Coordinates (Ithaca, NY)
const ITHACA_CENTER = [42.4440, -76.5019];

// GTFS routes data (loaded from routes-data.json)
let gtfsRoutes = [];
let routesDataLoaded = false;

// My Trips management
let myTrips = []; // Array of {routeId, routeName, origin, destination, originStop, destStop, addedAt}

// Real-time bus data
const REALTIME_API_URL = 'https://realtimetcatbus.availtec.com/InfoPoint/rest/Vehicles/GetAllVehicles';
let realtimeBusData = [];
let realtimeUpdateInterval = null;

// Sample bus locations (replace with real-time API data)
const sampleBusLocations = [
    { id: 'bus1', route: '10', position: [42.4460, -76.4990], occupancy: 65 },
    { id: 'bus2', route: '11', position: [42.4420, -76.5120], occupancy: 45 },
    { id: 'bus3', route: '13', position: [42.4500, -76.5000], occupancy: 80 },
    { id: 'bus4', route: '15', position: [42.4400, -76.5070], occupancy: 30 }
];

// Initialize Map
function initMap() {
    // Create map centered on Ithaca
    map = L.map('map').setView(ITHACA_CENTER, 13);

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
    }).addTo(map);

    // Add route lines
    addRoutesToMap();
    
    // Add bus markers
    addBusMarkers();
}

// Add bus routes to map
function addRoutesToMap() {
    if (gtfsRoutes.length === 0) {
        console.log('No routes data available yet');
        return;
    }

    gtfsRoutes.forEach(route => {
        if (!route.stops || route.stops.length === 0) {
            return;
        }

        // Create coordinates from stops
        const coordinates = route.stops.map(stop => [stop.lat, stop.lng]);
        
        const polyline = L.polyline(coordinates, {
            color: route.color,
            weight: 4,
            opacity: 0.7
        }).addTo(map);

        // Add popup with route info
        const stopCount = route.stops.length;
        const firstStop = route.stops[0]?.name || 'Unknown';
        const lastStop = route.stops[route.stops.length - 1]?.name || 'Unknown';
        
        polyline.bindPopup(`
            <strong>Route ${route.shortName}</strong><br>
            ${route.longName || ''}<br>
            ${firstStop} ↔ ${lastStop}<br>
            ${stopCount} stops
        `);

        routeLayers.push(polyline);
    });
}

// Add bus markers to map
function addBusMarkers() {
    // Clear existing markers
    busMarkers.forEach(marker => map.removeLayer(marker));
    busMarkers = [];

    sampleBusLocations.forEach(bus => {
        // Determine marker color based on occupancy
        let markerColor = '#27ae60'; // Green for low occupancy
        if (bus.occupancy > 80) markerColor = '#e74c3c'; // Red for high occupancy
        else if (bus.occupancy > 60) markerColor = '#f39c12'; // Orange for medium-high occupancy

        // Create custom bus icon
        const busIcon = L.divIcon({
            className: 'bus-marker',
            html: `<div style="background-color: ${markerColor}; width: 20px; height: 20px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
            iconSize: [20, 20],
            iconAnchor: [10, 10]
        });

        const marker = L.marker(bus.position, { icon: busIcon }).addTo(map);
        
        marker.bindPopup(`
            <strong>Bus ${bus.id}</strong><br>
            Route: ${bus.route}<br>
            Occupancy: ${bus.occupancy}%<br>
            Click for real-time status
        `);

        busMarkers.push(marker);
    });
}

// Helper function to find routes that pass through a location
function findRoutesForLocation(locationName, gtfsRoutes) {
    if (!locationName || !gtfsRoutes || gtfsRoutes.length === 0) {
        return [];
    }
    
    const locationLower = locationName.toLowerCase();
    const matchingRoutes = [];
    
    gtfsRoutes.forEach(route => {
        const matchingStops = route.stops.filter(stop => 
            stop.name.toLowerCase().includes(locationLower) ||
            locationLower.includes(stop.name.toLowerCase().split(' ')[0])
        );
        
        if (matchingStops.length > 0) {
            matchingRoutes.push({
                route: route,
                matchingStops: matchingStops
            });
        }
    });
    
    return matchingRoutes;
}

// Trip Planning Form Handler
document.getElementById('tripForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const origin = document.getElementById('origin').value;
    const destination = document.getElementById('destination').value;
    const resultsDiv = document.getElementById('routeResults');
    
    if (!origin || !destination) {
        alert('Please enter both origin and destination');
        return;
    }
    
    // Wait for GTFS data to load if not already loaded
    if (!routesDataLoaded || gtfsRoutes.length === 0) {
        await loadGTFSRoutes();
    }
    
    // Find routes that pass through origin and destination
    const originRoutes = findRoutesForLocation(origin, gtfsRoutes);
    const destRoutes = findRoutesForLocation(destination, gtfsRoutes);
    
    // Find routes that serve both origin and destination
    const directRoutes = [];
    const transferRoutes = [];
    
    originRoutes.forEach(originRouteData => {
        const routeId = originRouteData.route.id;
        const destRouteData = destRoutes.find(dr => dr.route.id === routeId);
        
        if (destRouteData) {
            // Direct route found
            const route = originRouteData.route;
            const originStop = originRouteData.matchingStops[0];
            const destStop = destRouteData.matchingStops[0];
            
            // Calculate approximate duration based on stops
            const originIndex = route.stops.findIndex(s => s.id === originStop.id);
            const destIndex = route.stops.findIndex(s => s.id === destStop.id);
            const stopDiff = Math.abs(destIndex - originIndex);
            const estimatedDuration = Math.max(10, stopDiff * 2); // ~2 minutes per stop
            
            directRoutes.push({
                routeId: route.shortName,
                routeName: route.longName || `Route ${route.shortName}`,
                duration: estimatedDuration,
                transfers: 0,
                crowdingLevel: stopDiff > 15 ? 'high' : stopDiff > 8 ? 'moderate' : 'low',
                route: route,
                originStop: originStop,
                destStop: destStop
            });
        }
    });
    
    // If no direct routes, find transfer options
    if (directRoutes.length === 0) {
        originRoutes.forEach(originRouteData => {
            destRoutes.forEach(destRouteData => {
                if (originRouteData.route.id !== destRouteData.route.id) {
                    transferRoutes.push({
                        routeId: `${originRouteData.route.shortName} → ${destRouteData.route.shortName}`,
                        routeName: `Transfer: ${originRouteData.route.shortName} to ${destRouteData.route.shortName}`,
                        duration: 30, // Estimated with transfer
                        transfers: 1,
                        crowdingLevel: 'moderate',
                        routes: [originRouteData.route, destRouteData.route]
                    });
                }
            });
        });
    }
    
    // Combine and sort results
    const allRoutes = [...directRoutes, ...transferRoutes.slice(0, 3)]
        .sort((a, b) => a.duration - b.duration);
    
    // Display results
    resultsDiv.innerHTML = '';
    
    if (allRoutes.length === 0) {
        resultsDiv.innerHTML = '<p>No routes found. Please try different location names or check the available stops on the map.</p>';
        resultsDiv.classList.add('show');
        return;
    }
    
    allRoutes.forEach((routeOption, index) => {
            const routeDiv = document.createElement('div');
            routeDiv.className = 'route-result-item';
        
        // Check if this route is already in My Trips
        const routeId = routeOption.routeId.split(' → ')[0];
        const isInMyTrips = myTrips.some(trip => trip.routeId === routeId && 
            trip.origin === origin && trip.destination === destination);
        
            routeDiv.innerHTML = `
                <h4>Route Option ${index + 1}</h4>
            <p><strong>Route:</strong> ${routeOption.routeId}</p>
            <p><strong>Route Name:</strong> ${routeOption.routeName}</p>
            <p><strong>Estimated Duration:</strong> ${routeOption.duration} minutes</p>
            <p><strong>Transfers:</strong> ${routeOption.transfers}</p>
            <p><strong>Crowding Level:</strong> ${routeOption.crowdingLevel}</p>
            ${routeOption.originStop ? `<p><strong>From:</strong> ${routeOption.originStop.name}</p>` : ''}
            ${routeOption.destStop ? `<p><strong>To:</strong> ${routeOption.destStop.name}</p>` : ''}
            <button class="btn-add-to-trips" data-route-id="${routeId}" 
                    data-route-name="${routeOption.routeName}" 
                    data-origin="${origin}" 
                    data-destination="${destination}"
                    ${isInMyTrips ? 'disabled style="opacity: 0.5;"' : ''}>
                ${isInMyTrips ? '✓ Already in My Trips' : '+ Add to My Trips'}
            </button>
        `;
        
        // Add click handler for the button
        const addButton = routeDiv.querySelector('.btn-add-to-trips');
        if (addButton && !isInMyTrips) {
            addButton.addEventListener('click', function(e) {
                e.stopPropagation();
                addToMyTrips({
                    routeId: routeId,
                    routeName: routeOption.routeName,
                    origin: origin,
                    destination: destination,
                    originStop: routeOption.originStop,
                    destStop: routeOption.destStop,
                    route: routeOption.route
                });
                // Update button state
                addButton.disabled = true;
                addButton.style.opacity = '0.5';
                addButton.textContent = '✓ Added to My Trips';
            });
        }
        
            resultsDiv.appendChild(routeDiv);
        });
        
        resultsDiv.classList.add('show');
});

// Feedback Form Handler
document.getElementById('feedbackForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const feedbackData = {
        departed: formData.get('departed'),
        onTime: formData.get('onTime'),
        timestamp: new Date().toISOString()
    };
    
    try {
        await transitAPI.submitFeedback(feedbackData);
        alert('Thank you for your feedback!');
        e.target.reset();
    } catch (error) {
        console.log('Feedback submission failed, showing confirmation anyway');
        alert('Thank you for your feedback!');
        e.target.reset();
    }
});

// Load personal trips on page load
async function loadPersonalTrips() {
    try {
        const trips = await transitAPI.getMyTrips();
        // Update personal trips section with real data
        console.log('Personal trips loaded:', trips);
    } catch (error) {
        console.log('Using sample data for personal trips');
        // Sample data is already in HTML
    }
}

// Load weather information on page load
async function loadWeather() {
    try {
        const weather = await transitAPI.getWeather();
        // Update weather section with real data
        console.log('Weather data loaded:', weather);
    } catch (error) {
        console.log('Using sample weather data');
        // Sample data is already in HTML
    }
}

// Update real-time bus data
async function updateRealtimeBusData() {
    try {
        const data = await transitAPI.getRealtimeBusData();
        realtimeBusData = data || [];
        console.log(`Updated real-time data: ${realtimeBusData.length} buses`);
        
        // Update displays
        updateMyTripsDisplay();
        updateBusInformationPanel();
        updateMapWithMyTrips();
    } catch (error) {
        console.error('Error updating real-time bus data:', error);
    }
}

// Update map with My Trips routes and real-time bus positions
function updateMapWithMyTrips() {
    if (!map) return;
    
    // Clear existing route layers and bus markers
    routeLayers.forEach(layer => map.removeLayer(layer));
    routeLayers = [];
    busMarkers.forEach(marker => map.removeLayer(marker));
    busMarkers = [];
    
    if (myTrips.length === 0) {
        // If no trips, show all routes
        addRoutesToMap();
        return;
    }
    
    // Get unique route IDs from My Trips
    const myTripRouteIds = [...new Set(myTrips.map(trip => trip.routeId))];
    
    // Add routes from My Trips
    gtfsRoutes.forEach(route => {
        if (myTripRouteIds.includes(route.shortName)) {
            if (route.stops && route.stops.length > 0) {
                const coordinates = route.stops.map(stop => [stop.lat, stop.lng]);
                const polyline = L.polyline(coordinates, {
                    color: route.color || '#3498db',
                    weight: 4,
                    opacity: 0.7
                }).addTo(map);
                
                const firstStop = route.stops[0]?.name || 'Unknown';
                const lastStop = route.stops[route.stops.length - 1]?.name || 'Unknown';
                
                polyline.bindPopup(`
                    <strong>Route ${route.shortName}</strong><br>
                    ${firstStop} ↔ ${lastStop}
                `);
                
                routeLayers.push(polyline);
            }
        }
    });
    
    // Add real-time bus markers for My Trips routes
    myTripRouteIds.forEach(routeId => {
        const routeBuses = realtimeBusData.filter(bus => 
            bus.RouteId && parseInt(bus.RouteId) === parseInt(routeId)
        );
        
        routeBuses.forEach(bus => {
            if (bus.Latitude && bus.Longitude) {
                // Determine marker color based on status
                let markerColor = '#27ae60'; // Green for on time
                if (bus.DisplayStatus === 'Late') {
                    markerColor = '#e74c3c'; // Red for late
                } else if (bus.OpStatus === 'TRIP START') {
                    markerColor = '#3498db'; // Blue for starting
                }
                
                const busIcon = L.divIcon({
                    className: 'bus-marker',
                    html: `<div style="background-color: ${markerColor}; width: 20px; height: 20px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
                    iconSize: [20, 20],
                    iconAnchor: [10, 10]
                });
                
                const marker = L.marker([bus.Latitude, bus.Longitude], { icon: busIcon }).addTo(map);
                
                const occupancy = bus.OccupancyStatusReportLabel || 'Unknown';
                const status = bus.DisplayStatus || bus.OpStatus || 'Active';
                const deviation = bus.Deviation ? `${bus.Deviation} min` : '';
                
                marker.bindPopup(`
                    <strong>Route ${routeId} - Bus ${bus.Name || bus.VehicleId}</strong><br>
                    Status: ${status} ${deviation}<br>
                    Occupancy: ${occupancy}<br>
                    Speed: ${bus.Speed || 0} mph<br>
                    Last Stop: ${bus.LastStop || 'Unknown'}
                `);
                
                busMarkers.push(marker);
            }
        });
    });
}

// Update bus locations in real-time (polling)
function updateBusLocations() {
    updateRealtimeBusData();
}

// Load GTFS routes data
async function loadGTFSRoutes() {
    const busRoutesList = document.querySelector('.bus-routes-list');
    if (busRoutesList) {
        busRoutesList.innerHTML = '<div class="loading-message">Loading bus routes from GTFS data...</div>';
    }
    
    try {
        console.log('Loading GTFS routes data...');
        const response = await fetch('routes-data.json');
        if (!response.ok) {
            throw new Error(`Failed to load routes data: ${response.status} ${response.statusText}`);
        }
        const data = await response.json();
        console.log('GTFS data loaded:', data);
        
        if (data.success && data.routes && data.routes.length > 0) {
            gtfsRoutes = data.routes;
            routesDataLoaded = true;
            console.log(`✅ Loaded ${gtfsRoutes.length} routes from GTFS data`);
            console.log('Route numbers:', gtfsRoutes.map(r => r.shortName).join(', '));
            
            // Update map with real routes
            if (map) {
                // Clear existing routes
                routeLayers.forEach(layer => map.removeLayer(layer));
                routeLayers = [];
                addRoutesToMap();
            }
            
            // Update bus information panel
            updateBusInformationPanel();
        } else {
            throw new Error('Invalid data format or empty routes');
        }
    } catch (error) {
        console.error('❌ Error loading GTFS routes:', error);
        if (busRoutesList) {
            busRoutesList.innerHTML = `
                <div class="error-message" style="padding: 20px; color: #e74c3c;">
                    <strong>Error loading bus routes:</strong><br>
                    ${error.message}<br>
                    <small>Please refresh the page or check the browser console for details.</small>
                </div>
            `;
        }
    }
}

// Add trip to My Trips
function addToMyTrips(tripData) {
    // Check if already exists
    const exists = myTrips.some(trip => 
        trip.routeId === tripData.routeId && 
        trip.origin === tripData.origin && 
        trip.destination === tripData.destination
    );
    
    if (!exists) {
        myTrips.push({
            routeId: tripData.routeId,
            routeName: tripData.routeName,
            origin: tripData.origin,
            destination: tripData.destination,
            originStop: tripData.originStop,
            destStop: tripData.destStop,
            route: tripData.route,
            addedAt: new Date().toISOString()
        });
        
        // Save to localStorage
        localStorage.setItem('myTrips', JSON.stringify(myTrips));
        
        // Update displays
        updateMyTripsDisplay();
        updateBusInformationPanel();
        updateMapWithMyTrips();
        
        console.log('Trip added to My Trips:', tripData.routeId);
    }
}

// Remove trip from My Trips
function removeFromMyTrips(routeId, origin, destination) {
    myTrips = myTrips.filter(trip => 
        !(trip.routeId === routeId && trip.origin === origin && trip.destination === destination)
    );
    
    // Save to localStorage
    localStorage.setItem('myTrips', JSON.stringify(myTrips));
    
    // Update displays
    updateMyTripsDisplay();
    updateBusInformationPanel();
    updateMapWithMyTrips();
    
    console.log('Trip removed from My Trips:', routeId);
}

// Load My Trips from localStorage
function loadMyTrips() {
    const saved = localStorage.getItem('myTrips');
    if (saved) {
        try {
            myTrips = JSON.parse(saved);
            updateMyTripsDisplay();
            updateBusInformationPanel();
            updateMapWithMyTrips();
        } catch (e) {
            console.error('Error loading My Trips:', e);
            myTrips = [];
        }
    }
}

// Update My Trips display
function updateMyTripsDisplay() {
    const personalTripsDiv = document.getElementById('personalTrips');
    if (!personalTripsDiv) return;
    
    personalTripsDiv.innerHTML = '';
    
    if (myTrips.length === 0) {
        personalTripsDiv.innerHTML = '<p style="color: #7f8c8d; text-align: center; padding: 20px;">No trips added yet. Add routes from Trip Planning above.</p>';
        return;
    }
    
    myTrips.forEach((trip, index) => {
        const tripItem = document.createElement('div');
        tripItem.className = 'trip-item';
        
        // Get real-time status for this route
        const routeRealtimeData = realtimeBusData.filter(bus => 
            bus.RouteId && parseInt(bus.RouteId) === parseInt(trip.routeId)
        );
        
        let status = 'On Time';
        let statusClass = 'status-on-time';
        let alert = '';
        
        if (routeRealtimeData.length > 0) {
            const lateBuses = routeRealtimeData.filter(bus => bus.DisplayStatus === 'Late');
            if (lateBuses.length > 0) {
                const maxDeviation = Math.max(...lateBuses.map(bus => bus.Deviation || 0));
                status = `Delayed ${maxDeviation} min`;
                statusClass = 'status-delayed';
                alert = `<span class="alert-delay">⚠️ Delay detected on this route</span>`;
            }
        }
        
        tripItem.innerHTML = `
            <div class="trip-header">
                <span class="trip-route">Route ${trip.routeId}</span>
                <span class="trip-status ${statusClass}">${status}</span>
                <button class="btn-remove-trip" data-index="${index}" title="Remove from My Trips">
                    🗑️
                </button>
            </div>
            <div class="trip-details">
                <p><strong>From:</strong> ${trip.originStop?.name || trip.origin}</p>
                <p><strong>To:</strong> ${trip.destStop?.name || trip.destination}</p>
                <p><strong>Route Name:</strong> ${trip.routeName}</p>
            </div>
            ${alert ? `<div class="trip-alerts">${alert}</div>` : ''}
        `;
        
        // Add remove button handler
        const removeBtn = tripItem.querySelector('.btn-remove-trip');
        if (removeBtn) {
            removeBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                removeFromMyTrips(trip.routeId, trip.origin, trip.destination);
            });
        }
        
        personalTripsDiv.appendChild(tripItem);
    });
}

// Update Bus Information Panel to show only My Trips routes
function updateBusInformationPanel() {
    const busRoutesList = document.querySelector('.bus-routes-list');
    if (!busRoutesList) {
        console.error('❌ bus-routes-list element not found');
        return;
    }
    
    if (gtfsRoutes.length === 0) {
        console.error('❌ No GTFS routes data available');
        busRoutesList.innerHTML = '<div class="error-message">No route data available</div>';
        return;
    }

    // Clear existing content
    busRoutesList.innerHTML = '';

    // If no trips in My Trips, show message
    if (myTrips.length === 0) {
        busRoutesList.innerHTML = '<div style="padding: 20px; text-align: center; color: #7f8c8d;">Add routes from Trip Planning to see real-time information here.</div>';
        return;
    }

    // Get unique route IDs from My Trips
    const myTripRouteIds = [...new Set(myTrips.map(trip => trip.routeId))];
    
    // Filter routes to show only those in My Trips
    const routesToShow = gtfsRoutes.filter(route => 
        myTripRouteIds.includes(route.shortName)
    ).sort((a, b) => {
        const numA = parseInt(a.shortName) || 999;
        const numB = parseInt(b.shortName) || 999;
        return numA - numB;
    });

    console.log(`Updating bus information panel with ${routesToShow.length} routes from My Trips`);
    
    routesToShow.forEach(route => {
        // Get real-time data for this route
        const routeRealtimeData = realtimeBusData.filter(bus => 
            bus.RouteId && parseInt(bus.RouteId) === parseInt(route.shortName)
        );
        
        // Calculate active buses count
        const activeBuses = routeRealtimeData.length;
        const routeItem = document.createElement('div');
        routeItem.className = 'bus-route-item';
        
        // Get route direction from first and last stops
        const firstStop = route.stops[0]?.name || 'Unknown';
        const lastStop = route.stops[route.stops.length - 1]?.name || 'Unknown';
        const stopCount = route.stops.length;
        const tripCount = route.tripCount || route.trips?.length || 0;
        
        // Helper function to format time
        function formatTime(timeStr) {
            if (!timeStr) return '';
            const [hours, minutes] = timeStr.split(':');
            let hour24 = parseInt(hours);
            const mins = minutes || '00';
            
            // Handle 24:xx:xx format (next day)
            if (hour24 >= 24) {
                hour24 = hour24 - 24;
            }
            
            if (hour24 === 0) {
                return `12:${mins} AM`;
            } else if (hour24 < 12) {
                return `${hour24}:${mins} AM`;
            } else if (hour24 === 12) {
                return `12:${mins} PM`;
            } else {
                return `${hour24 - 12}:${mins} PM`;
            }
        }
        
        // Get time information from route data (optimized structure)
        let firstTripTime = '';
        let lastTripTime = '';
        if (route.firstTripTime) {
            firstTripTime = formatTime(route.firstTripTime);
        }
        if (route.lastTripTime) {
            lastTripTime = formatTime(route.lastTripTime);
        }
        
        // Generate bus badges from real-time data
        let busBadges = '';
        if (routeRealtimeData.length > 0) {
            busBadges = routeRealtimeData.slice(0, 6).map(bus => {
                const status = bus.DisplayStatus || 'Active';
                const occupancy = bus.OccupancyStatusReportLabel || 'Unknown';
                return `<span class="bus-badge" title="Vehicle ${bus.Name || bus.VehicleId}: ${status}, ${occupancy}">${route.shortName}-${bus.Name || bus.VehicleId}</span>`;
            }).join(' ');
        } else {
            const fallbackBusCount = Math.max(1, Math.min(6, Math.ceil(tripCount / 50)));
            busBadges = Array.from({ length: fallbackBusCount }, (_, i) => 
                `<span class="bus-badge">${route.shortName}-${String(i + 1).padStart(2, '0')}</span>`
            ).join(' ');
        }
        
        // Get status from real-time data
        const hasLateBuses = routeRealtimeData.some(bus => bus.DisplayStatus === 'Late');
        const statusText = hasLateBuses ? 'Some Delays' : 'Active';
        const statusClass = hasLateBuses ? 'status-delayed' : 'status-active';
        
        routeItem.innerHTML = `
            <div class="route-header">
                <span class="route-number">Route ${route.shortName}</span>
                <span class="route-status ${statusClass}">${statusText}</span>
            </div>
            <div class="route-info">
                <p><strong>Direction:</strong> ${firstStop} ↔ ${lastStop}</p>
                <p><strong>Total Stops:</strong> ${stopCount}</p>
                <p><strong>Active Buses:</strong> ${activeBuses}</p>
                ${firstTripTime ? `<p><strong>First Trip:</strong> ${firstTripTime}</p>` : ''}
                ${lastTripTime ? `<p><strong>Last Trip:</strong> ${lastTripTime}</p>` : ''}
                ${route.longName ? `<p><strong>Route Name:</strong> ${route.longName}</p>` : ''}
            </div>
            <div class="route-buses">
                ${busBadges}
            </div>
        `;
        
        busRoutesList.appendChild(routeItem);
    });
    
    console.log('✅ Bus information panel updated successfully');
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    initMap();
    
    // Load My Trips from localStorage
    loadMyTrips();
    
    // Load GTFS routes data
    loadGTFSRoutes();
    
    // Load weather information
    loadWeather();
    
    // Initial real-time data update
    updateRealtimeBusData();
    
    // Update real-time bus data every 30 seconds
    realtimeUpdateInterval = setInterval(updateRealtimeBusData, 30000);
    
    console.log('Transit API endpoints available at:', API_CONFIG.baseURL);
    console.log('Real-time data will update every 30 seconds');
});

// Export API for use in other scripts if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { TransitAPI, API_CONFIG };
}
