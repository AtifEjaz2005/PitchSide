import assert from 'node:assert/strict';

const BASE = 'http://localhost:5000/api';

const req = async (path, { method = 'GET', token = '', body = null } = {}) => {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
};

const run = async () => {
  const stamp = Date.now();
  console.log('=== PITCHSIDE 11-MODULE END-TO-END VERIFICATION ===\n');

  // 1. Health & MongoDB
  const health = await req('/health');
  assert.equal(health.status, 200);
  assert.equal(health.data.data.database, 'connected');
  console.log('[PASS] Health & MongoDB Atlas Connected');

  // 2. Module 1: Auth & Profile
  const reg = await req('/auth/register', {
    method: 'POST',
    body: {
      name: 'Verify User',
      email: `verify_${stamp}@test.com`,
      password: 'Password123',
      roles: ['player', 'team_manager', 'tournament_organizer', 'match_official', 'sponsor'],
      position: 'FWD',
    },
  });
  assert.equal(reg.status, 201);
  const token = reg.data.data.token;

  const me = await req('/auth/me', { token });
  assert.equal(me.status, 200);
  const prof = await req('/users/me/profile', {
    method: 'PUT',
    token,
    body: { city: 'Wah Cantt', bio: 'Verification test player' },
  });
  assert.equal(prof.status, 200);
  console.log('[PASS] Module 1: Auth, JWT Persistence & Profile Update');

  // RBAC check: non-admin blocked from /admin/overview
  const forbiddenAdmin = await req('/admin/overview', { token });
  assert.equal(forbiddenAdmin.status, 403);
  console.log('[PASS] Security RBAC: Non-admin blocked from Admin routes (403)');

  // 3. Module 2: Teams
  const tA = await req('/teams', {
    method: 'POST',
    token,
    body: { name: `Verify Alpha ${stamp}`, shortCode: 'VA1', city: 'Wah' },
  });
  const tB = await req('/teams', {
    method: 'POST',
    token,
    body: { name: `Verify Beta ${stamp}`, shortCode: 'VB2', city: 'Wah' },
  });
  assert.equal(tA.status, 201);
  assert.equal(tB.status, 201);
  const teamAId = tA.data.data.team._id;
  const teamBId = tB.data.data.team._id;
  console.log('[PASS] Module 2: Team Management');

  // 4. Module 3 & 4: Tournament, Venue & Conflict Detection
  const venue = await req('/venues', {
    method: 'POST',
    token,
    body: { name: `Verify Pitch ${stamp}`, city: 'Wah', surface: 'turf' },
  });
  assert.equal(venue.status, 201);
  const venueId = venue.data.data.venue._id;

  const tourn = await req('/tournaments', {
    method: 'POST',
    token,
    body: {
      name: `Verify Cup ${stamp}`,
      location: 'Wah',
      startDate: '2026-05-01',
      endDate: '2026-06-01',
    },
  });
  assert.equal(tourn.status, 201);
  const tournamentId = tourn.data.data.tournament._id;

  await req(`/tournaments/${tournamentId}/register-team`, {
    method: 'POST',
    token,
    body: { teamId: teamAId },
  });
  await req(`/tournaments/${tournamentId}/register-team`, {
    method: 'POST',
    token,
    body: { teamId: teamBId },
  });

  const matchTime = '2026-05-10T15:00:00.000Z';
  const fx1 = await req('/fixtures', {
    method: 'POST',
    token,
    body: { tournamentId, teamA: teamAId, teamB: teamBId, venueId, scheduledAt: matchTime },
  });
  assert.equal(fx1.status, 201);
  const matchId = fx1.data.data.match._id;

  // Verify double-booking fails with 409
  const fxConflict = await req('/fixtures', {
    method: 'POST',
    token,
    body: { tournamentId, teamA: teamAId, teamB: teamBId, venueId, scheduledAt: matchTime },
  });
  assert.equal(fxConflict.status, 409);
  console.log('[PASS] Modules 3 & 4: Tournaments, Venues & Conflict Prevention (409)');

  // 5. Modules 5 & 6: Starting XI & Post-Match Report
  const userId = reg.data.data.user.id;
  const lineup = await req(`/matches/${matchId}/lineup`, {
    method: 'PUT',
    token,
    body: { teamSide: 'teamA', players: [{ playerId: userId, position: 'FWD', jerseyNumber: 9 }] },
  });
  assert.equal(lineup.status, 200);

  const report = await req(`/matches/${matchId}/report`, {
    method: 'PUT',
    token,
    body: {
      scoreTeamA: 2,
      scoreTeamB: 1,
      events: [{ type: 'goal', minute: 30, teamId: teamAId, playerId: userId }],
    },
  });
  assert.equal(report.status, 200);
  console.log('[PASS] Modules 5 & 6: Starting XI Builder & Post-Match Result Logging');

  // 6. Module 7: Aggregation Standings & Scorers
  const standings = await req(`/stats/standings?tournamentId=${tournamentId}`);
  const scorers = await req(`/stats/top-scorers?tournamentId=${tournamentId}`);
  assert.equal(standings.status, 200);
  assert.equal(standings.data.data.standings.length, 2);
  assert.equal(scorers.data.data.scorers[0].goals, 1);
  console.log('[PASS] Module 7: MongoDB Aggregation Pipelines (Standings & Scorers)');

  // 7. Module 8: Post-Match Comments
  const comment = await req(`/comments/match/${matchId}`, {
    method: 'POST',
    token,
    body: { content: 'Great verification match!' },
  });
  assert.equal(comment.status, 201);
  console.log('[PASS] Module 8: Post-Match Comments');

  // 8. Module 9: Sponsorships
  const offer = await req('/sponsorships', {
    method: 'POST',
    token,
    body: {
      targetType: 'player',
      targetId: userId,
      title: 'Test Deal',
      offerAmount: 100,
      durationMonths: 3,
      terms: 'Demo sponsorship terms',
    },
  });
  assert.equal(offer.status, 201);
  console.log('[PASS] Module 9: Sponsorship Discovery & Offers');

  // 9. Module 11: Notifications & Feedback
  const notifs = await req('/notifications/my', { token });
  assert.equal(notifs.status, 200);
  assert.ok(notifs.data.data.notifications.length > 0);
  const fb = await req('/notifications/feedback', {
    method: 'POST',
    token,
    body: { subject: 'Verification Check', details: 'Automated test feedback' },
  });
  assert.equal(fb.status, 201);
  console.log('[PASS] Module 11: Persistent Notifications & Feedback');

  // 10. Module 10: Admin Login & Overview
  const adminLogin = await req('/auth/login', {
    method: 'POST',
    body: { email: 'admin@demo.pitchside.com', password: 'Admin1234' },
  });
  if (adminLogin.status === 200) {
    const adminOv = await req('/admin/overview', { token: adminLogin.data.data.token });
    assert.equal(adminOv.status, 200);
    console.log('[PASS] Module 10: Admin Panel & Audit Buckets');
  } else {
    console.log('[SKIP] Module 10 Admin test: run node ../database/seeders/seedAdmin.js first');
  }

  console.log('\nALL MODULES VERIFIED SUCCESSFULLY!');
};

run().catch((err) => {
  console.error('\n[FAIL] Verification Error:', err);
  process.exit(1);
});
