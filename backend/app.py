from flask import Flask, jsonify, request
from flask_cors import CORS
from routes import register_routes

app = Flask(__name__)
# Enable CORS for the frontend origin
CORS(app, resources={r"/api/*": {"origins": "*"}})

register_routes(app)

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "message": "Backend is running!"})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
