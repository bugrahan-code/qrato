// Editörde veri kutusunun görünümü
import { NodeViewWrapper } from "@tiptap/react";
import DataBlock from "../card/DataBlock";
import { VERI_TURLERI } from "../../utils/veri";

export default function VeriBlokGorunum({ node, extension, deleteNode, selected }) {
  const tur = node.attrs.tur;
  const ad = VERI_TURLERI.find((t) => t.id === tur)?.title ?? tur;
  return (
    <NodeViewWrapper
      className={
        "my-4 rounded-2xl border-2 border-dashed px-4 pt-2 pb-3 bg-nane/20 " +
        (selected ? "border-koyu" : "border-deniz/50")
      }
      contentEditable={false}
      data-drag-handle
    >
      <div className="flex items-center gap-2 text-xs text-koyu select-none">
        <span className="font-semibold">{ad}</span>
        <span className="text-slate-500">· kayıtlardan otomatik</span>
        <button
          type="button"
          onClick={deleteNode}
          className="ml-auto px-2 py-0.5 rounded text-slate-500 hover:bg-white hover:text-red-600"
          title="Kutuyu kaldır"
        >
          ✕
        </button>
      </div>
      <DataBlock tur={tur} stats={extension.options.stats} />
    </NodeViewWrapper>
  );
}
