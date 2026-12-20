const totals: Record<string, { calls: number; input: number; output: number }> = {};

const count = (v: unknown): number => (typeof v === 'number' ? v : typeof v === 'object' && v !== null ? Number((v as { total?: number }).total ?? 0) : 0);

export function recordUsage(step: string, usage: unknown): void {
  const u = (usage ?? {}) as Record<string, unknown>;
  const t = (totals[step] ??= { calls: 0, input: 0, output: 0 });
  t.calls += 1;
  t.input += count(u.inputTokens ?? u.promptTokens);
  t.output += count(u.outputTokens ?? u.completionTokens);
}

export function takeUsage(): typeof totals {
  const copy = JSON.parse(JSON.stringify(totals));
  for (const k of Object.keys(totals)) delete totals[k];
  return copy;
}
