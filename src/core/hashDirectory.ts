import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import fg from 'fast-glob';
import { FileEntry } from '../types';
import { createIgnoreMatcher } from './ignoreRules';
import { toPosixPath } from '../utils/path';

export interface DirectoryHash {
  hash: string;
  files: FileEntry[];
}

export async function hashDirectory(root: string): Promise<DirectoryHash> {
  const matcher = await createIgnoreMatcher(root);
  const entries = await fg(['**/*'], {
    cwd: root,
    dot: true,
    onlyFiles: true,
    followSymbolicLinks: false
  });
  const files: FileEntry[] = [];
  for (const entry of entries) {
    const posix = toPosixPath(entry);
    if (matcher.ignores(posix)) continue;
    const absolute = path.join(root, entry);
    const data = await fs.readFile(absolute);
    const stat = await fs.stat(absolute);
    files.push({
      path: posix,
      hash: `sha256:${crypto.createHash('sha256').update(data).digest('hex')}`,
      size: stat.size
    });
  }
  files.sort((a, b) => a.path.localeCompare(b.path));
  const combined = files.map((file) => `${file.path}\0${file.hash}\0${file.size}`).join('\n');
  return {
    hash: `sha256:${crypto.createHash('sha256').update(combined).digest('hex')}`,
    files
  };
}
