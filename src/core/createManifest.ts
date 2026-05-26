import os from 'node:os';
import { Manifest } from '../types';
import { hashDirectory } from './hashDirectory';
import { detectAgentFromPath } from './detectSkill';

export async function createManifest(name: string, snapshot: string, skillPath: string, createdAt: string): Promise<Manifest> {
  const directoryHash = await hashDirectory(skillPath);
  return {
    name,
    snapshot,
    hash: directoryHash.hash,
    source: {
      path: skillPath,
      agent: detectAgentFromPath(skillPath),
      machine: os.hostname()
    },
    files: directoryHash.files,
    created_at: createdAt
  };
}
