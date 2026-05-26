import fs from 'node:fs/promises';
import path from 'node:path';
import prompts from 'prompts';
import { InstalledMetadata } from '../types';
import { pathExists, readJson } from '../utils/fs';
import { resolvePath } from '../utils/path';

const knownSkillRoots = [
  '.codex/skills',
  '.claude/skills',
  '.opencode/skills',
  '.cursor/rules'
];

export async function isSkillDir(dir: string): Promise<boolean> {
  return (
    (await pathExists(path.join(dir, 'SKILL.md'))) ||
    (await pathExists(path.join(dir, 'skill.md'))) ||
    (await pathExists(path.join(dir, '.skill-vault.json')))
  );
}

export async function detectSkillPath(input?: string): Promise<string> {
  if (input) {
    const resolved = resolvePath(input);
    if (!(await isSkillDir(resolved))) {
      throw new Error(`Not a skill directory: ${resolved}. Expected SKILL.md, skill.md, or .skill-vault.json.`);
    }
    return resolved;
  }

  const cwd = process.cwd();
  if (await isSkillDir(cwd)) return cwd;

  const candidates: string[] = [];
  for (const root of knownSkillRoots) {
    const absoluteRoot = path.join(cwd, root);
    if (!(await pathExists(absoluteRoot))) continue;
    const children = await fs.readdir(absoluteRoot, { withFileTypes: true });
    for (const child of children) {
      if (!child.isDirectory()) continue;
      const candidate = path.join(absoluteRoot, child.name);
      if (await isSkillDir(candidate)) candidates.push(candidate);
    }
  }

  if (candidates.length === 1) return candidates[0];
  if (candidates.length > 1) {
    const answer = await prompts({
      type: 'select',
      name: 'path',
      message: 'Detected multiple skills. Select skill to save:',
      choices: candidates.map((candidate) => ({
        title: `${path.basename(candidate)}  ${candidate}`,
        value: candidate
      }))
    });
    if (!answer.path) throw new Error('No skill selected.');
    return answer.path;
  }

  throw new Error('No skill directory detected. Pass a path to sv save <path>.');
}

export async function inferSkillName(skillPath: string, explicitName?: string): Promise<string> {
  if (explicitName) return explicitName;
  const metadataPath = path.join(skillPath, '.skill-vault.json');
  if (await pathExists(metadataPath)) {
    const metadata = await readJson<Partial<InstalledMetadata>>(metadataPath, {});
    if (metadata.name) return metadata.name;
  }
  return path.basename(skillPath);
}

export function detectAgentFromPath(skillPath: string): string | undefined {
  const normalized = skillPath.split(path.sep).join('/');
  if (normalized.includes('/.codex/skills/')) return 'codex';
  if (normalized.includes('/.claude/skills/')) return 'claude';
  if (normalized.includes('/.opencode/skills/')) return 'opencode';
  if (normalized.includes('/.cursor/rules/')) return 'cursor';
  return undefined;
}
