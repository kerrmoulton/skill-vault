import path from 'node:path';
import { AgentAdapter } from './types';

export const OpenCodeAdapter: AgentAdapter = {
  name: 'opencode',
  getSkillDir(skillName: string) {
    return path.join(process.cwd(), '.opencode', 'skills', skillName);
  }
};
