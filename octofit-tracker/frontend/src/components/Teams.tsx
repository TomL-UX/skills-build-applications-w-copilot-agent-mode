import { useCallback } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type TeamsResponse = {
  teams: Array<{ name: string; members: string[] }>;
};

export default function Teams() {
  const load = useCallback(() => getJson<TeamsResponse>('/api/teams'), []);

  return <CapabilityCard
    title="Teams"
    description="Manage teams and members."
    load={load}
    isEmpty={(data) => data.teams.length === 0}
    emptyText="No teams"
    renderData={(data) => <ul>{data.teams.map((team) =>
      <li key={team.name}>{team.name}: {team.members.join(', ')}</li>,
    )}</ul>}
  />;
}
