// The agents and skills are written for Claude Code. These functions turn them into what Codex reads.

/** Skills: the folder they and their shared files live in. */
export const toCodexSkill = (text) => text.replaceAll('~/.claude/', '~/.agents/');

/** Claude Code agent (Markdown with front matter) to Codex agent (TOML). The model is left to the user's Codex settings. */
export function toCodexAgent(markdown) {
  const match = markdown.replaceAll('\r\n', '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error('An agent file must start with front matter between two --- lines');
  const fields = Object.fromEntries(match[1].split('\n').map((line) => {
    const at = line.indexOf(':');
    return [line.slice(0, at).trim(), line.slice(at + 1).trim()];
  }));
  if (!fields.name || !fields.description) throw new Error('An agent file needs a name and a description');
  const body = match[2].trim();
  if (body.includes("'''")) throw new Error(`${fields.name}: the text may not contain '''`);
  return [
    `name = ${JSON.stringify(fields.name)}`,
    `description = ${JSON.stringify(fields.description)}`,
    ...(fields.effort ? [`model_reasoning_effort = ${JSON.stringify(fields.effort)}`] : []),
    `developer_instructions = '''\n${body}\n'''`,
    '',
  ].join('\n');
}
