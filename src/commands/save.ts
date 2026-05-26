import path from 'node:path';
import { createBackend } from '../backends';
import { loadConfig } from '../config/loadConfig';
import { createManifest } from '../core/createManifest';
import { detectSkillPath, inferSkillName } from '../core/detectSkill';
import { changedFiles } from '../core/diffSnapshots';
import { packSkill } from '../core/packSkill';
import { Manifest, SaveInput, SkillIndex, SnapshotSummary } from '../types';
import { ensureDir, writeJson } from '../utils/fs';
import { displayPath } from '../utils/path';
import { nowIso, snapshotTimestamp } from '../utils/time';

export async function saveCommand(input: SaveInput): Promise<void> {
  const config = await loadConfig();
  const backend = createBackend(config);
  await backend.prepare();

  const skillPath = await detectSkillPath(input.skillPath);
  const name = await inferSkillName(skillPath, input.name);
  const probe = await createManifest(name, 'pending', skillPath, nowIso());
  const index = await backend.readSkillIndex(name);
  const previous = index?.snapshots.find((snapshot) => snapshot.id === index.latest);

  console.log(`Detected skill: ${name}`);
  if (previous?.hash === probe.hash) {
    console.log('No changes. Already saved.');
    return;
  }

  const createdAt = nowIso();
  const snapshotId = `${snapshotTimestamp(new Date(createdAt))}-${probe.hash.replace('sha256:', '').slice(0, 6)}`;
  const manifest: Manifest = { ...probe, snapshot: snapshotId, created_at: createdAt };
  const previousManifest = previous ? await backend.readManifest(name, previous.id).catch(() => null) : null;
  const filesChanged = changedFiles(previousManifest?.files, manifest.files);
  const message = input.message ?? makeMessage(index, filesChanged);

  const snapshotDir = backend.snapshotDir(name, snapshotId);
  await ensureDir(snapshotDir);
  await writeJson(backend.manifestPath(name, snapshotId), manifest);
  await packSkill(skillPath, backend.packagePath(name, snapshotId));

  const summary: SnapshotSummary = {
    id: snapshotId,
    created_at: createdAt,
    hash: manifest.hash,
    message,
    changed_files: filesChanged,
    source: manifest.source
  };
  const nextIndex: SkillIndex = {
    name,
    latest: snapshotId,
    description: index?.description ?? readDescription(manifest),
    snapshots: [...(index?.snapshots ?? []), summary]
  };
  await backend.writeSkillIndex(nextIndex);

  const registry = await backend.readRegistry();
  registry.skills[name] = {
    name,
    latest: snapshotId,
    description: nextIndex.description,
    updated_at: createdAt,
    snapshot_count: nextIndex.snapshots.length
  };
  await backend.writeRegistry(registry);
  await backend.commit(`save ${name} snapshot ${snapshotId}`);

  console.log('Content changed since last save.');
  console.log(`Saved snapshot: ${snapshotId}`);
  console.log(`Source: ${displayPath(skillPath)}`);
  if (filesChanged.length) console.log(`Changed: ${filesChanged.join(', ')}`);
}

function makeMessage(index: SkillIndex | null, filesChanged: string[]): string {
  if (!index) return '初始保存';
  if (filesChanged.length === 0) return '内容快照更新';
  return `Changed ${filesChanged.length} files: ${filesChanged.slice(0, 5).join(', ')}${filesChanged.length > 5 ? '...' : ''}`;
}

function readDescription(manifest: Manifest): string | undefined {
  const skillFile = manifest.files.find((file) => path.basename(file.path).toLowerCase() === 'skill.md');
  return skillFile ? undefined : undefined;
}
