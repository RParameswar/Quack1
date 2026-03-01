import random
import requests
import uuid

# Store API Key
GOOGLE_PLACES_API_KEY = "AIzaSyBaFcA1aMshX-NaWsyT7T1CCpQqLiBWxZw"

MOCK_BUSINESSES = [
    {
        "id": "b1",
        "name": "Joe's Plumbing & Heating",
        "description": "Local family-owned plumbing services for emergency leaks, pipe repairs, and water heater installations.",
        "tags": ["plumbing", "leaks", "pipes", "water"]
    },
    {
        "id": "b2",
        "name": "Maria's Speedy Tech Repair",
        "description": "We fix laptops, phones, and tablets. Specializing in data recovery and virus removal.",
        "tags": ["tech", "computer", "phone", "repair"]
    },
    {
        "id": "b3",
        "name": "Green Thumb Landscaping",
        "description": "Lawn care, tree trimming, and outdoor cleaning services. We make your yard beautiful.",
        "tags": ["yard", "lawn", "tree", "cleaning"]
    },
    {
        "id": "b4",
        "name": "Neighborhood Auto Fix",
        "description": "Honest car repair. Brake changes, oil checks, and engine diagnostics.",
        "tags": ["car", "auto", "repair", "engine"]
    },
    {
        "id": "b5",
        "name": "Sarah's Counseling Corner",
        "description": "Affordable local therapy and counseling for stress, anxiety, and personal growth.",
        "tags": ["health", "therapy", "mental", "counseling"]
    },
    {
        "id": "b6",
        "name": "Dave's Electrical Prep",
        "description": "We sort out faulty wiring, light fixture installations, and whole-house breaker setups.",
        "tags": ["electrical", "electrician", "wiring", "lights"]
    },
    {
        "id": "b7",
        "name": "Sparkle Clean Maids",
        "description": "Residential home cleaning, deep cleaning, and move-out prep.",
        "tags": ["cleaning", "home", "maid", "dirty"]
    }
]

# Stores dynamic job openings
JOB_POSTINGS = []

def get_businesses_in_radius(lat, lng, radius_miles):
    """
    Search for businesses via Google Places API (New).
    """
    results = []
    
    # 1. Fetch live businesses from Google
    radius_meters = int(radius_miles * 1609.34)
    # Cap radius to 50000 meters for Google Places restriction
    if radius_meters > 50000:
        radius_meters = 50000
        
    url = "https://places.googleapis.com/v1/places:searchText"
    headers = {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": GOOGLE_PLACES_API_KEY,
        "X-Goog-FieldMask": "places.displayName,places.location,places.businessStatus,places.types,places.editorialSummary,places.id"
    }
    
    payload = {
        "textQuery": "local repair, contractors, electrical, plumbing, landscaping, therapy",
        "maxResultCount": 10,
        "locationBias": {
            "circle": {
                "center": {
                    "latitude": lat,
                    "longitude": lng
                },
                "radius": radius_meters
            }
        }
    }
    
    try:
        response = requests.post(url, headers=headers, json=payload, timeout=5)
        response.raise_for_status()
        data = response.json()
        
        places = data.get("places", [])
        if places:
            for p in places:
                desc = p.get("editorialSummary", {}).get("text", "")
                if not desc:
                    # fallback to types if no generated summary exists
                    desc = "Local business: " + ", ".join([t.replace('_', ' ') for t in p.get("types", [])[:3]])
                
                results.append({
                    "id": p.get("id"),
                    "name": p.get("displayName", {}).get("text", "Unknown Business"),
                    "description": desc,
                    "tags": p.get("types", [])[:4],
                    "lat": p.get("location", {}).get("latitude", lat),
                    "lng": p.get("location", {}).get("longitude", lng),
                    "type": "business"
                })
        else:
             print("Google Places API returned no results for this location/radius.")
             
    except Exception as e:
        print(f"Error calling Google Places API: {e}")
        # Flow down to mock fallback if it fails completely
        
    # 2. Add fallback mock data if Google fails or returns nothing
    if not results:
        for b in MOCK_BUSINESSES:
            results.append({
                **b,
                "lat": lat + (random.random() - 0.5) * (radius_miles * 0.01),
                "lng": lng + (random.random() - 0.5) * (radius_miles * 0.01),
                "type": "business"
            })
            
    # 3. Always append job postings from the portal if any
    for j in JOB_POSTINGS:
        results.append({
            **j,
            "lat": lat + (random.random() - 0.5) * (radius_miles * 0.01),
            "lng": lng + (random.random() - 0.5) * (radius_miles * 0.01),
            "type": "job"
        })
        
    return results

def add_job_posting(data):
    # Simply cache it in memory
    import uuid
    new_job = {
        "id": f"job_{uuid.uuid4().hex[:6]}",
        "name": data.get("title", "New Job/Service"),
        "company": data.get("company", "Unknown"),
        "description": data.get("description", ""),
        "tags": data.get("tags", []),
    }
    JOB_POSTINGS.append(new_job)
    return new_job
