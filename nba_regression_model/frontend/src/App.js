import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';
import TeamComparison from './components/TeamComparison';
import FeatureImportance from './components/FeatureImportance';
import ActualVsPredicted from './components/ActualVsPredicted';
import RegressionEquation from './components/RegressionEquation';

const API_BASE_URL = 'http://localhost:8000/api';

function App() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [featureImportance, setFeatureImportance] = useState(null);
  const [activeTab, setActiveTab] = useState('comparison');

  useEffect(() => {
    loadTeams();
    loadFeatureImportance();
  }, []);

  const loadTeams = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/teams`);
      setTeams(response.data.teams);
      setError(null);
    } catch (err) {
      setError('Failed to load teams. Make sure the backend is running on port 5000.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadFeatureImportance = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/feature-importance`);
      setFeatureImportance(response.data.features);
    } catch (err) {
      console.error('Failed to load feature importance:', err);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>🏀 NBA Team Regression Model</h1>
        <p>Predict wins and compare teams using 10 key statistical factors</p>
      </header>

      {error && (
        <div className="error-banner">
          <p>⚠️ {error}</p>
          <button onClick={loadTeams}>Retry</button>
        </div>
      )}

      {loading ? (
        <div className="loading">
          <p>Loading NBA data...</p>
        </div>
      ) : (
        <div className="main-container">
          <nav className="tabs">
            <button
              className={`tab ${activeTab === 'comparison' ? 'active' : ''}`}
              onClick={() => setActiveTab('comparison')}
            >
              Team Comparison
            </button>
            <button
              className={`tab ${activeTab === 'features' ? 'active' : ''}`}
              onClick={() => setActiveTab('features')}
            >
              Feature Importance
            </button>
            <button
              className={`tab ${activeTab === 'equation' ? 'active' : ''}`}
              onClick={() => setActiveTab('equation')}
            >
              Regression Equation
            </button>
            <button
              className={`tab ${activeTab === 'insights' ? 'active' : ''}`}
              onClick={() => setActiveTab('insights')}
            >
              Insights
            </button>
          </nav>

          <div className="content">
            {activeTab === 'comparison' && (
              <TeamComparison teams={teams} apiBase={API_BASE_URL} />
            )}

            {activeTab === 'features' && featureImportance && (
              <FeatureImportance features={featureImportance} />
            )}

            {activeTab === 'equation' && (
              <RegressionEquation apiBase={API_BASE_URL} />
            )}

            {activeTab === 'insights' && (
              <ActualVsPredicted teams={teams} apiBase={API_BASE_URL} />
            )}
          </div>
        </div>
      )}

      <footer className="App-footer">
        <p>
          Built with React & scikit-learn | Data from 2024-2025 NBA Season
        </p>
      </footer>
    </div>
  );
}

export default App;
