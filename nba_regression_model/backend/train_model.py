"""
Train regression model to predict NBA team wins
"""
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.metrics import r2_score, mean_squared_error, mean_absolute_error
import pickle
import json
from fetch_nba_stats import NBAStatsCollector

class NBAWinsPredictor:
    def __init__(self):
        self.feature_columns = [
            'three_point_pct', 'rebounds_pg', 'turnovers_pg', 'free_throw_pct',
            'field_goal_pct', 'assists_pg', 'steals_pg', 'blocks_pg',
            'points_pg', 'true_shooting_pct'
        ]
        self.model = None
        self.scaler = StandardScaler()
        self.model_type = None
        self.feature_importance = None
    
    def load_and_prepare_data(self):
        """Load and prepare training data"""
        collector = NBAStatsCollector()
        df = collector.fetch_team_stats()
        df = collector.prepare_data(df)
        
        print(f"Loaded {len(df)} teams with stats")
        return df
    
    def train_model(self, df, model_type='gradient_boost'):
        """
        Train regression model
        model_type: 'linear', 'random_forest', or 'gradient_boost'
        """
        X = df[self.feature_columns].values
        y = df['wins'].values
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42
        )
        
        # Scale features
        X_train_scaled = self.scaler.fit_transform(X_train)
        X_test_scaled = self.scaler.transform(X_test)
        
        # Train model
        self.model_type = model_type
        
        if model_type == 'linear':
            self.model = LinearRegression()
        elif model_type == 'random_forest':
            self.model = RandomForestRegressor(
                n_estimators=100, max_depth=10, random_state=42
            )
        else:  # gradient_boost (default)
            self.model = GradientBoostingRegressor(
                n_estimators=100, max_depth=5, learning_rate=0.1, random_state=42
            )
        
        self.model.fit(X_train_scaled, y_train)
        
        # Evaluate
        y_train_pred = self.model.predict(X_train_scaled)
        y_test_pred = self.model.predict(X_test_scaled)
        
        train_r2 = r2_score(y_train, y_train_pred)
        test_r2 = r2_score(y_test, y_test_pred)
        test_rmse = np.sqrt(mean_squared_error(y_test, y_test_pred))
        test_mae = mean_absolute_error(y_test, y_test_pred)
        
        print(f"\n=== Model: {model_type.upper()} ===")
        print(f"Train R² Score: {train_r2:.4f}")
        print(f"Test R² Score: {test_r2:.4f}")
        print(f"Test RMSE: {test_rmse:.2f} wins")
        print(f"Test MAE: {test_mae:.2f} wins")
        
        # Get feature importance
        self._extract_feature_importance()
        
        return {
            'train_r2': float(train_r2),
            'test_r2': float(test_r2),
            'rmse': float(test_rmse),
            'mae': float(test_mae),
            'feature_importance': self.feature_importance
        }
    
    def _extract_feature_importance(self):
        """Extract feature importance from model"""
        self.feature_importance = {}
        
        if hasattr(self.model, 'feature_importances_'):
            importances = self.model.feature_importances_
        elif hasattr(self.model, 'coef_'):
            # For linear model, use absolute coefficients
            importances = np.abs(self.model.coef_)
        else:
            importances = np.ones(len(self.feature_columns)) / len(self.feature_columns)
        
        # Normalize to percentages
        importances = importances / importances.sum() * 100
        
        for feature, importance in zip(self.feature_columns, importances):
            self.feature_importance[feature] = float(importance)
        
        # Sort by importance
        self.feature_importance = dict(
            sorted(self.feature_importance.items(), key=lambda x: x[1], reverse=True)
        )
        
        print("\nFeature Importance:")
        for feature, importance in self.feature_importance.items():
            print(f"  {feature}: {importance:.2f}%")
    
    def predict_wins(self, team_stats):
        """
        Predict wins for given team stats
        team_stats: dict with feature values
        """
        if self.model is None:
            raise ValueError("Model not trained yet!")
        
        features = np.array([team_stats[col] for col in self.feature_columns]).reshape(1, -1)
        features_scaled = self.scaler.transform(features)
        prediction = self.model.predict(features_scaled)[0]
        
        return max(0, min(82, prediction))  # Clip between 0-82 games
    
    def save_model(self, filepath='nba_model.pkl'):
        """Save trained model to file"""
        if self.model is None:
            raise ValueError("No model to save!")
        
        model_data = {
            'model': self.model,
            'scaler': self.scaler,
            'feature_columns': self.feature_columns,
            'feature_importance': self.feature_importance,
            'model_type': self.model_type
        }
        
        with open(filepath, 'wb') as f:
            pickle.dump(model_data, f)
        
        print(f"Model saved to {filepath}")
    
    def load_model(self, filepath='nba_model.pkl'):
        """Load trained model from file"""
        with open(filepath, 'rb') as f:
            model_data = pickle.load(f)
        
        self.model = model_data['model']
        self.scaler = model_data['scaler']
        self.feature_columns = model_data['feature_columns']
        self.feature_importance = model_data['feature_importance']
        self.model_type = model_data['model_type']
        
        print(f"Model loaded from {filepath}")
    
    def get_linear_coefficients(self, df):
        """
        Train a linear regression model to extract interpretable coefficients
        This helps explain the regression equation
        """
        X = df[self.feature_columns].values
        y = df['wins'].values
        
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42
        )
        
        X_train_scaled = self.scaler.fit_transform(X_train)
        X_test_scaled = self.scaler.transform(X_test)
        
        linear_model = LinearRegression()
        linear_model.fit(X_train_scaled, y_train)
        
        # Get coefficients
        coefficients = {}
        for feature, coef in zip(self.feature_columns, linear_model.coef_):
            coefficients[feature] = float(coef)
        
        intercept = float(linear_model.intercept_)
        
        # Calculate R² for reference
        y_pred = linear_model.predict(X_test_scaled)
        r2 = r2_score(y_test, y_pred)
        
        return {
            'model_type': 'Linear Regression',
            'intercept': intercept,
            'coefficients': coefficients,
            'r2_score': float(r2),
            'equation': self._format_equation(intercept, coefficients)
        }
    
    def _format_equation(self, intercept, coefficients):
        """Format the regression equation as a readable string"""
        equation = f"Wins = {intercept:.2f}"
        
        for feature, coef in coefficients.items():
            sign = "+" if coef >= 0 else "-"
            equation += f"\n         {sign} {abs(coef):.4f} × {feature}"
        
        return equation

if __name__ == "__main__":
    predictor = NBAWinsPredictor()
    
    # Load data
    df = predictor.load_and_prepare_data()
    
    # Train models and compare
    print("\n" + "="*50)
    print("Training Regression Models")
    print("="*50)
    
    for model_type in ['linear', 'random_forest', 'gradient_boost']:
        predictor.train_model(df, model_type)
    
    # Train final model with best type
    print("\n" + "="*50)
    print("Training Final Model (Gradient Boosting)")
    print("="*50)
    predictor.train_model(df, 'gradient_boost')
    
    # Save model
    predictor.save_model('nba_model.pkl')
    
    # Example prediction
    example_team = {
        'three_point_pct': 37.5,
        'rebounds_pg': 46.0,
        'turnovers_pg': 14.0,
        'free_throw_pct': 79.5,
        'field_goal_pct': 47.8,
        'assists_pg': 27.5,
        'steals_pg': 7.9,
        'blocks_pg': 5.5,
        'points_pg': 118.5,
        'true_shooting_pct': 61.0
    }
    
    predicted_wins = predictor.predict_wins(example_team)
    print(f"\nExample prediction: {predicted_wins:.1f} wins")
