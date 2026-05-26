export interface AgentAdapter {
  name: string;
  getSkillDir(skillName: string, toPath?: string): string;
}
