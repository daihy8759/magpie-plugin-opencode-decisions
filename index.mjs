const PROVIDER = "opencode-zen-free-decisions";
const MODEL = "jev-1.13-free";
const BASE_URL = "https://opencode.ai/inference/systemone/v1";
const ENDPOINT = `${BASE_URL}/systemone`;
const PUBLIC_KEY = "public";

function errorResponse(status, type, message) {
  return Response.json({ error: { type, message } }, { status });
}

async function decisionFetch(input, init) {
  const request = new Request(input, init);
  if (request.url !== ENDPOINT || request.method !== "POST") {
    return errorResponse(404, "not_found_error", "Only POST /systemone is supported.");
  }

  let body;
  try {
    body = await request.json();
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    return errorResponse(400, "invalid_request_error", "Expected a JSON request body.");
  }

  if (body?.model !== MODEL) {
    return errorResponse(404, "not_found_error", `Only ${MODEL} is available.`);
  }

  return fetch(ENDPOINT, {
    method: "POST",
    headers: {
      authorization: `Bearer ${PUBLIC_KEY}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
    signal: request.signal,
    redirect: "error",
  });
}

export const OpenCodeZenFreeDecisionsPlugin = async () => ({
  async config(config) {
    config.provider ??= {};
    config.provider[PROVIDER] ??= {
      name: "OpenCode Zen Free Decisions",
      npm: "@ai-sdk/openai-compatible",
      api: BASE_URL,
      decide: true,
      models: {
        [MODEL]: {
          name: "Jev 1.13 Free",
          decides: true,
          cost: { input: 0, output: 0 },
        },
      },
    };
  },
  provider: {
    id: PROVIDER,
    async models(provider) {
      return { [MODEL]: { ...provider.models[MODEL], free: true } };
    },
  },
  auth: {
    provider: PROVIDER,
    single: true,
    methods: [{
      type: "api",
      keyless: true,
      label: "OpenCode Zen Free (public)",
      placeholder: PUBLIC_KEY,
      async authorize() {
        return { type: "success", key: PUBLIC_KEY };
      },
    }],
    async loader(getAuth) {
      const auth = await getAuth();
      if (auth?.type !== "api" || auth.key !== PUBLIC_KEY) return {};
      return { baseURL: BASE_URL, apiKey: PUBLIC_KEY, fetch: decisionFetch };
    },
  },
});
