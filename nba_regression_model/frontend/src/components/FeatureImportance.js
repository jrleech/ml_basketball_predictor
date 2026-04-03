import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import './FeatureImportance.css';

function FeatureImportance({ features }) {
  const chartData = Object.entries(features).map(([feature, importance]) => ({
    name: feature.replace(/_/g, ' ').toUpperCase(),
    importance: parseFloat(importance.toFixed(2)),
    fullName: feature
  }));

  const COLORS = [
    '#667eea',
    '#764ba2',
    '#f093fb',
    '#4facfe',
    '#43e97b',
    '#fa709a',
    '#fee140',
    '#30cfd0',
    '#a8edea',
    '#fed6e3'
  ];

  const getFeatureDescription = (feature) => {
    const descriptions = {
      'three_point_pct': 'Percentage of 3-point attempts made',
      'rebounds_pg': 'Average rebounds per game',
      'turnovers_pg': 'Average turnovers per game (lower is better)',
      'free_throw_pct': 'Percentage of free throws made',
      'field_goal_pct': 'Percentage of field goal attempts made',
      'assists_pg': 'Average assists per game',
      'steals_pg': 'Average steals per game',
      'blocks_pg': 'Average blocks per game',
      'points_pg': 'Average points per game',
      'true_shooting_pct': 'Overall shooting efficiency metric'
    };
    return descriptions[feature] || feature;
  };

  return (
    <div className="feature-importance">
      <h2>Model Feature Importance</h2>
      <p className="subtitle">
        How much each statistic contributes to predicting team wins
      </p>

      <div className="charts-grid">
        <div className="chart-container">
          <h3>Feature Importance (Bar Chart)</h3>
          <ResponsiveContainer width="100%" height={500}>
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 5, right: 30, left: 200, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={180} />
              <Tooltip
                formatter={(value) => `${value.toFixed(2)}%`}
                contentStyle={{ backgroundColor: '#f9f9f9', border: '1px solid #ccc' }}
              />
              <Bar dataKey="importance" fill="#667eea" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container">
          <h3>Feature Importance (Pie Chart)</h3>
          <ResponsiveContainer width="100%" height={500}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, importance }) => `${name}: ${importance}%`}
                outerRadius={120}
                fill="#8884d8"
                dataKey="importance"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => `${value.toFixed(2)}%`}
                contentStyle={{ backgroundColor: '#f9f9f9', border: '1px solid #ccc' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="feature-details">
        <h3>Detailed Feature Breakdown</h3>
        <div className="features-list">
          {chartData.map((item, index) => (
            <div key={item.fullName} className="feature-item">
              <div className="feature-header">
                <div className="feature-number">#{index + 1}</div>
                <div
                  className="feature-color"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                ></div>
                <div className="feature-name">{item.name}</div>
                <div className="feature-percentage">{item.importance}%</div>
              </div>
              <div className="feature-description">
                {getFeatureDescription(item.fullName)}
              </div>
              <div className="feature-bar">
                <div
                  className="feature-bar-fill"
                  style={{
                    width: `${item.importance}%`,
                    backgroundColor: COLORS[index % COLORS.length]
                  }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="insights-box">
        <h3>Key Insights</h3>
        <ul>
          <li>
            The top 3 features ({chartData.slice(0, 3).map(d => d.name.toLowerCase()).join(', ')}) account for{' '}
            {(chartData.slice(0, 3).reduce((sum, item) => sum + item.importance, 0)).toFixed(1)}% of model importance
          </li>
          <li>
            All 10 features are considered important for prediction, with no single factor dominating
          </li>
          <li>
            Shooting efficiency metrics (FG%, 3PT%, FT%, TS%) collectively represent{' '}
            {(
              features['field_goal_pct'] +
              features['three_point_pct'] +
              features['free_throw_pct'] +
              features['true_shooting_pct']
            ).toFixed(1)}
            % of importance
          </li>
          <li>
            Ball handling (turnovers, assists, steals) significantly impacts team success
          </li>
        </ul>
      </div>
    </div>
  );
}

export default FeatureImportance;
