#!/usr/bin/env python3
"""
GTFS Data Processor for Ithaca Transit System
Downloads and processes GTFS data to create routes with stops JSON file
"""

import csv
import json
import urllib.request
import ssl
import zipfile
import os
from collections import defaultdict
from pathlib import Path

# Create unverified SSL context for downloading
ssl_context = ssl.create_default_context()
ssl_context.check_hostname = False
ssl_context.verify_mode = ssl.CERT_NONE

GTFS_URL = 'https://s3.amazonaws.com/tcat-gtfs/tcat-ny-us.zip'
GTFS_DIR = Path('gtfs-data')
GTFS_ZIP = 'gtfs-data.zip'
OUTPUT_FILE = 'routes-data.json'

def download_gtfs():
    """Download GTFS data from URL"""
    print('Downloading GTFS data...')
    try:
        with urllib.request.urlopen(GTFS_URL, context=ssl_context) as response:
            with open(GTFS_ZIP, 'wb') as out_file:
                out_file.write(response.read())
        print('✓ GTFS data downloaded successfully')
        return True
    except Exception as e:
        print(f'✗ Error downloading GTFS: {e}')
        return False

def extract_gtfs():
    """Extract GTFS zip file"""
    print('Extracting GTFS data...')
    try:
        with zipfile.ZipFile(GTFS_ZIP, 'r') as zip_ref:
            zip_ref.extractall(GTFS_DIR)
        print('✓ GTFS data extracted successfully')
        return True
    except Exception as e:
        print(f'✗ Error extracting GTFS: {e}')
        return False

def read_csv(filename):
    """Read and parse CSV file from GTFS directory"""
    filepath = GTFS_DIR / filename
    if not filepath.exists():
        print(f'⚠ Warning: {filename} not found')
        return []
    
    records = []
    with open(filepath, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            records.append(row)
    return records

def process_routes_with_stops():
    """Process GTFS data to get routes with their stops"""
    print('Processing GTFS data...')
    
    # Load GTFS files
    routes = read_csv('routes.txt')
    trips = read_csv('trips.txt')
    stop_times = read_csv('stop_times.txt')
    stops = read_csv('stops.txt')
    
    print(f'  Loaded {len(routes)} routes, {len(trips)} trips, {len(stop_times)} stop times, {len(stops)} stops')
    
    # Create lookup maps
    stops_map = {}
    for stop in stops:
        stops_map[stop['stop_id']] = {
            'id': stop['stop_id'],
            'name': stop['stop_name'],
            'lat': float(stop['stop_lat']),
            'lng': float(stop['stop_lon']),
            'code': stop.get('stop_code', '')
        }
    
    # Group trips by route_id
    trips_by_route = defaultdict(list)
    for trip in trips:
        trips_by_route[trip['route_id']].append(trip['trip_id'])
    
    # Group stop_times by trip_id
    stop_times_by_trip = defaultdict(list)
    for st in stop_times:
        stop_times_by_trip[st['trip_id']].append({
            'stop_id': st['stop_id'],
            'stop_sequence': int(st['stop_sequence']),
            'arrival_time': st['arrival_time'],
            'departure_time': st['departure_time']
        })
    
    # Process each route
    routes_with_stops = []
    for route in routes:
        route_id = route['route_id']
        route_trips = trips_by_route.get(route_id, [])
        
        # Get all unique stops for this route
        route_stops_map = {}
        
        for trip_id in route_trips:
            trip_stop_times = stop_times_by_trip.get(trip_id, [])
            # Sort by stop_sequence
            trip_stop_times.sort(key=lambda x: x['stop_sequence'])
            
            for st in trip_stop_times:
                stop_id = st['stop_id']
                if stop_id in stops_map and stop_id not in route_stops_map:
                    stop_info = stops_map[stop_id]
                    route_stops_map[stop_id] = {
                        'id': stop_info['id'],
                        'name': stop_info['name'],
                        'lat': stop_info['lat'],
                        'lng': stop_info['lng'],
                        'code': stop_info['code'],
                        'sequence': st['stop_sequence']
                    }
        
        # Convert to list and sort by sequence
        route_stops = sorted(route_stops_map.values(), key=lambda x: x['sequence'])
        # Remove sequence from final output
        for stop in route_stops:
            stop.pop('sequence', None)
        
        route_data = {
            'id': route_id,
            'shortName': route.get('route_short_name', route_id),
            'longName': route.get('route_long_name', ''),
            'type': int(route.get('route_type', 3)),  # 3 = bus
            'color': f"#{route.get('route_color', '3498db')}" if route.get('route_color') else '#3498db',
            'stops': route_stops
        }
        routes_with_stops.append(route_data)
    
    # Sort routes by short name (numeric if possible)
    def sort_key(route):
        try:
            return int(route['shortName'])
        except ValueError:
            return route['shortName']
    
    routes_with_stops.sort(key=sort_key)
    
    print(f'✓ Processed {len(routes_with_stops)} routes')
    return routes_with_stops

def main():
    """Main function"""
    print('=' * 60)
    print('Ithaca Transit GTFS Data Processor')
    print('=' * 60)
    
    # Check if data already exists
    if not (GTFS_DIR / 'routes.txt').exists():
        if not download_gtfs():
            print('Failed to download GTFS data. Exiting.')
            return
        extract_gtfs()
    
    # Process data
    routes_data = process_routes_with_stops()
    
    # Save to JSON file
    output = {
        'success': True,
        'routes': routes_data,
        'count': len(routes_data),
        'lastUpdated': None  # Can add timestamp if needed
    }
    
    with open(OUTPUT_FILE, 'w', encoding='utf-8') as f:
        json.dump(output, f, indent=2, ensure_ascii=False)
    
    print(f'✓ Saved {len(routes_data)} routes to {OUTPUT_FILE}')
    print('=' * 60)
    print('Processing complete!')
    print('=' * 60)

if __name__ == '__main__':
    main()

