import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend
} from 'recharts';
import './ActualVsPredicted.css';

function ActualVsPredicted({ teams, apiBase }) {
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    loadPredictions();
  }, []);

  const loadPredictions = async () => {
    try {
      setLoading(true);
      const predictions = [];

      for (const team of teams) {
        const teamStats = {
          three_point_pct: team.three_point_pct,
          rebounds_pg: team.rebounds_pg,
          turnovers_pg: team.turnovers_pg,
          free_throw_pct: team.free_throw_pct,
          field_goal_pct: team.field_goal_pct,
          assists_pg: team.assists_pg,
          steals_pg: team.steals_pg,
          blocks_pg: team.blocks_pg,
          points_pg: team.points_pg,
          true_shooting_pct: team.true_shooting_pct
        };

        const response = await axios.post(`${apiBase}/predict`, teamStats);

        predictions.push({
          team: team.team_name,
          actual: team.wins || 0,
          predicted: response.data.predicted_wins
        });
      }

      setChartData(predictions);
      calculateStats(predictions);
    } catch (err) {
      console.error('Failed to load predictions:', err);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (predictions) => {
    const errors = predictions.map(p => Math.abs(p.actual - p.predicted));
    const mae = errors.reduce((a, b) => a + b, 0) / errors.length;
    const rmse = Math.sqrt(errors.reduce((a, b) => a + b * b, 0) / errors.length);

    const avgActual = predictions.reduce((a, b) => a + b.actual, 0) / predictions.length;
    const avgPredicted = predictions.reduce((a, b) => a + b.predicted, 0) / predictions.length;

    setStats({
      mae: mae.toFixed(2),
      rmse: rmse.toFixed(2),
      avgActual: avgActual.toFixed(1),
      avgPredicted: avgPredicted.toFixed(1),
      totalTeams: predictions.length,
      accurateWithin5: predictions.filter(p => Math.abs(p.actual - p.predicted) <= 5).length
    });
  };

  const minWins = chartData.length > 0 ? Math.min(...chartData.map(d => Math.min(d.actual, d.predicted))) - 5 : 0;
  const maxWins = chartData.length > 0 ? Math.max(...chartData.map(d => Math.max(d.actual, d.predicted))) + 5 : 100;

  return (
    <div className="actual-vs-predicted">
      <h2>Model Performance & Insights</h2>

      {loading ? (
        <div className="loading">Loading predictions...</div>
      ) : (
        <>
          {stats && (
            <div className="stats-cards">
              <div className="stat-card">
                <div className="stat-label">Mean Absolute Error</div>
                <div className="stat-value">{stats.mae}</div>
                <div className="stat-desc">wins off on average</div>
              </div>

              <div className="stat-card">
                <div className="stat-label">Root Mean Squared Error</div>
                <div className="stat-value">{stats.rmse}</div>
                <div className="stat-desc">RMSE metric</div>
              </div>

              <div className="stat-card">
                <div className="stat-label">Accurate Predictions</div>
                <div className="stat-value">{stats.accurateWithin5}</div>
                <div className="stat-desc">within ±5 wins</div>
              </div>

              <div className="stat-card">
                <div className="stat-label">Coverage Rate</div>
                <div className="stat-value">
                  {((stats.accurateWithin5 / stats.totalTeams) * 100).toFixed(0)}%
                </div>
                <div className="stat-desc">of all teams</div>
              </div>
            </div>
          )}

          <div className="chart-container">
            <h3>Actual vs Predicted Wins</h3>
            <ResponsiveContainer width="100%" height={500}>
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  type="number"
                  dataKey="actual"
                  name="Actual Wins"
                  label={{ value: 'Actual Wins', position: 'insideBottom', offset: -5 }}
                  domain={[minWins, maxWins]}
                />
                <YAxis
                  type="number"
                  dataKey="predicted"
                  name="Predicted Wins"
                  label={{ value: 'Predicted Wins', angle: -90, position: 'insideLeft' }}
                  domain={[minWins, maxWins]}
                />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const point = payload[0].payload;
                      const error = (point.predicted - point.actual).toFixed(2);
                      return (
                        <div className="custom-tooltip">
                          <p className="team-name">{point.team}</p>
                          <p>Actual: {point.actual} wins</p>
                          <p>Predicted: {point.predicted.toFixed(2)} wins</p>
                          <p className={error > 0 ? 'positive-error' : 'negative-error'}>
                            Error: {error > 0 ? '+' : ''}{error} wins
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Scatter name="Teams" data={chartData} fill="#667eea" />

                {/* Perfect prediction line */}
                <Line
                  type="monotone"
                  dataKey={minWins}
                  stroke="#999"
                  strokeDasharray="5 5"
                  strokeWidth={2}
                  dot={false}
                  name="Perfect Prediction"
                  isAnimationActive={false}
                />
              </ScatterChart>
            </ResponsiveContainer>
            <div className="chart-note">
              Note: Points along the diagonal line indicate perfect predictions. Points above the line
              were underestimated, points below were overestimated.
            </div>
          </div>

          <div className="teams-table">
            <h3>All Predictions by Team</h3>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Team</th>
                    <th>Actual Wins</th>
                    <th>Predicted Wins</th>
                    <th>Error</th>
                    <th>Accuracy</th>
                  </tr>
                </thead>
                <tbody>
                  {chartData.map((item, idx) => {
                    const error = item.predicted - item.actual;
                    const absError = Math.abs(error);
                    const accuracy = Math.max(0, (100 - absError * 10)).toFixed(0);

                    return (
                      <tr key={idx}>
                        <td className="team-name">{item.team}</td>
                        <td>{item.actual}</td>
                        <td>{item.predicted.toFixed(2)}</td>
                        <td className={error > 0 ? 'overestimate' : error < 0 ? 'underestimate' : 'perfect'}>
                          {error > 0 ? '+' : ''}{error.toFixed(2)}
                        </td>
                        <td>
                          <div className="accuracy-bar">
                            <div
                              className="accuracy-fill"
                              style={{
                                width: `${accuracy}%`,
                                backgroundColor: accuracy > 80 ? '#43e97b' : accuracy > 50 ? '#fee140' : '#fa709a'
                              }}
                            ></div>
                            <span className="accuracy-text">{accuracy}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="insights-section">
            <h3>Model Insights</h3>
            <div className="insights-grid">
              <div className="insight-card">
                <h4>Strongest Predictions</h4>
                <ul>
                  {chartData
                    .sort((a, b) => Math.abs(a.actual - a.predicted) - Math.abs(b.actual - b.predicted))
                    .slice(0, 5)
                    .map((item, idx) => (
                      <li key={idx}>
                        {item.team}: {item.actual} → {item.predicted.toFixed(1)} wins
                      </li>
                    ))}
                </ul>
              </div>

              <div className="insight-card">
                <h4>Largest Discrepancies</h4>
                <ul>
                  {chartData
                    .sort((a, b) => Math.abs(b.actual - b.predicted) - Math.abs(a.actual - a.predicted))
                    .slice(0, 5)
                    .map((item, idx) => (
                      <li key={idx}>
                        {item.team}: {item.actual} actual, {item.predicted.toFixed(1)} predicted
                      </li>
                    ))}
                </ul>
              </div>

              <div className="insight-card">
                <h4>Overperforming Teams</h4>
                <ul>
                  {chartData
                    .filter(d => d.actual > d.predicted)
                    .sort((a, b) => (b.actual - b.predicted) - (a.actual - a.predicted))
                    .slice(0, 5)
                    .map((item, idx) => (
                      <li key={idx}>
                        {item.team}: +{(item.actual - item.predicted).toFixed(1)} wins
                      </li>
                    ))}
                </ul>
              </div>

              <div className="insight-card">
                <h4>Underperforming Teams</h4>
                <ul>
                  {chartData
                    .filter(d => d.actual < d.predicted)
                    .sort((a, b) => (a.actual - a.predicted) - (b.actual - b.predicted))
                    .slice(0, 5)
                    .map((item, idx) => (
                      <li key={idx}>
                        {item.team}: {(item.actual - item.predicted).toFixed(1)} wins
                      </li>
                    ))}
                </ul>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default ActualVsPredicted;
