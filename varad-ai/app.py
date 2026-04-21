from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

@app.route('/api/echo', methods=['POST'])
def echo():
    data = request.get_json()
    text = data.get('text', '')
    return jsonify({'result': f'{text}-varad'})

if __name__ == '__main__':
    app.run(port=5000, debug=True)
