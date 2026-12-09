export type ManagedPage = { id: string; name: string; category?: string };

type MetaConfig = { appId: string; appSecret: string; redirectUri: string; graphVersion: string };

export function getMetaConfig(): MetaConfig {
  const { META_APP_ID, META_APP_SECRET, META_REDIRECT_URI, META_GRAPH_API_VERSION } = process.env;
  if (!META_APP_ID || !META_APP_SECRET || !META_REDIRECT_URI || !META_GRAPH_API_VERSION) {
    throw new Error("Configure META_APP_ID, META_APP_SECRET, META_REDIRECT_URI, and META_GRAPH_API_VERSION.");
  }
  return {
    appId: META_APP_ID,
    appSecret: META_APP_SECRET,
    redirectUri: META_REDIRECT_URI,
    graphVersion: META_GRAPH_API_VERSION.replace(/^v/, ""),
  };
}

export async function getManagedPages(accessToken: string): Promise<ManagedPage[]> {
  const { graphVersion } = getMetaConfig();
  const url = new URL(`/${graphVersion}/me/accounts`, "https://graph.facebook.com");
  url.search = new URLSearchParams({ fields: "id,name,category", access_token: accessToken, limit: "100" }).toString();
  const response = await fetch(url, { cache: "no-store" });
  const result = await response.json();
  if (!response.ok || !Array.isArray(result.data)) throw new Error("Meta Pages request failed.");
  return result.data.filter((page: unknown): page is ManagedPage => {
    if (!page || typeof page !== "object") return false;
    const candidate = page as Record<string, unknown>;
    return typeof candidate.id === "string" && typeof candidate.name === "string";
  });
}
