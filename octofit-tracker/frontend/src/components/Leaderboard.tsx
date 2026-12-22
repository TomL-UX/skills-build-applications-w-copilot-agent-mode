import { useCallback } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardResponse = {
  leaderboard: Array<{ teamName: string; totalPoints: number; rank: number }>;
};

export default function Leaderboard() {
  const load = useCallback(() => getJson<LeaderboardResponse>('/api/leaderboard'), []);

  return <CapabilityCard
    title="Leaderboard"
    description="Compare team point totals."
    load={load}
    isEmpty={(data) => data.leaderboard.length === 0}
    emptyText="No leaderboard scores"
    renderData={(data) => <ol>{data.leaderboard.map((entry) =>
      <li key={entry.rank}>{entry.teamName}: {entry.totalPoints} points</li>,
    )}</ol>}
  />;
}
