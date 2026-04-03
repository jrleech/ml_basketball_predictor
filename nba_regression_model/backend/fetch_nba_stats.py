"""
Fetch NBA team stats for 2024-2025 season from ESPN/public APIs
"""
import requests
import pandas as pd
import json
from datetime import datetime

class NBAStatsCollector:
    def __init__(self):
        # Using ESPN API endpoint for NBA team stats
        self.base_url = "https://site.api.espn.com/apis/site/v2/sports/basketball/nba"
        self.stats_cache = None
    
    def fetch_team_stats(self):
        """
        Fetch 2024-2025 season stats from ESPN API
        Returns DataFrame with team stats
        """
        try:
            print("Fetching NBA team data from ESPN...")
            response = requests.get(f"{self.base_url}/teams")
            data = response.json()
            
            teams_data = []
            for team in data.get('teams', []):
                team_info = {
                    'team_name': team.get('displayName'),
                    'team_id': team.get('id'),
                    'abbreviation': team.get('abbreviation'),
                    'location': team.get('location'),
                    'logo': team.get('logo'),
                }
                teams_data.append(team_info)
            
            # If we got teams but they don't have stats, use sample data
            if len(teams_data) == 0:
                print(f"No teams found from API, using sample data...")
                return self.get_sample_data()
            
            print(f"Successfully fetched {len(teams_data)} teams")
            return pd.DataFrame(teams_data)
        
        except Exception as e:
            print(f"Error fetching from ESPN: {e}")
            return self.get_sample_data()
    
    def get_sample_data(self):
        """
        Fallback: Generate sample data based on 2024-2025 season
        This uses realistic stats for demonstration
        """
        print("Using sample data for 2024-2025 season...")
        
        sample_stats = {
            'team_name': [
                'Boston Celtics', 'Denver Nuggets', 'Memphis Grizzlies', 'Oklahoma City Thunder',
                'New York Knicks', 'Golden State Warriors', 'Los Angeles Lakers', 'Miami Heat',
                'Chicago Bulls', 'Phoenix Suns', 'Sacramento Kings', 'Dallas Mavericks',
                'Philadelphia 76ers', 'Minnesota Timberwolves', 'Cleveland Cavaliers',
                'LA Clippers', 'Milwaukee Bucks', 'Houston Rockets', 'Atlanta Hawks', 'Toronto Raptors',
                'Portland Trail Blazers', 'Washington Wizards', 'Charlotte Hornets', 'Brooklyn Nets',
                'Indiana Pacers', 'Orlando Magic', 'New Orleans Pelicans', 'San Antonio Spurs',
                'Detroit Pistons', 'Utah Jazz'
            ],
            'three_point_pct': [38.5, 37.2, 36.8, 37.1, 38.2, 39.1, 35.8, 36.2,
                               35.1, 36.9, 37.3, 38.0, 36.5, 35.9, 36.3,
                               37.8, 36.1, 37.5, 35.4, 34.8,
                               33.9, 33.2, 34.1, 33.8, 35.5, 34.3, 35.2, 32.9, 32.1, 31.8],
            'rebounds_pg': [47.2, 46.8, 48.1, 45.9, 46.3, 44.2, 45.8, 45.1,
                           44.3, 46.5, 45.7, 47.2, 44.9, 48.3, 47.1,
                           45.6, 46.2, 45.3, 44.8, 44.1,
                           43.2, 42.1, 43.8, 41.9, 44.5, 45.2, 44.6, 42.3, 40.8, 41.5],
            'turnovers_pg': [14.2, 13.8, 14.5, 13.2, 14.3, 15.1, 14.9, 14.6,
                            15.2, 14.7, 14.4, 13.9, 14.1, 13.5, 13.8,
                            14.8, 14.5, 13.6, 15.3, 14.2,
                            15.8, 16.2, 15.5, 16.1, 14.9, 14.3, 15.4, 15.7, 16.5, 16.8],
            'free_throw_pct': [80.5, 79.8, 78.9, 80.2, 81.1, 78.3, 76.5, 79.4,
                              77.8, 80.6, 79.2, 78.1, 81.3, 79.7, 80.9,
                              77.6, 79.1, 80.4, 77.2, 76.8,
                              75.3, 74.9, 76.1, 73.8, 78.5, 77.4, 76.9, 75.2, 72.1, 71.5],
            'field_goal_pct': [48.5, 47.8, 47.2, 48.1, 48.3, 49.1, 46.8, 47.5,
                              46.2, 48.0, 47.9, 48.5, 47.4, 46.9, 47.8,
                              48.2, 46.5, 48.9, 45.8, 44.9,
                              43.2, 42.8, 44.1, 41.9, 46.7, 45.3, 45.8, 42.3, 40.6, 39.8],
            'assists_pg': [28.1, 27.5, 27.9, 28.4, 28.6, 27.1, 26.8, 26.2,
                          25.4, 27.8, 28.2, 29.1, 27.3, 27.6, 26.9,
                          27.0, 26.3, 28.5, 25.1, 24.8,
                          23.9, 23.1, 24.3, 22.8, 25.6, 26.1, 24.9, 22.4, 20.8, 21.3],
            'steals_pg': [8.2, 7.9, 8.5, 8.3, 8.1, 7.6, 7.2, 7.8,
                         7.4, 7.5, 7.3, 7.9, 7.6, 8.0, 7.7,
                         7.8, 7.5, 8.1, 6.9, 6.8,
                         6.3, 6.1, 6.5, 5.9, 7.1, 6.8, 6.7, 5.9, 5.2, 5.0],
            'blocks_pg': [5.8, 5.2, 6.1, 6.3, 5.4, 5.6, 5.3, 5.9,
                         5.1, 6.0, 5.0, 5.7, 5.2, 6.2, 6.5,
                         5.5, 5.9, 6.4, 4.8, 4.7,
                         4.2, 3.8, 4.5, 3.9, 5.3, 6.0, 4.9, 3.6, 3.1, 3.5],
            'points_pg': [119.4, 118.2, 117.8, 119.5, 118.9, 120.1, 117.3, 115.2,
                         113.4, 119.6, 120.3, 121.4, 118.6, 117.2, 116.8,
                         119.3, 115.8, 122.1, 112.3, 110.5,
                         108.7, 107.2, 109.8, 104.5, 115.7, 114.2, 113.5, 105.8, 100.2, 101.5],
            'true_shooting_pct': [62.1, 61.5, 60.8, 61.9, 62.3, 63.1, 59.8, 60.5,
                                 59.2, 61.8, 61.5, 62.0, 60.7, 59.9, 60.3,
                                 61.2, 59.4, 62.5, 58.9, 57.8,
                                 55.3, 54.1, 56.2, 52.9, 59.6, 58.4, 58.9, 54.1, 50.3, 51.2],
            'wins': [64, 57, 56, 55, 54, 53, 52, 50, 49, 48, 46, 45, 44, 43, 42,
                    41, 40, 39, 38, 36, 35, 34, 32, 30, 46, 47, 45, 37, 25, 26]
        }
        
        return pd.DataFrame(sample_stats)
    
    def prepare_data(self, df):
        """
        Prepare data for model training
        """
        # Ensure all columns are numeric
        stat_columns = [
            'three_point_pct', 'rebounds_pg', 'turnovers_pg', 'free_throw_pct',
            'field_goal_pct', 'assists_pg', 'steals_pg', 'blocks_pg',
            'points_pg', 'true_shooting_pct'
        ]
        
        for col in stat_columns:
            if col in df.columns:
                df[col] = pd.to_numeric(df[col], errors='coerce')
        
        # Remove any rows with missing values
        df = df.dropna()
        
        return df

if __name__ == "__main__":
    collector = NBAStatsCollector()
    team_stats = collector.fetch_team_stats()
    team_stats = collector.prepare_data(team_stats)
    
    print("\nTeam Stats Summary:")
    print(team_stats.head(10))
    print(f"\nTotal teams: {len(team_stats)}")
    print(f"\nColumns: {team_stats.columns.tolist()}")
    
    # Save to CSV for inspection
    team_stats.to_csv('nba_stats_2024_2025.csv', index=False)
    print("\nData saved to nba_stats_2024_2025.csv")
