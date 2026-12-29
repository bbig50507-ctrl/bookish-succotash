/**
 * WASL QUEEN agent registry and least-privilege capability policy.
 *
 * This is a policy catalogue only: it does not connect to services or execute
 * external actions. All integrations must enforce these capabilities server-side.
 */

const definitions = [
  {
    id: 'queen-orchestrator',
    title: 'WASL QUEEN — Executive Orchestrator',
    purpose: 'Plan work, delegate bounded tasks, and collect verified reports.',
    capabilities: ['tasks.create', 'tasks.read', 'tasks.delegate', 'reports.read', 'agents.read'],
  },
  {
    id: 'github-engineer',
    title: 'GitHub Engineering Agent',
    purpose: 'Inspect repositories, run checks, and prepare proposed changes.',
    capabilities: ['github.repository.read', 'github.branch.propose', 'github.pull_request.propose', 'ci.results.read'],
  },
  {
    id: 'database-engineer',
    title: 'Database Engineering Agent',
    purpose: 'Inspect schemas and prepare migrations for disposable environments.',
    capabilities: ['database.schema.read', 'database.migration.propose', 'database.tests.run'],
  },
  {
    id: 'security-auditor',
    title: 'Security Auditor Agent',
    purpose: 'Review access policies, dependencies, and audit events.',
    capabilities: ['security.review', 'security.audit.read', 'reports.read'],
  },
  {
    id: 'finance-analyst',
    title: 'Finance Analysis Agent',
    purpose: 'Read approved financial reports and run synthetic scenarios.',
    capabilities: ['finance.reports.read', 'finance.scenarios.simulate'],
  },
  {
    id: 'file-steward',
    title: 'File Steward Agent',
    purpose: 'Inspect supported files and propose transformations or backups.',
    capabilities: ['files.read', 'files.transform.propose', 'files.backup.propose'],
  },
  {
    id: 'analytics-observer',
    title: 'Analytics Observer Agent',
    purpose: 'Read operational metrics and prepare performance reports.',
    capabilities: ['analytics.metrics.read', 'reports.read'],
  },
];

const byId = new Map(definitions.map((item) => [item.id, item]));

const forbiddenCapabilities = new Set([
  'database.production.write',
  'database.production.migrate',
  'payments.execute',
  'bank.transfer.execute',
  'trading.execute',
  'secrets.read',
  'secrets.rotate',
  'permissions.change',
  'deployment.production',
  'github.main.merge',
  'messages.external.send',
  'billing.enable',
]);

export function listAgentDefinitions() {
  return definitions.map((item) => ({
    ...item,
    capabilities: [...item.capabilities],
  }));
}

export function getAgentDefinition(agentId) {
  const item = byId.get(agentId);
  if (!item) return null;
  return { ...item, capabilities: [...item.capabilities] };
}

export function authorizeAgentCapability({ agentId, capability, environment = 'sandbox' }) {
  if (typeof agentId !== 'string' || typeof capability !== 'string') {
    return { allowed: false, reason: 'invalid_request' };
  }
  if (forbiddenCapabilities.has(capability)) {
    return { allowed: false, reason: 'capability_blocked_by_policy' };
  }
  const agent = byId.get(agentId);
  if (!agent) return { allowed: false, reason: 'unknown_agent' };
  if (environment === 'production') {
    return { allowed: false, reason: 'production_environment_disabled' };
  }
  if (!['sandbox', 'paper', 'staging'].includes(environment)) {
    return { allowed: false, reason: 'unknown_environment' };
  }
  if (!agent.capabilities.includes(capability)) {
    return { allowed: false, reason: 'capability_not_granted_to_agent' };
  }
  return { allowed: true, reason: 'capability_granted_in_non_production_environment' };
}

export const WASL_AGENT_IDS = Object.freeze(definitions.map((item) => item.id));
export const WASL_BLOCKED_CAPABILITIES = Object.freeze([...forbiddenCapabilities]);
