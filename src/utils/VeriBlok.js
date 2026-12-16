// Editör eklentisi: kayıtlardan otomatik gelen veri kutusu.
// HTML'de <div data-veri="mense"></div> olarak saklanır; editörde canlı önizlemesiyle görünür.
import { Node } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";
import VeriBlokGorunum from "../components/admin/VeriBlokGorunum";

export const VeriBlok = Node.create({
  name: "veriBlok",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,

  addOptions() {
    return { stats: null };
  },

  addAttributes() {
    return {
      tur: {
        default: "mense",
        parseHTML: (el) => el.getAttribute("data-veri"),
        renderHTML: (a) => ({ "data-veri": a.tur }),
      },
    };
  },

  parseHTML() {
    return [{ tag: "div[data-veri]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", HTMLAttributes];
  },

  addNodeView() {
    return ReactNodeViewRenderer(VeriBlokGorunum);
  },
});
