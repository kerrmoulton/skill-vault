import prompts from 'prompts';
import { createBackend } from '../backends';
import { defaultConfig, loadConfig } from '../config/loadConfig';
import { saveConfig } from '../config/saveConfig';
import { BackendKind } from '../types';
import { resolvePath } from '../utils/path';

export interface InitOptions {
  backend?: BackendKind;
  repo?: string;
  branch?: string;
  cacheDir?: string;
  localDir?: string;
}

export async function initCommand(options: InitOptions): Promise<void> {
  const current = await loadConfig().catch(() => defaultConfig());
  let backend = options.backend;
  let repo = options.repo;
  let branch = options.branch ?? current.branch;
  let cacheDir = options.cacheDir ? resolvePath(options.cacheDir) : current.cacheDir;
  let localDir = options.localDir ? resolvePath(options.localDir) : current.localDir;

  if (!backend) {
    const answers = await prompts([
      {
        type: 'select',
        name: 'backend',
        message: 'Backend',
        choices: [
          { title: 'local (~/.skill-vault/local)', value: 'local' },
          { title: 'github git repository', value: 'github' }
        ],
        initial: current.backend === 'github' ? 1 : 0
      },
      {
        type: (_prev, values) => values.backend === 'github' ? 'text' : null,
        name: 'repo',
        message: 'GitHub repo (owner/repo or git URL)',
        initial: current.repo
      },
      {
        type: 'text',
        name: 'branch',
        message: 'Branch',
        initial: branch
      }
    ]);
    backend = answers.backend;
    repo = answers.repo;
    branch = answers.branch ?? branch;
  }

  const config = {
    ...current,
    backend: backend ?? 'local',
    repo: repo ?? current.repo,
    branch,
    cacheDir,
    localDir
  };

  await saveConfig(config);
  const vault = createBackend(config);
  await vault.prepare();
  console.log(`Initialized skill-vault (${vault.label})`);
}
