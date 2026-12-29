import test from 'node:test';
import assert from 'node:assert/strict';
import {
  authorizeAgentCapability,
  getAgentDefinition,
  listAgentDefinitions,
  WASL_AGENT_IDS,
} from './agent-team.js';

test('registers the executive orchestrator and specialist agents', () => {
  const agents = listAgentDefinitions();
  assert.equal(agents.length, 7);
  assert.ok(agents.some((agent) => agent.id === 'queen-orchestrator'));
  assert.deepEqual(WASL_AGENT_IDS, agents.map((agent) => agent.id));
});

test('returns defensive copies of agent capability lists', () => {
  const agent = getAgentDefinition('finance-analyst');
  agent.capabilities.push('payments.execute');
  assert.equal(getAgentDefinition('finance-analyst').capabilities.includes('payments.execute'), false);
});

test('grants only declared finance reporting and simulation capabilities', () => {
  assert.equal(authorizeAgentCapability({
    agentId: 'finance-analyst',
    capability: 'finance.reports.read',
    environment: 'paper',
  }).allowed, true);
  assert.equal(authorizeAgentCapability({
    agentId: 'finance-analyst',
    capability: 'payments.execute',
    environment: 'paper',
  }).allowed, false);
  assert.equal(authorizeAgentCapability({
    agentId: 'finance-analyst',
    capability: 'bank.transfer.execute',
    environment: 'paper',
  }).allowed, false);
});

test('denies production and unknown environments for every agent', () => {
  for (const agentId of WASL_AGENT_IDS) {
    assert.equal(authorizeAgentCapability({
      agentId,
      capability: getAgentDefinition(agentId).capabilities[0],
      environment: 'production',
    }).allowed, false);
  }
  assert.equal(authorizeAgentCapability({
    agentId: 'github-engineer',
    capability: 'github.repository.read',
    environment: 'unknown',
  }).allowed, false);
});

test('does not allow agents to borrow another role capabilities', () => {
  assert.equal(authorizeAgentCapability({
    agentId: 'github-engineer',
    capability: 'finance.reports.read',
    environment: 'sandbox',
  }).allowed, false);
  assert.equal(authorizeAgentCapability({
    agentId: 'unknown-agent',
    capability: 'reports.read',
    environment: 'sandbox',
  }).allowed, false);
});
