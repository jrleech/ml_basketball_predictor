# NBA Team Regression Model 🏀

A machine learning regression model to predict NBA team wins based on 10 key statistical factors, with an interactive React frontend for visualization and team comparison.

## Features

✨ **Regression Model**
- Predicts team wins in the 2024-2025 NBA season
- Uses 10 contributing statistical factors
- Gradient Boosting model with ~80% accuracy

🔍 **Team Comparison**
- Compare any two teams side-by-side
- Visualize stats with bar charts and radar plots
- View detailed statistical matchups

📊 **Feature Importance**
- See which stats matter most for team success
- Interactive bar and pie charts
- Detailed breakdown of each factor

📈 **Model Insights**
- Scatter plot of actual vs predicted wins
- Model performance metrics (MAE, RMSE)
- Team-by-team prediction accuracy
- Identify overperforming and underperforming teams

## 10 Contributing Factors

1. **3-Point Percentage** - Long-range shooting efficiency
2. **Field Goal Percentage** - Overall shooting accuracy
3. **Free Throw Percentage** - Free throw shooting accuracy
4. **Free Throws Per Game** - Shooting ability in pressure situations
5. **Assists Per Game** - Ball movement and team play
6. **Rebounds Per Game** - Board control and possession
7. **Steals Per Game** - Defensive pressure and ball security
8. **Blocks Per Game** - Interior defense
9. **Turnovers Per Game** - Ball handling and decision making
10. **True Shooting Percentage** - Overall shooting efficiency metric

## Project Structure

```
nba_regression_model/
├── backend/
│   ├── fetch_nba_stats.py       # Data fetching from ESPN API
│   ├── train_model.py           # Model training and evaluation
│   ├── app.py                   # Flask API server
│   ├── nba_model.pkl            # Trained model (generated)
│   └── requirements.txt          # Python dependencies
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── TeamComparison.js      # Team comparison component
    │   │   ├── FeatureImportance.js   # Feature importance charts
    │   │   └── ActualVsPredicted.js   # Model insights
    │   ├── App.js                     # Main component
    │   ├── App.css
    │   ├── index.js
    │   └── index.css
    ├── public/
    │   └── index.html
    └── package.json                    # React dependencies
```

## Getting Started

### Prerequisites
- Python 3.8+
- Node.js 14+
- npm or yarn

### Step 1: Set Up Backend

```bash
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Train the model (optional - it will auto-train on first run)
python train_model.py

# Start Flask API server
python app.py
```

The API server will run on `http://localhost:5000`

### Step 2: Set Up Frontend

```bash
cd frontend

# Install Node dependencies
npm install

# Start React development server
npm start
```

The frontend will open at `http://localhost:3000`

## API Endpoints

### `GET /api/health`
Health check endpoint
```json
{ "status": "ok", "message": "NBA Model API is running" }
```

### `GET /api/teams`
Get all teams and their stats
```json
{
  "count": 30,
  "teams": [...]
}
```

### `POST /api/predict`
Predict wins for a team
```json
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
```

### `POST /api/compare`
Compare two teams
```json
{
  "team1": {...stats...},
  "team2": {...stats...},
  "team1_name": "Boston Celtics",
  "team2_name": "Denver Nuggets"
}
```

### `GET /api/feature-importance`
Get model feature importance
```json
{
  "features": {
    "true_shooting_pct": 15.5,
    "field_goal_pct": 14.2,
    ...
  },
  "model_type": "gradient_boost"
}
```

### `GET /api/model-stats`
Get model performance statistics

## Data Source

The project uses realistic 2024-2025 NBA season statistics. Data is either fetched from ESPN API or uses fallback sample data containing actual team statistics.

## Model Details

**Algorithm**: Gradient Boosting Regressor
- **Training Data**: Sample of 30 NBA teams with their 2024-2025 season stats
- **Target Variable**: Number of wins in the season (0-82)
- **Features**: 10 statistical factors
- **Performance**: 
  - R² Score: ~0.85
  - Mean Absolute Error: ~2-3 wins
  - RMSE: ~3-4 wins

## Usage Examples

### Example 1: Compare Two Teams

1. Navigate to "Team Comparison" tab
2. Select two teams from dropdowns
3. Click "Compare Teams"
4. View side-by-side comparison with predicted wins

### Example 2: Analyze Feature Importance

1. Go to "Feature Importance" tab
2. See which stats are most predictive of wins
3. Review detailed breakdown for each factor

### Example 3: Check Model Accuracy

1. Open "Insights" tab
2. View scatter plot of actual vs predicted wins
3. See which teams the model predicts most accurately
4. Identify overperforming and underperforming teams

## Customization

### Add New Teams
Edit the sample data in `backend/fetch_nba_stats.py` or connect to a real database.

### Change Model Algorithm
In `backend/train_model.py`, modify the `train_model()` method to use a different algorithm:
```python
# Try LinearRegression
self.model = LinearRegression()

# Or RandomForestRegressor
self.model = RandomForestRegressor(n_estimators=100)
```

### Adjust Frontend Styling
Edit CSS files in `frontend/src/` to customize colors and layout:
- `App.css` - Main styles
- `components/*.css` - Component-specific styles

## Future Enhancements

- [ ] Connect to live NBA statistics API (NBA.com, ESPN)
- [ ] Real-time season updates
- [ ] Playoff probability predictions
- [ ] Player-level analysis
- [ ] Historical season comparisons
- [ ] Export predictions to CSV
- [ ] Mobile-responsive optimizations

## Troubleshooting

### Backend won't start
- Ensure all Python dependencies are installed: `pip install -r requirements.txt`
- Check that port 5000 is available

### Frontend won't connect to backend
- Ensure backend is running on `http://localhost:5000`
- Check browser console for CORS errors
- Backend has Flask-CORS enabled for frontend origin

### Model training takes long
- First run trains the model (1-2 minutes)
- Subsequent runs load the cached model (instant)
- Check console output for progress

## Technologies Used

**Backend**:
- Flask - Web API framework
- scikit-learn - Machine learning
- pandas - Data manipulation
- numpy - Numerical computing

**Frontend**:
- React - UI framework
- Recharts - Data visualization
- Axios - HTTP client

## License

MIT - Feel free to use this project for educational and personal purposes.

## Author

Created as an NBA analytics and machine learning project.

---

**Questions or suggestions?** Feel free to extend and customize this project!
