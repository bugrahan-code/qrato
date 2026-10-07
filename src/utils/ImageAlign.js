import Image from "@tiptap/extension-image";

export const ImageAlign = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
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

  addCommands() {
    return {
      ...this.parent?.(),
      setImageAlign:
        (align) =>
        ({ commands }) => {
          return commands.updateAttributes("image", { align });
        },
      setImageSize:
        (size) =>
        ({ commands }) => {
          return commands.updateAttributes("image", { size });
        },
    };
  },
});