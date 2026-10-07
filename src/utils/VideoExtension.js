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
      size: {
        default: "medium",
        parseHTML: (element) =>
          element.getAttribute("data-size") || "medium",
        renderHTML: (attributes) => {
          if (!attributes.size || attributes.size === "medium") {
            return {};
          }
          return { "data-size": attributes.size };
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
      setVideoSize:
        (size) =>
        ({ commands }) => {
          return commands.updateAttributes("video", { size });
        },
    };
  },
});