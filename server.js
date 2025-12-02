const express = require('express');
const cors = require('cors');
const { getAllRoutesWithStops, getRouteWithStops } = require('./gtfs-parser');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS for all routes
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'Ithaca Transit API is running' });
});

/**
 * GET /api/routes
 * Get all routes with their stops
 */
app.get('/api/routes', async (req, res) => {
    try {
        const routes = await getAllRoutesWithStops();
        res.json({
            success: true,
            routes: routes,
            count: routes.length
        });
    } catch (error) {
        console.error('Error fetching routes:', error);
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_ERROR',
                message: 'Failed to fetch routes',
                details: error.message
            }
        });
    }
});

/**
 * GET /api/routes/:routeId
 * Get a specific route with its stops
 */
app.get('/api/routes/:routeId', async (req, res) => {
    try {
        const { routeId } = req.params;
        const route = await getRouteWithStops(routeId);
        
        if (!route) {
            return res.status(404).json({
                success: false,
                error: {
                    code: 'NOT_FOUND',
                    message: `Route ${routeId} not found`
                }
            });
        }
        
        res.json({
            success: true,
            route: route
        });
    } catch (error) {
        console.error('Error fetching route:', error);
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_ERROR',
                message: 'Failed to fetch route',
                details: error.message
            }
        });
    }
});

/**
 * GET /api/stops
 * Get all stops
 */
app.get('/api/stops', async (req, res) => {
    try {
        const routes = await getAllRoutesWithStops();
        const stopsMap = new Map();
        
        // Collect all unique stops from all routes
        routes.forEach(route => {
            route.stops.forEach(stop => {
                if (!stopsMap.has(stop.id)) {
                    stopsMap.set(stop.id, {
                        ...stop,
                        routes: []
                    });
                }
                stopsMap.get(stop.id).routes.push(route.id);
            });
        });
        
        const stops = Array.from(stopsMap.values());
        res.json({
            success: true,
            stops: stops,
            count: stops.length
        });
    } catch (error) {
        console.error('Error fetching stops:', error);
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_ERROR',
                message: 'Failed to fetch stops',
                details: error.message
            }
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`🚌 Ithaca Transit API server running on http://localhost:${PORT}`);
    console.log(`📡 API endpoints available at http://localhost:${PORT}/api`);
});

