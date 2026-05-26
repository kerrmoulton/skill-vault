import prompts from 'prompts';
import { createBackend } from '../backends';
import { getAdapter, resolveExplicitTarget } from '../adapters';
import { loadConfig } from '../config/loadConfig';
import { InstallInput, SnapshotSummary } from '../types';
import { unpackSkill } from '../core/unpackSkill';
import { displayPath } from '../utils/path';
import { formatLocalTime } from '../utils/time';

export async function installCommand(input: InstallInput): Promise<void> {
  const backend = createBackend(await loadConfig());
  await backend.prepare();
  const index = await backend.readSkillIndex(input.name);
  if (!index) throw new Error(`Skill not found: ${input.name}`);
  const snapshot = await selectSnapshot(index.snapshots, index.latest, input.snapshot, input.fromHistory);
  const packagePath = backend.packagePath(input.name, snapshot.id);
  const adapter = getAdapter(input.toPath ? 'generic' : input.target);
  const targetDir = resolveExplicitTarget(input.name, input.toPath) ?? adapter.getSkillDir(input.name, input.toPath);
  const backupDir = await unpackSkill(packagePath, targetDir, {
    name: input.name,
    snapshot: snapshot.id,
    hash: snapshot.hash,
    installedFrom: backend.label,
    target: input.toPath ? 'generic' : input.target
  });
  console.log(`Installed ${input.name} to ${displayPath(targetDir)}`);
  console.log(`Snapshot: ${formatLocalTime(snapshot.created_at)} (${snapshot.id})`);
  if (backupDir) console.log(`Backup: ${displayPath(backupDir)}`);
}

async function selectSnapshot(snapshots: SnapshotSummary[], latest: string, explicit?: string, fromHistory?: boolean): Promise<SnapshotSummary> {
  if (explicit) {
    const found = snapshots.find((snapshot) => snapshot.id === explicit);
    if (!found) throw new Error(`Snapshot not found: ${explicit}`);
    return found;
  }
  const ordered = [...snapshots].sort((a, b) => b.created_at.localeCompare(a.created_at));
  if (fromHistory) {
    const answer = await prompts({
      type: 'select',
      name: 'id',
      message: 'Select snapshot:',
      choices: ordered.map((snapshot) => ({
        title: `${formatLocalTime(snapshot.created_at)}  ${snapshot.message}`,
        value: snapshot.id
      }))
    });
    if (!answer.id) throw new Error('No snapshot selected.');
    return ordered.find((snapshot) => snapshot.id === answer.id)!;
  }
  return snapshots.find((snapshot) => snapshot.id === latest) ?? ordered[0];
}
