import Match from '../models/Match.js';
import Team from '../models/Team.js';
import User from '../models/User.js';

export const syncTeamStatsSummary = async (teamIds, session = null) => {
  for (const teamId of teamIds) {
    const matches = await Match.find({
      status: 'completed',
      $or: [{ teamA: teamId }, { teamB: teamId }],
    }).session(session || null);

    let wins = 0;
    let draws = 0;
    let losses = 0;
    let goalsFor = 0;
    let goalsAgainst = 0;

    for (const m of matches) {
      const isTeamA = m.teamA.toString() === teamId.toString();
      const gf = isTeamA ? m.score.teamA : m.score.teamB;
      const ga = isTeamA ? m.score.teamB : m.score.teamA;
      goalsFor += gf;
      goalsAgainst += ga;
      if (gf > ga) wins += 1;
      else if (gf === ga) draws += 1;
      else losses += 1;
    }

    await Team.findByIdAndUpdate(
      teamId,
      {
        statsSummary: {
          matchesPlayed: matches.length,
          wins,
          draws,
          losses,
          goalsFor,
          goalsAgainst,
          points: wins * 3 + draws,
        },
      },
      session ? { session } : undefined
    );
  }
};

export const syncPlayerStatsSummary = async (playerIds, session = null) => {
  for (const playerId of playerIds) {
    const matches = await Match.find({
      status: 'completed',
      $or: [
        { 'lineups.teamA.playerId': playerId },
        { 'lineups.teamB.playerId': playerId },
        { 'events.playerId': playerId },
        { 'events.assistBy': playerId },
        { 'events.substitutedFor': playerId },
      ],
    }).session(session || null);

    let goals = 0;
    let assists = 0;
    let yellowCards = 0;
    let redCards = 0;

    for (const m of matches) {
      for (const ev of m.events) {
        if (ev.playerId?.toString() === playerId.toString()) {
          if (ev.type === 'goal') goals += 1;
          if (ev.type === 'yellow_card') yellowCards += 1;
          if (ev.type === 'red_card') redCards += 1;
        }
        if (ev.type === 'goal' && ev.assistBy?.toString() === playerId.toString()) {
          assists += 1;
        }
      }
    }

    await User.findByIdAndUpdate(
      playerId,
      {
        statsSummary: {
          matchesPlayed: matches.length,
          goals,
          assists,
          yellowCards,
          redCards,
        },
      },
      session ? { session } : undefined
    );
  }
};
