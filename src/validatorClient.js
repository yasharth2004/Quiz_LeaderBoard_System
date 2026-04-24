import { normalizeResponse } from "./quizLeaderboard.js";

const MANDATORY_DELAY_MS = 5000;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildHeaders({ apiKey, authToken }) {
  const headers = { "Content-Type": "application/json" };

  if (apiKey) {
    headers["x-api-key"] = apiKey;
  }

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  return headers;
}

export async function pollValidator({ baseUrl, regNo, apiKey, authToken, pollCount }) {
  if (pollCount !== 10) {
    throw new Error("pollCount must be exactly 10 for this assignment");
  }

  const allEntries = [];

  for (let poll = 0; poll < pollCount; poll += 1) {
    const url = new URL(`${baseUrl}/quiz/messages`);
    url.searchParams.set("regNo", regNo);
    url.searchParams.set("poll", String(poll));

    const response = await fetch(url, {
      method: "GET",
      headers: buildHeaders({ apiKey, authToken })
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`Validator request failed (poll ${poll}): ${response.status} ${body}`);
    }

    const json = await response.json();
    const normalized = normalizeResponse(json);
    allEntries.push(...normalized);

    // Mandatory delay between polls.
    if (poll < pollCount - 1) {
      await sleep(MANDATORY_DELAY_MS);
    }
  }

  return allEntries;
}

let hasSubmitted = false;

export async function submitResult({ baseUrl, regNo, leaderboard, apiKey, authToken }) {
  if (hasSubmitted) {
    throw new Error("Submit can only be called once per execution");
  }

  const submitUrl = `${baseUrl}/quiz/submit`;

  const payload = {
    regNo,
    leaderboard
  };

  const response = await fetch(submitUrl, {
    method: "POST",
    headers: buildHeaders({ apiKey, authToken }),
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Submit failed: ${response.status} ${body}`);
  }

  hasSubmitted = true;

  let json = null;
  const text = await response.text();
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = text;
    }
  }

  return {
    skipped: false,
    status: response.status,
    response: json
  };
}
