import path from 'node:path';
import { ClaudeAdapter } from './claude';
import { CodexAdapter } from './codex';
import { GenericAdapter } from './generic';
import { OpenCodeAdapter } from './opencode';
import { AgentAdapter } from './types';
import { resolvePath } from '../utils/path';

export function getAdapter(target: string): AgentAdapter {
  if (target === 'codex') return CodexAdapter;
  if (target === 'claude') return ClaudeAdapter;
  if (target === 'opencode') return OpenCodeAdapter;
  if (target === 'generic') return GenericAdapter;
  if (target === 'current') {
    return {
      name: 'current',
      getSkillDir(skillName: string) {
        return path.join(process.cwd(), skillName);
      }
    };
  }
  throw new Error(`Unsupported target "${target}". Use codex, claude, opencode, current, or generic.`);
}

export function resolveExplicitTarget(skillName: string, toPath?: string): string | undefined {
  if (!toPath) return undefined;
  const resolved = resolvePath(toPath);
  return path.basename(resolved) === skillName ? resolved : path.join(resolved, skillName);
}
