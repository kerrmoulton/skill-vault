import path from 'node:path';
import { Manifest, Registry, SkillIndex, VaultConfig } from '../types';
import { VaultBackend } from './types';
import { ensureDir, readJson, writeJson } from '../utils/fs';

export class LocalBackend implements VaultBackend {
  label: string;

  constructor(private readonly config: VaultConfig) {
    this.label = `local:${config.localDir}`;
  }

  async prepare(): Promise<void> {
    await ensureDir(this.config.localDir);
    const registry = await this.readRegistry();
    await this.writeRegistry(registry);
  }

  async readRegistry(): Promise<Registry> {
    return readJson<Registry>(path.join(this.config.localDir, 'registry.json'), {
      schema: 1,
      skills: {}
    });
  }

  async writeRegistry(registry: Registry): Promise<void> {
    await writeJson(path.join(this.config.localDir, 'registry.json'), registry);
  }

  async readSkillIndex(name: string): Promise<SkillIndex | null> {
    try {
      return await readJson<SkillIndex>(path.join(this.config.localDir, 'skills', name, 'skill.json'));
    } catch {
      return null;
    }
  }

  async writeSkillIndex(index: SkillIndex): Promise<void> {
    await writeJson(path.join(this.config.localDir, 'skills', index.name, 'skill.json'), index);
  }

  snapshotDir(name: string, snapshotId: string): string {
    return path.join(this.config.localDir, 'skills', name, 'snapshots', snapshotId);
  }

  packagePath(name: string, snapshotId: string): string {
    return path.join(this.snapshotDir(name, snapshotId), 'package.tgz');
  }

  manifestPath(name: string, snapshotId: string): string {
    return path.join(this.snapshotDir(name, snapshotId), 'manifest.json');
  }

  async readManifest(name: string, snapshotId: string): Promise<Manifest> {
    return readJson<Manifest>(this.manifestPath(name, snapshotId));
  }

  async commit(): Promise<void> {
    // Local backend writes directly; there is no remote commit step.
  }
}
