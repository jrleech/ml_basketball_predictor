"""
Flask API server for NBA regression model predictions
"""
from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import json
from train_model import NBAWinsPredictor
from fetch_nba_stats import NBAStatsCollector

app = Flask(__name__)
CORS(app)

# Global model instance
predictor = None
team_stats_cache = None

def initialize_model():
    """Initialize and load model"""
    global predictor, team_stats_cache
    
    predictor = NBAWinsPredictor()
    
    # Check if model exists, if not train it
    if os.path.exists('nba_model.pkl'):
        print("Loading existing model...")
        predictor.load_model('nba_model.pkl')
    else:
        print("Training new model...")
        df = predictor.load_and_prepare_data()
        predictor.train_model(df, 'gradient_boost')
        predictor.save_model('nba_model.pkl')
    
    # Load team stats for reference
    collector = NBAStatsCollector()
    team_stats_cache = collector.fetch_team_stats()
    team_stats_cache = collector.prepare_data(team_stats_cache)
    
    return predictor

@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({'status': 'ok', 'message': 'NBA Model API is running'})

@app.route('/api/teams', methods=['GET'])
def get_teams():
    """Get all teams and their stats"""
    if team_stats_cache is None:
        return jsonify({'error': 'Teams data not loaded'}), 500
    
    teams_list = []
    for _, row in team_stats_cache.iterrows():
        team_dict = row.to_dict()
        teams_list.append(team_dict)
    
    return jsonify({
        'count': len(teams_list),
        'teams': teams_list
    })

@app.route('/api/predict', methods=['POST'])
def predict_wins():
    """
    Predict wins for a team
    Expected JSON:
    {
        "three_point_pct": 37.5,
        "rebounds_pg": 46.0,
        "turnovers_pg": 14.0,
        "free_throw_pct": 79.5,
        "field_goal_pct": 47.8,
        "assists_pg": 27.5,
        "steals_pg": 7.9,
        "blocks_pg": 5.5,
        "points_pg": 118.5,
        "true_shooting_pct": 61.0
    }
    """
    try:
        data = request.json
        
        # Validate required fields
        required_fields = [
            'three_point_pct', 'rebounds_pg', 'turnovers_pg', 'free_throw_pct',
            'field_goal_pct', 'assists_pg', 'steals_pg', 'blocks_pg',
            'points_pg', 'true_shooting_pct'
        ]
        
        missing_fields = [f for f in required_fields if f not in data]
        if missing_fields:
            return jsonify({
                'error': f'Missing fields: {", ".join(missing_fields)}'
            }), 400
        
        # Make prediction
        predicted_wins = predictor.predict_wins(data)
        
        return jsonify({
            'predicted_wins': round(predicted_wins, 2),
            'team_stats': data,
            'confidence': 'Based on 2024-2025 season data'
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/api/feature-importance', methods=['GET'])
def get_feature_importance():
    """Get model feature importance"""
    if predictor is None or predictor.feature_importance is None:
        return jsonify({'error': 'Model not loaded'}), 500
    
    return jsonify({
        'features': predictor.feature_importance,
        'model_type': predictor.model_type
    })

@app.route('/api/model-stats', methods=['GET'])
def get_model_stats():
    """Get model performance statistics"""
    if predictor is None:
        return jsonify({'error': 'Model not loaded'}), 500
    
    return jsonify({
        'model_type': predictor.model_type,
        'features_used': predictor.feature_columns,
        'feature_count': len(predictor.feature_columns),
        'feature_importance': predictor.feature_importance
    })

@app.route('/api/equation', methods=['GET'])
def get_equation():
    """Get the regression equation"""
    try:
        if predictor is None or team_stats_cache is None:
            return jsonify({'error': 'Model not loaded'}), 500
        
        # Get linear regression coefficients for interpretability
        equation_data = predictor.get_linear_coefficients(team_stats_cache)
        
        return jsonify(equation_data)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/api/compare', methods=['POST'])
def compare_teams():
    """
    Compare two teams
    Expected JSON:
    {
        "team1": { ...stats... },
        "team2": { ...stats... }
    }
    """
    try:
        data = request.json
        
        if 'team1' not in data or 'team2' not in data:
            return jsonify({'error': 'Both team1 and team2 required'}), 400
        
        team1 = data['team1']
        team2 = data['team2']
        
        pred1 = predictor.predict_wins(team1)
        pred2 = predictor.predict_wins(team2)
        
        return jsonify({
            'team1': {
                'stats': team1,
                'predicted_wins': round(pred1, 2),
                'name': data.get('team1_name', 'Team 1')
            },
            'team2': {
                'stats': team2,
                'predicted_wins': round(pred2, 2),
                'name': data.get('team2_name', 'Team 2')
            },
            'difference': round(abs(pred1 - pred2), 2),
            'winner': 'Team 1' if pred1 > pred2 else ('Team 2' if pred2 > pred1 else 'Tie')
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 400

if __name__ == '__main__':
    print("Initializing NBA Model API...")
    initialize_model()
    print("\nStarting Flask server on port 8000...")
    app.run(debug=True, host='0.0.0.0', port=8000)
