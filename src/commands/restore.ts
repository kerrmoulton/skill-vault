import prompts from 'prompts';
import path from 'node:path';
import { createBackend } from '../backends';
import { loadConfig } from '../config/loadConfig';
import { RestoreInput, SnapshotSummary } from '../types';
import { unpackSkill } from '../core/unpackSkill';
import { displayPath, resolvePath } from '../utils/path';
import { formatLocalTime } from '../utils/time';

export async function restoreCommand(input: RestoreInput): Promise<void> {
  const backend = createBackend(await loadConfig());
  await backend.prepare();
  const index = await backend.readSkillIndex(input.name);
  if (!index) throw new Error(`Skill not found: ${input.name}`);
  const snapshot = await chooseSnapshot(index.snapshots, input.snapshot);
  const manifest = await backend.readManifest(input.name, snapshot.id);
  const targetDir = input.toPath ? resolveRestoreTarget(input.name, input.toPath) : path.join(process.cwd(), input.name);
  const packagePath = backend.packagePath(input.name, snapshot.id);
  const backupDir = await unpackSkill(packagePath, targetDir, {
    name: input.name,
    snapshot: snapshot.id,
    hash: manifest.hash,
    installedFrom: backend.label,
    target: 'restore'
  });
  console.log(`Restored ${input.name} to ${displayPath(targetDir)}`);
  console.log(`Snapshot: ${formatLocalTime(snapshot.created_at)} (${snapshot.id})`);
  if (backupDir) console.log(`Backup: ${displayPath(backupDir)}`);
}

async function chooseSnapshot(snapshots: SnapshotSummary[], explicit?: string): Promise<SnapshotSummary> {
  if (explicit) {
    const found = snapshots.find((snapshot) => snapshot.id === explicit);
    if (!found) throw new Error(`Snapshot not found: ${explicit}`);
    return found;
  }
  const ordered = [...snapshots].sort((a, b) => b.created_at.localeCompare(a.created_at));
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

function resolveRestoreTarget(name: string, toPath: string): string {
  const resolved = resolvePath(toPath);
  return path.basename(resolved) === name ? resolved : path.join(resolved, name);
}
