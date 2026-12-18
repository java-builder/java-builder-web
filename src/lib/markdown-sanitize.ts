import { defaultSchema } from "rehype-sanitize";
import type { Options } from "rehype-sanitize";

export const markdownSanitizeSchema: Options = {
  ...defaultSchema,
  tagNames: [
    ...(defaultSchema.tagNames || []),
    "mark",
    "u",
    "figure",
    "figcaption",
  ],
  attributes: {
    ...defaultSchema.attributes,
    "*": [
      ...(defaultSchema.attributes?.["*"] || []),
      "className",
      "id",
      "title",
      "dir",
    ],
    a: [
      ...(defaultSchema.attributes?.a || []),
      "target",
      "rel",
    ],
    code: [
      ...(defaultSchema.attributes?.code || []),
      "className",
    ],
    img: [
      ...(defaultSchema.attributes?.img || []),
      "width",
      "height",
      "loading",
    ],
  },
};
