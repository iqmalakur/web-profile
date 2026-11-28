import { error } from "@sveltejs/kit";
import { getProject, projects } from "$lib/content/projects";
import type { EntryGenerator, PageLoad } from "./$types";

export const entries: EntryGenerator = () => projects.map(({ id }) => ({ id }));

export const load: PageLoad = ({ params }) => {
  const project = getProject(params.id);

  if (!project) error(404, "Project not found");

  return { project };
};
