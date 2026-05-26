#!/usr/bin/env node
import { Command } from 'commander';
import { initCommand } from './commands/init';
import { saveCommand } from './commands/save';
import { listCommand } from './commands/list';
import { historyCommand } from './commands/history';
import { installCommand } from './commands/install';
import { restoreCommand } from './commands/restore';

const program = new Command();

program
  .name('sv')
  .description('Personal snapshot vault for AI Agent skills')
  .version('0.1.0');

program
  .command('init')
  .description('Initialize local skill-vault config and backend storage')
  .option('--backend <backend>', 'local or github')
  .option('--repo <repo>', 'GitHub repo owner/name or git URL')
  .option('--branch <branch>', 'Git branch')
  .option('--cache-dir <path>', 'Git cache directory')
  .option('--local-dir <path>', 'Local backend directory')
  .action(wrap(initCommand));

program
  .command('save')
  .description('Save a skill directory as a new snapshot if content changed')
  .argument('[path]', 'Skill directory')
  .option('--name <name>', 'Override inferred skill name')
  .option('-m, --message <message>', 'Snapshot message')
  .action((skillPath, options) => wrap(() => saveCommand({ skillPath, ...options }))());

program
  .command('list')
  .description('List saved skills')
  .action(wrap(listCommand));

program
  .command('history')
  .description('Show snapshot history for a skill')
  .argument('<name>', 'Skill name')
  .option('--detail', 'Show snapshot ids and hashes')
  .action((name, options) => wrap(() => historyCommand(name, options))());

program
  .command('install')
  .description('Install a saved skill to an Agent environment')
  .argument('<name>', 'Skill name')
  .requiredOption('--to <target>', 'codex, claude, opencode, current, or generic')
  .option('--snapshot <id>', 'Install a specific snapshot id')
  .option('--from-history', 'Choose snapshot interactively')
  .option('--to-path <path>', 'Install under a custom directory')
  .action((name, options) => wrap(() => installCommand({
    name,
    target: options.to,
    snapshot: options.snapshot,
    fromHistory: options.fromHistory,
    toPath: options.toPath
  }))());

program
  .command('restore')
  .description('Restore a skill snapshot to a path or the current directory')
  .argument('<name>', 'Skill name')
  .option('--snapshot <id>', 'Restore a specific snapshot id')
  .option('--to <path>', 'Restore under a custom directory')
  .action((name, options) => wrap(() => restoreCommand({
    name,
    snapshot: options.snapshot,
    toPath: options.to
  }))());

program.parseAsync(process.argv);

function wrap<T extends unknown[]>(fn: (...args: T) => Promise<void>) {
  return async (...args: T): Promise<void> => {
    try {
      await fn(...args);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`Error: ${message}`);
      process.exitCode = 1;
    }
  };
}
