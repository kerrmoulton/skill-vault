import fs from 'node:fs/promises';
import path from 'node:path';
import * as tar from 'tar';
import { InstalledMetadata } from '../types';
import { backupTimestamp, nowIso } from '../utils/time';
import { copyDir, ensureDir, pathExists, removeDir, writeJson } from '../utils/fs';

export async function unpackSkill(packagePath: string, targetDir: string, metadata: Omit<InstalledMetadata, 'installedAt'>): Promise<string | null> {
  let backupDir: string | null = null;
  if (await pathExists(targetDir)) {
    backupDir = `${targetDir}.backup-${backupTimestamp()}`;
    await copyDir(targetDir, backupDir);
    await removeDir(targetDir);
  }
  await ensureDir(targetDir);
  await tar.extract({ file: packagePath, cwd: targetDir });
  const nestedDot = path.join(targetDir, '.');
  try {
    await fs.rmdir(nestedDot);
  } catch {
    // No-op; tar may not create a literal nested dot entry.
  }
  await writeJson(path.join(targetDir, '.skill-vault.json'), {
    ...metadata,
    installedAt: nowIso()
  });
  return backupDir;
}
