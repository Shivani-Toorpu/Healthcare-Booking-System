import dns from "node:dns";

// Check the same SRV record the MongoDB driver uses before it starts its
// parallel SRV and TXT lookups. Leave working and non-Atlas connections alone.
export async function configureAtlasDns(uri: string, fallback?: string) {
  if (!fallback?.trim() || !uri.startsWith("mongodb+srv://")) return;
  const host = new URL(uri).hostname.toLowerCase();
  if (!host.endsWith(".mongodb.net")) return;

  try {
    await dns.promises.resolveSrv("_mongodb._tcp." + host);
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (
      !code ||
      !["ECONNREFUSED", "ETIMEOUT", "ESERVFAIL", "EAI_AGAIN"].includes(code)
    ) {
      throw error;
    }
    dns.setServers(fallback.split(",").map((server) => server.trim()));
    console.warn(
      `Atlas DNS lookup failed (${code}). Using the configured fallback for this Node process.`,
    );
  }
}
