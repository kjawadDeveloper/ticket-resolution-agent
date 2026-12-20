export interface Config {
  anthropicApiKey: string;
  knowledgeBaseUrl: string;
  knowledgeBaseTtlSeconds: number;
  extractModel: string;
  resolveModel: string;
}

export function loadConfig(env: Record<string, string | undefined> = process.env): Config {
  const missing = ['ANTHROPIC_API_KEY', 'KNOWLEDGE_BASE_URL'].filter((k) => !env[k]);
  if (missing.length > 0) {
    throw new Error(`Missing required setting(s) in .env: ${missing.join(', ')}`);
  }
  const ttl = env.KNOWLEDGE_BASE_TTL_SECONDS ? Number(env.KNOWLEDGE_BASE_TTL_SECONDS) : 3600;
  if (!Number.isFinite(ttl) || ttl < 0) {
    throw new Error('KNOWLEDGE_BASE_TTL_SECONDS must be a number of seconds, 0 or more');
  }
  return {
    anthropicApiKey: env.ANTHROPIC_API_KEY!,
    knowledgeBaseUrl: env.KNOWLEDGE_BASE_URL!,
    knowledgeBaseTtlSeconds: ttl,
    extractModel: env.EXTRACT_MODEL || 'anthropic/claude-haiku-5-5',
    resolveModel: env.RESOLVE_MODEL || 'anthropic/claude-sonnet-5-5',
  };
}
