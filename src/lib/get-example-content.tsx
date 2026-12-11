import { createServerFn } from "@tanstack/react-start";
import { renderServerComponent } from "@tanstack/react-start/rsc";
import { notFound } from "@tanstack/react-router";
import { ExampleDescription, ExampleSource } from "#components/examples/example-content.server";
import { getExample } from "./examples";
import { selectSourceFile } from "./example-source";

export const getExampleDescription = createServerFn({ method: "GET" })
  .validator((input: { id: string }) => {
    if (!input || typeof input.id !== "string") throw new Error("Invalid example request.");
    return input;
  })
  .handler(async ({ data }) => {
    const example = getExample(data.id);
    if (!example) throw notFound();
    return renderServerComponent(<ExampleDescription markdown={example.descriptionMd} />);
  });

export const getExampleSource = createServerFn({ method: "GET" })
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
    return renderServerComponent(<ExampleSource id={example.id} source={source} />);
  });
