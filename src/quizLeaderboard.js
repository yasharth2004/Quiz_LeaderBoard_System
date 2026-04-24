function toNumberScore(value) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    throw new Error(`Invalid score value: ${String(value)}`);
  }
  return parsed;
}

function normalizeEntry(raw) {
  // This allows flexible API payload formats until exact contract is shared.
  const roundId = raw.roundId ?? raw.round_id ?? raw.round?.id;
  const participant = raw.participant ?? raw.user ?? raw.username ?? raw.player;
  const score = raw.score ?? raw.points ?? raw.value;

  if (roundId == null || participant == null || score == null) {
    throw new Error(`Unable to normalize entry: ${JSON.stringify(raw)}`);
  }

  return {
    roundId: String(roundId),
    participant: String(participant),
    score: toNumberScore(score)
  };
}

export function normalizeResponse(responseJson) {
  // Expected response shape:
  // { regNo, setId, pollIndex, events: [{ roundId, participant, score }] }
  const entries = responseJson?.events;

  if (!Array.isArray(entries)) {
    throw new Error(`Unexpected API response format: ${JSON.stringify(responseJson)}`);
  }

  return entries.map(normalizeEntry);
}

export function dedupeByRoundAndParticipant(entries) {
  const unique = new Map();

  for (const entry of entries) {
    const key = `${entry.roundId}::${entry.participant}`;
    if (!unique.has(key)) {
      unique.set(key, entry);
    }
  }

  return Array.from(unique.values());
}

export function aggregateScores(entries) {
  const byParticipant = new Map();

  for (const entry of entries) {
    const current = byParticipant.get(entry.participant) || 0;
    byParticipant.set(entry.participant, current + entry.score);
  }

  return Array.from(byParticipant.entries()).map(([participant, totalScore]) => ({
    participant,
    totalScore
  }));
}

export function buildLeaderboard(aggregatedScores) {
  return [...aggregatedScores].sort((a, b) => {
    if (b.totalScore !== a.totalScore) {
      return b.totalScore - a.totalScore;
    }

    return a.participant.localeCompare(b.participant);
  });
}

export function computeTotalScore(leaderboard) {
  return leaderboard.reduce((sum, item) => sum + item.totalScore, 0);
}
