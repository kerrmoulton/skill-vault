import os from 'node:os';
import path from 'node:path';
import { VaultConfig } from '../types';
import { ensureDir, pathExists, readJson } from '../utils/fs';

export function configPath(): string {
  return path.join(os.homedir(), '.skill-vault', 'config.json');
}

export function defaultConfig(): VaultConfig {
  const root = path.join(os.homedir(), '.skill-vault');
  return {
    backend: 'local',
    branch: 'main',
    cacheDir: path.join(root, 'cache'),
    localDir: path.join(root, 'local'),
    defaultTargets: ['codex', 'claude']
  };
}

export async function loadConfig(): Promise<VaultConfig> {
  const defaults = defaultConfig();
  if (!(await pathExists(configPath()))) {
    await ensureDir(path.dirname(configPath()));
    return defaults;
  }
  const config = await readJson<Partial<VaultConfig>>(configPath());
  return { ...defaults, ...config };
}
