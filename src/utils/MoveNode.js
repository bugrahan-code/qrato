import { Extension } from "@tiptap/core";

export const MoveNode = Extension.create({
  name: "moveNode",

  addCommands() {
    return {
      moveNodeUpAt:
        (pos) =>
        ({ state, dispatch }) => {
          let targetPos = pos;

          // Fallback: pos yoksa seçili bloğun pozisyonunu kullan
          if (targetPos == null) {
            const { $from } = state.selection;
            let depth = $from.depth;
            while (depth > 1) depth--;
            targetPos = $from.before(depth);
          }

          if (targetPos == null) return false;

          const $pos = state.doc.resolve(targetPos);
          const topIndex = $pos.index(0);
          if (topIndex === 0) return false;

          // Önceki bloğun başlangıç pozisyonunu hesapla
          let prevStart = 0;
          for (let i = 0; i < topIndex - 1; i++) {
            prevStart += state.doc.child(i).nodeSize;
          }

          const currentStart =
            prevStart + state.doc.child(topIndex - 1).nodeSize;
          const currentNode = state.doc.child(topIndex);

          if (dispatch) {
            const tr = state.tr;
            // Önce mevcut bloğu sil
            tr.delete(currentStart, currentStart + currentNode.nodeSize);
            // Sonra önceki bloğun başına ekle
            tr.insert(prevStart, currentNode);
            dispatch(tr);
          }
          return true;
        },

      moveNodeDownAt:
        (pos) =>
        ({ state, dispatch }) => {
          let targetPos = pos;

          // Fallback: pos yoksa seçili bloğun pozisyonunu kullan
          if (targetPos == null) {
            const { $from } = state.selection;
            let depth = $from.depth;
            while (depth > 1) depth--;
            targetPos = $from.before(depth);
          }

          if (targetPos == null) return false;

          const $pos = state.doc.resolve(targetPos);
          const topIndex = $pos.index(0);
          if (topIndex >= state.doc.childCount - 1) return false;

          // Mevcut bloğun başlangıç pozisyonunu hesapla
          let currentStart = 0;
          for (let i = 0; i < topIndex; i++) {
            currentStart += state.doc.child(i).nodeSize;
          }

          const currentNode = state.doc.child(topIndex);
          const nextNode = state.doc.child(topIndex + 1);

          if (dispatch) {
            const tr = state.tr;
            // Mevcut bloğu sil
            tr.delete(currentStart, currentStart + currentNode.nodeSize);
            // Sonraki bloğun sonuna ekle
            tr.insert(currentStart + nextNode.nodeSize, currentNode);
            dispatch(tr);
          }
          return true;
        },
    };
  },
});