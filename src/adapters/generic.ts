import path from 'node:path';
import { AgentAdapter } from './types';
import { resolvePath } from '../utils/path';

export const GenericAdapter: AgentAdapter = {
  name: 'generic',
  getSkillDir(skillName: string, toPath?: string) {
    if (!toPath) throw new Error('generic target requires --to-path.');
    const resolved = resolvePath(toPath);
    return path.basename(resolved) === skillName ? resolved : path.join(resolved, skillName);
  }
};
