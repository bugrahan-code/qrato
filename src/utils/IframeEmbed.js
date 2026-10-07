import { Node } from "@tiptap/core";

export const IframeEmbed = Node.create({
  name: "iframeEmbed",
  group: "block",
  atom: true,
  draggable: true,

  addAttributes() {
    return {
      src: { default: null },
      align: {
        default: "center",
        parseHTML: (element) =>
          element.getAttribute("data-align") || "center",
        renderHTML: (attributes) => {
          if (!attributes.align || attributes.align === "center") return {};
          return { "data-align": attributes.align };
        },
      },
    };
  },

  parseHTML() {
    return [{ tag: "iframe[src]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      { class: "iframe-embed-wrapper" },
      [
        "iframe",
        {
          ...HTMLAttributes,
          class: "w-full aspect-video rounded-2xl border border-slate-200",
          allow:
            "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
          allowfullscreen: "true",
        },
      ],
    ];
  },
});