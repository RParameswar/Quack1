import random
import requests
import urllib.parse
from services.business_service import GOOGLE_PLACES_API_KEY

def get_coordinates(location_str: str) -> dict:
    try:
        # Fetch live coordinates via Google Geocoding API
        encoded_loc = urllib.parse.quote(location_str)
        url = f"https://maps.googleapis.com/maps/api/geocode/json?address={encoded_loc}&key={GOOGLE_PLACES_API_KEY}"
        response = requests.get(url, timeout=5)
        response.raise_for_status()
        data = response.json()
        
        if data.get("status") == "OK" and data.get("results"):
            location = data["results"][0]["geometry"]["location"]
            return {
                "lat": location["lat"],
                "lng": location["lng"],
                "location_name": data["results"][0].get("formatted_address", location_str)
            }
        else:
            print(f"Geocoding API failed or returned empty: {data.get('status')}")
    except Exception as e:
        print(f"Error calling Geocoding API: {e}")
        
    # Fallback to a mock location roughly in Chicago if geocoding fails
    return {
        "lat": 41.8781 + (random.random() - 0.5) * 0.1,
        "lng": -87.6298 + (random.random() - 0.5) * 0.1,
        "location_name": location_str + " (Fallback)"
    }
