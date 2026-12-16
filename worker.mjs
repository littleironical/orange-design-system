const fileKey = "I5hXcTHZqKr1ON8GFVzxHV";
export default {
  async fetch(request, env) {
    if (request.method !== "POST" || new URL(request.url).pathname !== "/figma") {
      return new Response("Use POST /figma", {status: 404});
    }
    const data = await request.json().catch(() => null);
    if (!env.FIGMA_PASSCODE || data?.passcode !== env.FIGMA_PASSCODE) {
      return new Response("Denied", {status: 403});
    }
    if (data.event_type === "PING") return new Response("OK");
    if (data.event_type !== "LIBRARY_PUBLISH" || data.file_key !== fileKey) {
      return new Response("Ignored", {status: 202});
    }
    const result = await fetch("https://api.github.com/repos/" + env.GITHUB_REPO + "/dispatches", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + env.DISPATCH_TOKEN,
        "User-Agent": "orange-library-sync",
        "Content-Type": "application/json",
        "Accept": "application/vnd.github+json"
      },
      body: JSON.stringify({event_type: "figma-library-publish"})
    });
    if (!result.ok) {
      console.error("Dispatch failed", result.status);
      return new Response("Dispatch failed", {status: 502});
    }
    return new Response("Queued", {status: 202});
  }
};
