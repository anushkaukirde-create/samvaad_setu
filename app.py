"""
Samvaad Setu AI Portal - Flask Backend
"""

import os
from flask import Flask, render_template, send_from_directory, jsonify, request

app = Flask(__name__, static_folder='static', template_folder='.')

# Supported sign language letters (A-Z)
AVAILABLE_SIGNS = set('abcdefghijklmnopqrstuvwxyz')

# Mock translation dictionaries for multi-language support
TRANSLATIONS = {
    'hi-IN': {
        'hello': 'नमस्ते (Hello)',
        'help': 'मदद (Help)',
        'thanks': 'धन्यवाद (Thanks)',
        'yes': 'हाँ (Yes)',
        'no': 'नहीं (No)',
        'please': 'कृपया (Please)',
        'water': 'पानी (Water)',
        'food': 'खाना (Food)',
        'emergency': 'आपातकाल (Emergency)',
        'hospital': 'अस्पताल (Hospital)',
    },
    'mr-IN': {
        'hello': 'नमस्कार (Hello)',
        'help': 'मदत (Help)',
        'thanks': 'धन्यवाद (Thanks)',
        'yes': 'हो (Yes)',
        'no': 'नाही (No)',
        'please': 'कृपया (Please)',
        'water': 'पाणी (Water)',
        'food': 'अन्न (Food)',
        'emergency': 'आणीबाणी (Emergency)',
        'hospital': 'रुग्णालय (Hospital)',
    }
}


@app.route('/')
def index():
    return send_from_directory('.', 'index.html')


@app.route('/styles.css')
def serve_css():
    return send_from_directory('.', 'styles.css', mimetype='text/css')


@app.route('/app.js')
def serve_js():
    return send_from_directory('.', 'app.js', mimetype='application/javascript')


@app.route('/static/<path:filename>')
def static_files(filename):
    return send_from_directory('static', filename)


@app.route('/api/translate', methods=['POST'])
def translate():
    """Mock translation endpoint."""
    data = request.get_json()
    text = data.get('text', '').strip().lower()
    lang = data.get('lang', 'en-US')

    if lang in TRANSLATIONS:
        trans = TRANSLATIONS[lang]
        translated_words = []
        for word in text.split():
            translated_words.append(trans.get(word, word))
        result = ' '.join(translated_words)
    else:
        result = text  # Return as-is for English

    return jsonify({'translated': result, 'lang': lang})


@app.route('/api/signs/available', methods=['GET'])
def available_signs():
    """Return list of available sign GIFs."""
    signs_dir = os.path.join(app.static_folder, 'signs')
    available = []
    if os.path.exists(signs_dir):
        for f in os.listdir(signs_dir):
            name, ext = os.path.splitext(f)
            if ext.lower() in ['.gif', '.png', '.jpg', '.jpeg', '.webp']:
                available.append(name.lower())
    return jsonify({'signs': available})


@app.route('/api/emergency/alert', methods=['POST'])
def emergency_alert():
    """Simulate emergency alert dispatch."""
    data = request.get_json()
    location = data.get('location', {})
    return jsonify({
        'status': 'success',
        'message': 'Emergency alert sent successfully',
        'services_notified': ['Family Member', 'Emergency Services'],
        'location_received': bool(location)
    })


if __name__ == '__main__':
    # Ensure static/signs directory exists
    signs_dir = os.path.join('static', 'signs')
    os.makedirs(signs_dir, exist_ok=True)
    
    print("=" * 60)
    print("  Samvaad Setu AI Portal")
    print("  Bridging Voices Beyond Barriers")
    print("=" * 60)
    print(f"  Server running at: http://127.0.0.1:5000")
    print("=" * 60)
    
    app.run(debug=True, host='0.0.0.0', port=5000)
