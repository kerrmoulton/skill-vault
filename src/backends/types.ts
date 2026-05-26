import { Manifest, Registry, SkillIndex } from '../types';

export interface VaultBackend {
  label: string;
  prepare(): Promise<void>;
  readRegistry(): Promise<Registry>;
  writeRegistry(registry: Registry): Promise<void>;
  readSkillIndex(name: string): Promise<SkillIndex | null>;
  writeSkillIndex(index: SkillIndex): Promise<void>;
  snapshotDir(name: string, snapshotId: string): string;
  packagePath(name: string, snapshotId: string): string;
  manifestPath(name: string, snapshotId: string): string;
  readManifest(name: string, snapshotId: string): Promise<Manifest>;
  commit(message: string): Promise<void>;
}
