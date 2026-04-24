const DEFAULT_POLL_COUNT = 10;
const DEFAULT_BASE_URL = "https://devapigw.vidalhealthtpa.com/srm-quiz-task";

function parsePollCount(value) {
  if (!value) {
    return DEFAULT_POLL_COUNT;
  }

  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error("POLL_COUNT must be a positive integer");
  }

  return parsed;
}

export function getConfig() {
  const regNo = process.env.REG_NO;
  if (!regNo) {
    throw new Error("REG_NO is required");
  }

  const baseUrl = process.env.BASE_URL || DEFAULT_BASE_URL;

  return {
    regNo,
    baseUrl,
    apiKey: process.env.API_KEY || null,
    authToken: process.env.AUTH_TOKEN || null,
    pollCount: parsePollCount(process.env.POLL_COUNT)
  };
}
