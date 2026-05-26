import { createBackend } from '../backends';
import { loadConfig } from '../config/loadConfig';
import { formatLocalTime } from '../utils/time';
import { displayPath } from '../utils/path';

export async function historyCommand(name: string, options: { detail?: boolean }): Promise<void> {
  const backend = createBackend(await loadConfig());
  await backend.prepare();
  const index = await backend.readSkillIndex(name);
  if (!index) throw new Error(`Skill not found: ${name}`);

  console.log(`${name} history\n`);
  const snapshots = [...index.snapshots].sort((a, b) => b.created_at.localeCompare(a.created_at));
  snapshots.forEach((snapshot, idx) => {
    console.log(`[${idx + 1}] ${formatLocalTime(snapshot.created_at)}`);
    console.log(`    ${snapshot.message}`);
    console.log(`    changed: ${snapshot.changed_files.length ? snapshot.changed_files.join(', ') : '(none)'}`);
    console.log(`    source: ${snapshot.source.machine} ${displayPath(snapshot.source.path)}`);
    if (options.detail) {
      console.log(`    snapshot: ${snapshot.id}`);
      console.log(`    hash: ${snapshot.hash}`);
    }
    console.log('');
  });
}
