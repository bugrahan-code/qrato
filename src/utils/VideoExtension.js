import { Node } from "@tiptap/core";

export const Video = Node.create({
  name: "video",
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
          if (!attributes.align || attributes.align === "center") {
            return {};
          }
          return { "data-align": attributes.align };
        },
      },
    };
  },

  parseHTML() {
    return [{ tag: "video[src]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "video",
      {
        ...HTMLAttributes,
        controls: "true",
        playsinline: "true",
      },
    ];
  },

  addCommands() {
    return {
      setVideoAlign:
        (align) =>
        ({ commands }) => {
          return commands.updateAttributes("video", { align });
        },
    };
  },
});