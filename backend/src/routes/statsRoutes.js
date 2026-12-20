import { Router } from 'express';
import {
  fetchMatchStats,
  fetchPlayerPerformance,
  fetchStandings,
  fetchTeamPerformance,
  fetchTopAssists,
  fetchTopScorers,
  fetchTournamentStats,
} from '../controllers/statsController.js';

const router = Router();

router.get('/standings', fetchStandings);
router.get('/top-scorers', fetchTopScorers);
router.get('/top-assists', fetchTopAssists);
router.get('/players/:playerId', fetchPlayerPerformance);
router.get('/teams/:teamId', fetchTeamPerformance);
router.get('/tournaments', fetchTournamentStats);
router.get('/tournaments/:tournamentId', fetchTournamentStats);
router.get('/matches/:matchId', fetchMatchStats);

export default router;
