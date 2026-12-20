import connectDB, { mongoose } from '../../backend/src/config/db.js';
import User from '../../backend/src/models/User.js';
import Team from '../../backend/src/models/Team.js';
import Venue from '../../backend/src/models/Venue.js';
import Tournament from '../../backend/src/models/Tournament.js';
import Match from '../../backend/src/models/Match.js';
import { syncPlayerStatsSummary, syncTeamStatsSummary } from '../../backend/src/services/statsSyncService.js';

const upsertUser = async (data) => {
  let user = await User.findOne({ email: data.email });
  if (!user) user = await User.create(data);
  return user;
};

const runSeed = async () => {
  await connectDB();

  const organizer = await upsertUser({
    name: 'Demo Organizer',
    email: 'organizer@demo.pitchside.com',
    passwordHash: 'Demo1234',
    roles: ['tournament_organizer'],
    profile: { city: 'Wah Cantt' },
  });
  const official = await upsertUser({
    name: 'Referee Kamran',
    email: 'referee@demo.pitchside.com',
    passwordHash: 'Demo1234',
    roles: ['match_official'],
    profile: { city: 'Wah Cantt' },
  });

  const playerDefs = [
    ['Zain Strikers', 'zain@demo.pitchside.com', 'FWD'],
    ['Bilal Mid', 'bilal@demo.pitchside.com', 'MID'],
    ['Hamza Wing', 'hamza@demo.pitchside.com', 'FWD'],
    ['Saad Def', 'saad@demo.pitchside.com', 'DEF'],
    ['Usman Keeper', 'usman@demo.pitchside.com', 'GK'],
    ['Tariq Flash', 'tariq@demo.pitchside.com', 'FWD'],
    ['Fahad Playmaker', 'fahad@demo.pitchside.com', 'MID'],
    ['Noman Stopper', 'noman@demo.pitchside.com', 'DEF'],
  ];

  const players = [];
  for (const [name, email, position] of playerDefs) {
    players.push(
      await upsertUser({
        name,
        email,
        passwordHash: 'Demo1234',
        roles: ['player', 'team_manager'],
        profile: { position, city: 'Wah Cantt', age: 21 },
      })
    );
  }

  const teamConfigs = [
    { name: 'Wah Falcons FC', shortCode: 'WFFC', manager: players[0], members: [players[0], players[1]] },
    { name: 'Taxila Titans', shortCode: 'TTFC', manager: players[2], members: [players[2], players[3]] },
    { name: 'Cantt Rovers', shortCode: 'CRFC', manager: players[4], members: [players[4], players[5]] },
    { name: 'Lalarukh United', shortCode: 'LUFC', manager: players[6], members: [players[6], players[7]] },
  ];

  const teams = [];
  for (const cfg of teamConfigs) {
    let t = await Team.findOne({ name: cfg.name });
    if (!t) {
      t = await Team.create({
        name: cfg.name,
        shortCode: cfg.shortCode,
        city: 'Wah Cantt',
        managerId: cfg.manager._id,
        roster: cfg.members.map((m, i) => ({
          playerId: m._id,
          teamRole: i === 0 ? 'captain' : 'player',
          position: m.profile.position,
          jerseyNumber: i + 9,
        })),
      });
    }
    teams.push(t);
  }

  let venue = await Venue.findOne({ name: 'POF Sports Complex', city: 'Wah Cantt' });
  if (!venue) {
    venue = await Venue.create({
      name: 'POF Sports Complex',
      city: 'Wah Cantt',
      surface: 'grass',
      capacity: 1200,
      createdBy: organizer._id,
    });
  }

  let tournament = await Tournament.findOne({ name: 'Wah Grassroots Premier League' });
  if (!tournament) {
    tournament = await Tournament.create({
      name: 'Wah Grassroots Premier League',
      location: 'Wah Cantt',
      format: 'league',
      startDate: new Date('2026-04-01'),
      endDate: new Date('2026-06-30'),
      organizerId: organizer._id,
      registeredTeams: teams.map((t) => t._id),
      status: 'ongoing',
    });
  }

  const existingMatches = await Match.countDocuments({ tournamentId: tournament._id });
  if (existingMatches === 0) {
    const base = new Date('2026-04-05T16:00:00Z').getTime();
    const day = 86400000;
    const matchSeeds = [
      {
        a: 0, b: 1, sA: 3, sB: 1, offset: 0, status: 'completed',
        events: [
          { type: 'goal', minute: 14, teamId: teams[0]._id, playerId: players[0]._id, assistBy: players[1]._id },
          { type: 'goal', minute: 41, teamId: teams[0]._id, playerId: players[0]._id, assistBy: players[1]._id },
          { type: 'goal', minute: 62, teamId: teams[1]._id, playerId: players[2]._id },
          { type: 'goal', minute: 83, teamId: teams[0]._id, playerId: players[1]._id },
        ],
      },
      {
        a: 2, b: 3, sA: 2, sB: 2, offset: 2 * day, status: 'completed',
        events: [
          { type: 'goal', minute: 20, teamId: teams[2]._id, playerId: players[5]._id },
          { type: 'goal', minute: 48, teamId: teams[3]._id, playerId: players[6]._id },
          { type: 'goal', minute: 70, teamId: teams[2]._id, playerId: players[5]._id },
          { type: 'goal', minute: 88, teamId: teams[3]._id, playerId: players[6]._id },
          { type: 'yellow_card', minute: 55, teamId: teams[3]._id, playerId: players[7]._id },
        ],
      },
      {
        a: 0, b: 2, sA: 2, sB: 0, offset: 4 * day, status: 'completed',
        events: [
          { type: 'goal', minute: 19, teamId: teams[0]._id, playerId: players[0]._id, assistBy: players[1]._id },
          { type: 'goal', minute: 76, teamId: teams[0]._id, playerId: players[1]._id },
        ],
      },
      {
        a: 1, b: 3, sA: 1, sB: 0, offset: 6 * day, status: 'completed',
        events: [{ type: 'goal', minute: 52, teamId: teams[1]._id, playerId: players[2]._id }],
      },
    ];

    for (let i = 0; i < matchSeeds.length; i++) {
      const m = matchSeeds[i];
      await Match.create({
        tournamentId: tournament._id,
        round: `Matchday ${i + 1}`,
        teamA: teams[m.a]._id,
        teamB: teams[m.b]._id,
        venueId: venue._id,
        officialId: official._id,
        scheduledAt: new Date(base + m.offset),
        status: m.status,
        score: { teamA: m.sA, teamB: m.sB },
        events: m.events,
        reportSubmittedBy: official._id,
        reportSubmittedAt: new Date(),
      });
    }

    await syncTeamStatsSummary(teams.map((t) => t._id));
    await syncPlayerStatsSummary(players.map((p) => p._id));
  }

  console.log('Demo seed complete! Password for @demo.pitchside.com accounts: Demo1234');
  await mongoose.disconnect();
};

runSeed().catch((err) => {
  console.error(err);
  process.exit(1);
});
