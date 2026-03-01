from flask import jsonify, request
from services.location_service import get_coordinates
from services.business_service import get_businesses_in_radius, add_job_posting
from services.ai_layer import match_businesses_with_problem, chat_with_bot

def register_routes(app):
    
    @app.route('/api/search', methods=['POST'])
    def search_businesses():
        data = request.json or {}
        location = data.get('location', '')
        radius = float(data.get('radius', 5.0))
        problem = data.get('problem', '')
        
        if not location:
            return jsonify({"error": "Location is required"}), 400
            
        # 1. Convert location to coordinates
        coords = get_coordinates(location)
        
        # 2. Get local businesses in radius
        nearby_businesses = get_businesses_in_radius(coords['lat'], coords['lng'], radius)
        
        # 3. Filter using AI logic
        matched_businesses = match_businesses_with_problem(nearby_businesses, problem)
        
        return jsonify({
            "coordinates": coords,
            "results": matched_businesses
        })

    @app.route('/api/jobs', methods=['POST'])
    def post_job():
        data = request.json or {}
        if not data.get("title") or not data.get("company"):
            return jsonify({"error": "Title and company are required"}), 400
            
        new_job = add_job_posting(data)
        return jsonify({"success": True, "job": new_job}), 201

    @app.route('/api/chat', methods=['POST'])
    def chat():
        data = request.json or {}
        message = data.get('message', '')
        
        if not message:
            return jsonify({"error": "Message is required"}), 400
            
        ai_response = chat_with_bot(message)
        return jsonify(ai_response)
