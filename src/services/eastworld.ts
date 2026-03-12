const EASTWORLD_URL = 'http://localhost:8000';

export interface EastworldAgent {
  eastworld_id: string;
  name: string;
  agent_type: 'human' | 'ai';
  dialect: string;
  biography: string;
  personality_traits?: string[];
  id: string;
  memory?: Array<{ role: string; content: string }>;
  emotional_state?: string;
}

export interface InteractionResponse {
  agent_id: string;
  response: string;
  emotional_state: string;
  actions: Array<Record<string, unknown>>;
}

export async function createAgent(agent: Omit<EastworldAgent, 'id' | 'memory' | 'emotional_state'>): Promise<EastworldAgent> {
  const res = await fetch(`${EASTWORLD_URL}/api/agents`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(agent),
  });
  if (!res.ok) throw new Error('Failed to create agent');
  return res.json();
}

export async function getAgent(agentId: string): Promise<EastworldAgent> {
  const res = await fetch(`${EASTWORLD_URL}/api/agents/${agentId}`);
  if (!res.ok) throw new Error('Failed to get agent');
  return res.json();
}

export async function listAgents(): Promise<EastworldAgent[]> {
  const res = await fetch(`${EASTWORLD_URL}/api/agents`);
  if (!res.ok) throw new Error('Failed to list agents');
  return res.json();
}

export async function interact(
  agentId: string, 
  message: string, 
  context?: { phase?: number; aiLevel?: number }
): Promise<InteractionResponse> {
  const res = await fetch(`${EASTWORLD_URL}/api/interact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      agent_id: agentId,
      message,
      context: context || {},
    }),
  });
  if (!res.ok) throw new Error('Failed to interact with agent');
  return res.json();
}

export async function checkHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${EASTWORLD_URL}/health`);
    return res.ok;
  } catch {
    return false;
  }
}
