import { examples, getExampleGitHubUrl } from "./examples.gen";

export {
  examples,
  getExampleGitHubUrl,
  getExampleDeploymentUrl,
  type Example,
} from "./examples.gen";

export const DEFAULT_EXAMPLE = examples[0];

export function getExample(id: string) {
  return examples.find((example) => example.id === id);
}

export function getCloneCommand(id: string) {
  return `npx gitpick ${getExampleGitHubUrl(id)} ${id}`;
}
