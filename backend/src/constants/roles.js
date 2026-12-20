export const ROLES = {
  PLAYER: 'player',
  TEAM_MANAGER: 'team_manager',
  TOURNAMENT_ORGANIZER: 'tournament_organizer',
  MATCH_OFFICIAL: 'match_official',
  SPONSOR: 'sponsor',
  ADMIN: 'admin',
};

export const ALL_ROLES = Object.values(ROLES);

// Admin accounts cannot be self-registered via the public signup endpoint
export const PUBLIC_REGISTER_ROLES = [
  ROLES.PLAYER,
  ROLES.TEAM_MANAGER,
  ROLES.TOURNAMENT_ORGANIZER,
  ROLES.MATCH_OFFICIAL,
  ROLES.SPONSOR,
];

export const PLAYER_POSITIONS = ['GK', 'DEF', 'MID', 'FWD'];
