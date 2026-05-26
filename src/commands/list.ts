import { createBackend } from '../backends';
import { loadConfig } from '../config/loadConfig';
import { formatLocalTime } from '../utils/time';

export async function listCommand(): Promise<void> {
  const backend = createBackend(await loadConfig());
  await backend.prepare();
  const registry = await backend.readRegistry();
  const skills = Object.values(registry.skills).sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  if (skills.length === 0) {
    console.log('No skills saved yet.');
    return;
  }
  for (const skill of skills) {
    const desc = skill.description ? `  ${skill.description}` : '';
    console.log(`${skill.name.padEnd(24)} latest: ${formatLocalTime(skill.updated_at)}  snapshots: ${skill.snapshot_count}${desc}`);
  }
}
