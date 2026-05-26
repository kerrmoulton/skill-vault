import path from 'node:path';
import * as tar from 'tar';
import { ensureDir } from '../utils/fs';
import { createIgnoreMatcher } from './ignoreRules';

export async function packSkill(skillPath: string, outputFile: string): Promise<void> {
  const matcher = await createIgnoreMatcher(skillPath);
  await ensureDir(path.dirname(outputFile));
  await tar.create({
    gzip: true,
    file: outputFile,
    cwd: skillPath,
    filter: (entry) => {
      const normalized = entry.replace(/^\.\//, '');
      if (normalized === '.' || normalized === '') return true;
      return !matcher.ignores(normalized);
    }
  }, ['.']);
}
