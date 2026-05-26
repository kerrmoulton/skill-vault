import path from 'node:path';
import { VaultConfig } from '../types';
import { configPath } from './loadConfig';
import { ensureDir, writeJson } from '../utils/fs';

export async function saveConfig(config: VaultConfig): Promise<void> {
  await ensureDir(path.dirname(configPath()));
  await writeJson(configPath(), config);
}
