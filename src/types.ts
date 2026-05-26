export type BackendKind = 'local' | 'github';

export interface VaultConfig {
  backend: BackendKind;
  repo?: string;
  branch: string;
  cacheDir: string;
  localDir: string;
  defaultTargets: string[];
}

export interface RegistrySkill {
  name: string;
  latest: string;
  description?: string;
  updated_at: string;
  snapshot_count: number;
}

export interface Registry {
  schema: 1;
  skills: Record<string, RegistrySkill>;
}

export interface SkillIndex {
  name: string;
  latest: string;
  description?: string;
  snapshots: SnapshotSummary[];
}

export interface SnapshotSummary {
  id: string;
  created_at: string;
  hash: string;
  message: string;
  changed_files: string[];
  source: SnapshotSource;
}

export interface SnapshotSource {
  path: string;
  agent?: string;
  machine: string;
}

export interface FileEntry {
  path: string;
  hash: string;
  size: number;
}

export interface Manifest {
  name: string;
  snapshot: string;
  hash: string;
  source: SnapshotSource;
  files: FileEntry[];
  created_at: string;
}

export interface InstalledMetadata {
  name: string;
  snapshot: string;
  hash: string;
  installedFrom: string;
  installedAt: string;
  target: string;
}

export interface SaveInput {
  skillPath?: string;
  name?: string;
  message?: string;
}

export interface InstallInput {
  name: string;
  target: string;
  snapshot?: string;
  fromHistory?: boolean;
  toPath?: string;
}

export interface RestoreInput {
  name: string;
  snapshot?: string;
  toPath?: string;
}
