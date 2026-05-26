import os from 'node:os';
import path from 'node:path';
import { AgentAdapter } from './types';

export const CodexAdapter: AgentAdapter = {
  name: 'codex',
  getSkillDir(skillName: string) {
    return path.join(os.homedir(), '.codex', 'skills', skillName);
  }
};
