from flask import Blueprint, jsonify, render_template, request
from app.core.orbit_engine import get_tle_data, calculate_position

api_bp = Blueprint('api', __name__)

@api_bp.route('/')
def index():
    return render_template('index.html')

@api_bp.route('/api/constellation')
def get_constellation():
    category = request.args.get('category', 'ISS')
    offset = int(request.args.get('offset', 0))
    
    sat_list = get_tle_data(category)
    results = []
    
    for sat in sat_list:
        pos = calculate_position(sat['line1'], sat['line2'], offset)
        if pos:
            results.append({
                "name": sat['name'],
                "position": pos
            })
            
    return jsonify({"status": "success", "satellites": results})