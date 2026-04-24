import { getConfig } from "./config.js";
import {
  dedupeByRoundAndParticipant,
  aggregateScores,
  buildLeaderboard,
  computeTotalScore
} from "./quizLeaderboard.js";
import { pollValidator, submitResult } from "./validatorClient.js";

async function main() {
  const config = getConfig();

  const entries = await pollValidator(config);
  const deduped = dedupeByRoundAndParticipant(entries);
  const aggregated = aggregateScores(deduped);
  const leaderboard = buildLeaderboard(aggregated);
  const totalScore = computeTotalScore(leaderboard);

  const result = {
    leaderboard,
    totalScore
  };

  console.log("Final Result:");
  console.log(JSON.stringify(result, null, 2));

  const submitResponse = await submitResult({
    baseUrl: config.baseUrl,
    regNo: config.regNo,
    leaderboard,
    apiKey: config.apiKey,
    authToken: config.authToken
  });

  console.log("Submission successful:");
  console.log(JSON.stringify(submitResponse, null, 2));
}

main().catch((error) => {
  console.error("Execution failed:", error.message);
  process.exitCode = 1;
});
