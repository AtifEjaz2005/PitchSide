export const ROLE_OPTIONS = [
  { value: 'player', label: 'Player', desc: 'Join teams & track match stats' },
  { value: 'team_manager', label: 'Team Manager', desc: 'Manage squads & Starting XI' },
  { value: 'tournament_organizer', label: 'Tournament Organizer', desc: 'Create leagues & schedules' },
  { value: 'match_official', label: 'Match Official / Referee', desc: 'Submit post-match reports' },
  { value: 'sponsor', label: 'Sponsor', desc: 'Discover talent & send offers' },
];

export const ROLE_LABELS = {
  player: 'Player',
  team_manager: 'Team Manager',
  tournament_organizer: 'Organizer',
  match_official: 'Match Official',
  sponsor: 'Sponsor',
  admin: 'Administrator',
};

export const PLAYER_POSITIONS = ['GK', 'DEF', 'MID', 'FWD'];
