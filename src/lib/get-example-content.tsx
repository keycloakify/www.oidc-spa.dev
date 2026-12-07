import { createServerFn } from "@tanstack/react-start";
import { renderServerComponent } from "@tanstack/react-start/rsc";
import { notFound } from "@tanstack/react-router";
import { ExampleDescription, ExampleSource } from "#components/examples/example-content.server";
import { getExample } from "./examples";
import { selectSourceFile } from "./example-source";

export const getExampleContent = createServerFn({ method: "GET" })
  .validator((input: { id: string; source?: string }) => {
    if (
      !input ||
      typeof input.id !== "string" ||
      (input.source !== undefined && typeof input.source !== "string")
    )
      throw new Error("Invalid example request.");
    return input;
  })
  .handler(async ({ data }) => {
    const example = getExample(data.id);
    if (!example) throw notFound();
    let source: string;
    try {
      source = selectSourceFile(example.files, data.source);
    } catch {
      throw notFound();
    }
    // Temporary development delay to preview the examples loading state.
    if (import.meta.env.DEV) {
      await new Promise((resolve) => setTimeout(resolve, 3_000));
    }
    const [Description, Source] = await Promise.all([
      renderServerComponent(<ExampleDescription markdown={example.descriptionMd} />),
      renderServerComponent(<ExampleSource id={example.id} source={source} />),
    ]);
    return { source, Description, Source };
  });
