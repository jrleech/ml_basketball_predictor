# Quick Start Guide

## Prerequisites
- Python 3.8 or higher
- Node.js 14 or higher
- npm or yarn

## Setup (5 minutes)

### 1. Backend Setup

```bash
cd nba_regression_model/backend

# Install dependencies
pip install -r requirements.txt

# Start the API server (will train model on first run)
python app.py
```

You should see:
```
Initializing NBA Model API...
Loading existing model... (or Training new model...)
Starting Flask server on port 5000...
```

### 2. Frontend Setup (New Terminal)

```bash
cd nba_regression_model/frontend

# Install dependencies
npm install

# Start React app
npm start
```

The app will automatically open at http://localhost:3000

## What You Can Do

### 1. Compare Teams
- Select two teams from the dropdown
- Click "Compare Teams"
- See predicted wins comparison
- View stats comparison with charts

### 2. View Feature Importance
- Click "Feature Importance" tab
- See which stats matter most
- Understand the model's decision-making

### 3. Check Model Performance
- Click "Insights" tab
- See model accuracy across all teams
- Find overperforming/underperforming teams
- View prediction error analysis

## Customization Ideas

### Add Your Own Data
Edit `backend/fetch_nba_stats.py` - sample_stats dictionary with your own team data

### Use Different Model
Edit `backend/train_model.py` - change model type from 'gradient_boost' to 'linear' or 'random_forest'

### Change Colors
Edit `frontend/src/App.css` and component CSS files to customize the gradient and colors

## Troubleshooting

**Backend won't start?**
```bash
# Make sure you're in the backend directory
cd backend
# Check Python is installed
python --version
# Install packages
pip install -r requirements.txt -U
```

**Frontend shows "Failed to load teams"?**
- Make sure backend is running on port 5000
- Check no CORS errors in browser console
- Restart both backend and frontend

**Model training is slow?**
- First run: Normal (~1 minute training time)
- Subsequent runs: Uses cached model (instant)

## Next Steps

1. **Customize the data** - Add real 2024-2025 season stats
2. **Try different models** - Experiment with LinearRegression, RandomForest
3. **Add more features** - Include additional NBA statistics
4. **Deploy** - Push to Heroku, Vercel, or your own server

---

**Enjoy exploring the NBA data! 🏀**
