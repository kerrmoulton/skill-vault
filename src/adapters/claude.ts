import os from 'node:os';
import path from 'node:path';
import { AgentAdapter } from './types';

export const ClaudeAdapter: AgentAdapter = {
  name: 'claude',
  getSkillDir(skillName: string) {
    return path.join(os.homedir(), '.claude', 'skills', skillName);
  }
};
