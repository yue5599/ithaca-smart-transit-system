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

// Sample bus routes data (replace with API data)
const sampleRoutes = [
    {
        id: '10',
        name: 'Route 10',
        color: '#3498db',
        coordinates: [
            [42.4440, -76.5019],
            [42.4500, -76.4950],
            [42.4550, -76.4900],
            [42.4600, -76.4850]
        ]
    },
    {
        id: '11',
        name: 'Route 11',
        color: '#e74c3c',
        coordinates: [
            [42.4440, -76.5019],
            [42.4400, -76.5100],
            [42.4350, -76.5150],
            [42.4300, -76.5200]
        ]
    },
    {
        id: '13',
        name: 'Route 13',
        color: '#27ae60',
        coordinates: [
            [42.4440, -76.5019],
            [42.4480, -76.5000],
            [42.4520, -76.4980],
            [42.4560, -76.4960]
        ]
    },
    {
        id: '15',
        name: 'Route 15',
        color: '#f39c12',
        coordinates: [
            [42.4440, -76.5019],
            [42.4420, -76.5050],
            [42.4400, -76.5080],
            [42.4380, -76.5110]
        ]
    }
];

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
    sampleRoutes.forEach(route => {
        const polyline = L.polyline(route.coordinates, {
            color: route.color,
            weight: 4,
            opacity: 0.7
        }).addTo(map);

        // Add popup with route info
        polyline.bindPopup(`
            <strong>${route.name}</strong><br>
            Click to view schedule and real-time updates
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
    
    try {
        // Call API to get alternative routes
        const routes = await transitAPI.getAlternativeRoutes(origin, destination);
        
        // Display results
        resultsDiv.innerHTML = '';
        routes.alternatives.forEach((route, index) => {
            const routeDiv = document.createElement('div');
            routeDiv.className = 'route-result-item';
            routeDiv.innerHTML = `
                <h4>Route Option ${index + 1}</h4>
                <p><strong>Route:</strong> ${route.routeId}</p>
                <p><strong>Duration:</strong> ${route.duration} minutes</p>
                <p><strong>Transfers:</strong> ${route.transfers}</p>
                <p><strong>Crowding Level:</strong> ${route.crowdingLevel}</p>
            `;
            routeDiv.addEventListener('click', function() {
                // Navigate to bus information page with route details
                window.location.href = `bus-info.html?routeId=${route.routeId}&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}`;
            });
            resultsDiv.appendChild(routeDiv);
        });
        
        resultsDiv.classList.add('show');
    } catch (error) {
        // Fallback to sample data if API is not available
        console.log('Using sample data (API not available)');
        const sampleRoutes = [
            { routeId: '10', duration: 15, transfers: 0, crowdingLevel: 'moderate' },
            { routeId: '11', duration: 20, transfers: 1, crowdingLevel: 'low' },
            { routeId: '13', duration: 18, transfers: 0, crowdingLevel: 'high' }
        ];
        
        resultsDiv.innerHTML = '';
        sampleRoutes.forEach((route, index) => {
            const routeDiv = document.createElement('div');
            routeDiv.className = 'route-result-item';
            routeDiv.innerHTML = `
                <h4>Route Option ${index + 1}</h4>
                <p><strong>Route:</strong> ${route.routeId}</p>
                <p><strong>Duration:</strong> ${route.duration} minutes</p>
                <p><strong>Transfers:</strong> ${route.transfers}</p>
                <p><strong>Crowding Level:</strong> ${route.crowdingLevel}</p>
            `;
            routeDiv.addEventListener('click', function() {
                // Navigate to bus information page
                window.location.href = `bus-info.html?routeId=${route.routeId}&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}`;
            });
            resultsDiv.appendChild(routeDiv);
        });
        
        resultsDiv.classList.add('show');
    }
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

// Update bus locations in real-time (polling)
function updateBusLocations() {
    transitAPI.getBusLocations()
        .then(locations => {
            console.log('Updated bus locations:', locations);
            // Update markers on map with real data
            // addBusMarkers(locations);
        })
        .catch(error => {
            console.log('Using sample bus location data');
        });
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    initMap();
    
    // Load personal trips
    loadPersonalTrips();
    
    // Load weather information
    loadWeather();
    
    // Update bus locations every 30 seconds
    setInterval(updateBusLocations, 30000);
    
    console.log('Transit API endpoints available at:', API_CONFIG.baseURL);
});

// Export API for use in other scripts if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { TransitAPI, API_CONFIG };
}
