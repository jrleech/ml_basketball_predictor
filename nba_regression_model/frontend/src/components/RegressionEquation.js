import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import './RegressionEquation.css';

function RegressionEquation({ apiBase }) {
  const [equation, setEquation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadEquation = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${apiBase}/equation`);
      setEquation(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load equation: ' + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [apiBase]);

  useEffect(() => {
    loadEquation();
  }, [loadEquation]);

  return (
    <div className="regression-equation">
      <h2>Regression Equation</h2>

      {loading && <p className="loading">Loading equation...</p>}

      {error && <p className="error">{error}</p>}

      {equation && (
        <>
          <div className="equation-info">
            <div className="info-card">
              <h3>Model Information</h3>
              <p><strong>Type:</strong> {equation.model_type}</p>
              <p><strong>R² Score:</strong> {equation.r2_score.toFixed(4)}</p>
              <p>This explains {(equation.r2_score * 100).toFixed(1)}% of the variance in NBA team wins</p>
            </div>
          </div>

          <div className="equation-display">
            <h3>Linear Regression Equation</h3>
            <p className="subtitle">
              (Simplified linear model for interpretability - we use Gradient Boosting in production for better accuracy)
            </p>
            <pre className="equation-formula">{equation.equation}</pre>
          </div>

          <div className="coefficients-table">
            <h3>Feature Coefficients</h3>
            <table>
              <thead>
                <tr>
                  <th>Feature</th>
                  <th>Coefficient</th>
                  <th>Interpretation</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(equation.coefficients).map(([feature, coef]) => (
                  <tr key={feature}>
                    <td className="feature-name">{feature.replace(/_/g, ' ').toUpperCase()}</td>
                    <td className={coef > 0 ? 'positive' : 'negative'}>
                      {coef > 0 ? '+' : ''}{coef.toFixed(4)}
                    </td>
                    <td className="interpretation">
                      {Math.abs(coef).toFixed(4)} × 1 unit increase
                      {coef > 0 ? ' increases' : ' decreases'} wins by {Math.abs(coef).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="intercept-info">
            <h3>Intercept Value</h3>
            <p className="intercept-value">{equation.intercept.toFixed(2)}</p>
            <p className="intercept-desc">
              Baseline predicted wins when all features are at their scaled mean value
            </p>
          </div>

          <div className="explanation-box">
            <h3>How to Read This Equation</h3>
            <ul>
              <li>
                <strong>Positive coefficients</strong> mean that higher values of that stat lead to more wins
              </li>
              <li>
                <strong>Negative coefficients</strong> mean that higher values of that stat are associated with fewer wins
              </li>
              <li>
                The <strong>magnitude</strong> of the coefficient shows how important that stat is
              </li>
              <li>
                Features are <strong>standardized</strong>, so coefficients reflect the impact of one standard deviation change
              </li>
              <li>
                This is a <strong>linear approximation</strong> - the actual model (Gradient Boosting) captures non-linear relationships
              </li>
            </ul>
          </div>

          <div className="example-box">
            <h3>Example Calculation</h3>
            <p>For a team with average stats (scaled values near 0), the prediction would be approximately:</p>
            <p className="example-formula">
              Wins ≈ {equation.intercept.toFixed(2)} + 0 + 0 + ... ≈ {equation.intercept.toFixed(1)} wins
            </p>
            <p>
              Each stat's actual contribution varies based on how far it deviates from the league average.
            </p>
          </div>
        </>
      )}
    </div>
  );
}

export default RegressionEquation;
