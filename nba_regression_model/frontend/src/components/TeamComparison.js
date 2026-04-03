import React, { useState } from 'react';
import axios from 'axios';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import './TeamComparison.css';

function TeamComparison({ teams, apiBase }) {
  const [selectedTeam1, setSelectedTeam1] = useState(teams[0]?.team_name || '');
  const [selectedTeam2, setSelectedTeam2] = useState(teams[1]?.team_name || '');
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleCompare = async () => {
    if (!selectedTeam1 || !selectedTeam2) {
      setError('Please select two teams');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const team1 = teams.find(t => t.team_name === selectedTeam1);
      const team2 = teams.find(t => t.team_name === selectedTeam2);

      if (!team1 || !team2) {
        setError('Selected team not found');
        return;
      }

      const team1Stats = {
        three_point_pct: team1.three_point_pct,
        rebounds_pg: team1.rebounds_pg,
        turnovers_pg: team1.turnovers_pg,
        free_throw_pct: team1.free_throw_pct,
        field_goal_pct: team1.field_goal_pct,
        assists_pg: team1.assists_pg,
        steals_pg: team1.steals_pg,
        blocks_pg: team1.blocks_pg,
        points_pg: team1.points_pg,
        true_shooting_pct: team1.true_shooting_pct
      };

      const team2Stats = {
        three_point_pct: team2.three_point_pct,
        rebounds_pg: team2.rebounds_pg,
        turnovers_pg: team2.turnovers_pg,
        free_throw_pct: team2.free_throw_pct,
        field_goal_pct: team2.field_goal_pct,
        assists_pg: team2.assists_pg,
        steals_pg: team2.steals_pg,
        blocks_pg: team2.blocks_pg,
        points_pg: team2.points_pg,
        true_shooting_pct: team2.true_shooting_pct
      };

      const response = await axios.post(`${apiBase}/compare`, {
        team1: team1Stats,
        team2: team2Stats,
        team1_name: selectedTeam1,
        team2_name: selectedTeam2
      });

      setComparison(response.data);
    } catch (err) {
      setError('Failed to compare teams: ' + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const prepareChartData = () => {
    if (!comparison) return [];

    const stats = [
      'three_point_pct',
      'field_goal_pct',
      'free_throw_pct',
      'assists_pg',
      'rebounds_pg',
      'steals_pg',
      'blocks_pg',
      'true_shooting_pct'
    ];

    return stats.map(stat => ({
      stat: stat.replace(/_/g, ' ').toUpperCase(),
      [selectedTeam1]: Math.round(comparison.team1.stats[stat] * 10) / 10,
      [selectedTeam2]: Math.round(comparison.team2.stats[stat] * 10) / 10
    }));
  };

  const prepareRadarData = () => {
    if (!comparison) return [];

    const radarStats = [
      { key: 'three_point_pct', name: '3PT%' },
      { key: 'field_goal_pct', name: 'FG%' },
      { key: 'free_throw_pct', name: 'FT%' },
      { key: 'assists_pg', name: 'AST' },
      { key: 'rebounds_pg', name: 'REB' },
      { key: 'steals_pg', name: 'STL' },
      { key: 'blocks_pg', name: 'BLK' },
      { key: 'true_shooting_pct', name: 'TS%' }
    ];

    return radarStats.map(stat => ({
      subject: stat.name,
      [selectedTeam1]: Math.round(comparison.team1.stats[stat.key] * 10) / 10,
      [selectedTeam2]: Math.round(comparison.team2.stats[stat.key] * 10) / 10,
      fullMark: Math.max(
        comparison.team1.stats[stat.key],
        comparison.team2.stats[stat.key]
      ) * 1.1
    }));
  };

  const COLORS = ['#667eea', '#764ba2'];

  return (
    <div className="team-comparison">
      <h2>Compare NBA Teams</h2>

      <div className="comparison-controls">
        <div className="team-selector">
          <label>Team 1:</label>
          <select
            value={selectedTeam1}
            onChange={(e) => setSelectedTeam1(e.target.value)}
          >
            {teams.map(team => (
              <option key={team.team_name} value={team.team_name}>
                {team.team_name}
              </option>
            ))}
          </select>
        </div>

        <div className="team-selector">
          <label>Team 2:</label>
          <select
            value={selectedTeam2}
            onChange={(e) => setSelectedTeam2(e.target.value)}
          >
            {teams.map(team => (
              <option key={team.team_name} value={team.team_name}>
                {team.team_name}
              </option>
            ))}
          </select>
        </div>

        <button onClick={handleCompare} disabled={loading}>
          {loading ? 'Comparing...' : 'Compare Teams'}
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {comparison && (
        <div className="comparison-results">
          <div className="prediction-cards">
            <div className="prediction-card team1">
              <h3>{comparison.team1.name}</h3>
              <div className="wins-prediction">
                <p className="label">Predicted Wins</p>
                <p className="value">{comparison.team1.predicted_wins}</p>
              </div>
            </div>

            <div className="vs-badge">VS</div>

            <div className="prediction-card team2">
              <h3>{comparison.team2.name}</h3>
              <div className="wins-prediction">
                <p className="label">Predicted Wins</p>
                <p className="value">{comparison.team2.predicted_wins}</p>
              </div>
            </div>
          </div>

          <div className="comparison-winner">
            <p>
              {comparison.winner === 'Tie'
                ? 'These teams are evenly matched!'
                : `${comparison.winner} by ${comparison.difference} wins`}
            </p>
          </div>

          <div className="charts-container">
            <div className="chart">
              <h3>Stat Comparison</h3>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={prepareChartData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="stat"
                    angle={-45}
                    textAnchor="end"
                    height={100}
                  />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey={selectedTeam1} fill={COLORS[0]} />
                  <Bar dataKey={selectedTeam2} fill={COLORS[1]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="chart">
              <h3>Radar Comparison</h3>
              <ResponsiveContainer width="100%" height={400}>
                <RadarChart data={prepareRadarData()}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="subject" />
                  <PolarRadiusAxis />
                  <Radar
                    name={selectedTeam1}
                    dataKey={selectedTeam1}
                    stroke={COLORS[0]}
                    fill={COLORS[0]}
                    fillOpacity={0.6}
                  />
                  <Radar
                    name={selectedTeam2}
                    dataKey={selectedTeam2}
                    stroke={COLORS[1]}
                    fill={COLORS[1]}
                    fillOpacity={0.6}
                  />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="stats-table">
            <h3>Detailed Statistics</h3>
            <table>
              <thead>
                <tr>
                  <th>Statistic</th>
                  <th>{selectedTeam1}</th>
                  <th>{selectedTeam2}</th>
                  <th>Difference</th>
                </tr>
              </thead>
              <tbody>
                {[
                  'three_point_pct',
                  'field_goal_pct',
                  'free_throw_pct',
                  'points_pg',
                  'assists_pg',
                  'rebounds_pg',
                  'steals_pg',
                  'blocks_pg',
                  'turnovers_pg',
                  'true_shooting_pct'
                ].map(stat => {
                  const val1 = comparison.team1.stats[stat];
                  const val2 = comparison.team2.stats[stat];
                  const diff = Math.abs(val1 - val2).toFixed(2);
                  const winner = val1 > val2 ? 'team1' : val2 > val1 ? 'team2' : '';

                  return (
                    <tr key={stat}>
                      <td>{stat.replace(/_/g, ' ').toUpperCase()}</td>
                      <td className={winner === 'team1' ? 'winner' : ''}>
                        {val1.toFixed(2)}
                      </td>
                      <td className={winner === 'team2' ? 'winner' : ''}>
                        {val2.toFixed(2)}
                      </td>
                      <td>{diff}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default TeamComparison;
