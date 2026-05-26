import ignore from 'ignore';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathExists } from '../utils/fs';

export async function createIgnoreMatcher(root: string) {
  const matcher = ignore().add([
    '.git',
    'node_modules',
    '.DS_Store',
    '__pycache__',
    '*.tmp',
    '.skill-vault.json'
  ]);
  const skillIgnore = path.join(root, '.skillignore');
  if (await pathExists(skillIgnore)) {
    matcher.add(await fs.readFile(skillIgnore, 'utf8'));
  }
  return matcher;
}
