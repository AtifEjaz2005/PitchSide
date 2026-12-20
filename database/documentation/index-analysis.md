# PitchSide Index Analysis

| Collection | Index Name | Indexed Fields | Type | Purpose & Query Supported |
| :--- | :--- | :--- | :--- | :--- |
| `users` | `email_1` | `{ email: 1 }` | Unique | Fast O(log n) login lookup & duplicate email prevention |
| `users` | `roles_1_statsSummary.goals_-1` | `{ roles: 1, "statsSummary.goals": -1 }` | Compound | Sponsor talent search filtered by role & sorted by goals |
| `users` | `user_text_search` | `{ name: "text", "profile.bio": "text" }` | Text | Full-text player bio & name discovery |
| `teams` | `name_1` | `{ name: 1 }` | Unique | Unique club name enforcement & lookup |
| `teams` | `managerId_1` | `{ managerId: 1 }` | Single | Retrieve teams managed by a user |
| `teams` | `roster.playerId_1` | `{ "roster.playerId": 1 }` | Multikey | Lookup all teams a player belongs to |
| `tournaments` | `organizerId_1_status_1` | `{ organizerId: 1, status: 1 }` | Compound | Organizer dashboard tournament filtering |
| `tournaments` | `status_1_startDate_1` | `{ status: 1, startDate: 1 }` | Compound | Public upcoming/ongoing tournaments sorted by date |
| `tournaments` | `registeredTeams_1` | `{ registeredTeams: 1 }` | Multikey | Team tournament history lookup |
| `venues` | `name_1_city_1` | `{ name: 1, city: 1 }` | Unique Compound | Prevents duplicate venue names within the same city |
| `matches` | `tournamentId_1_status_1_scheduledAt_1` | `{ tournamentId: 1, status: 1, scheduledAt: 1 }` | Compound (ESR) | Tournament fixtures & standings `$match` filter |
| `matches` | `venueId_1_scheduledAt_1` | `{ venueId: 1, scheduledAt: 1 }` | Compound | Venue double-booking conflict check |
| `matches` | `teamA_1_scheduledAt_1` / `teamB_1_scheduledAt_1` | `{ teamA/B: 1, scheduledAt: 1 }` | Compound | Team schedule overlap conflict check |
| `matches` | `officialId_1_status_1_scheduledAt_1` | `{ officialId: 1, status: 1, scheduledAt: 1 }` | Compound (ESR) | Match official assigned fixtures list |
| `matches` | `events.playerId_1` | `{ "events.playerId": 1 }` | Multikey | Player match history & event filtering |
| `activity_log_buckets` | `category_1_bucketDate_1_bucketSeq_1` | `{ category: 1, bucketDate: 1, bucketSeq: 1 }` | Unique Compound | Bucket Pattern sequential append & lookup |
