import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useRef } from "react";
import { GripVertical, Pencil, Trash2 } from "lucide-react";

export default function SortableOption({
  id,
  value,
  onChange,
  onDelete,
}: {
  id: string;
  value: string;
  onChange: (val: string) => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  } as React.CSSProperties;

  const inputRef = useRef<HTMLInputElement | null>(null);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-2 border rounded px-2 py-1 bg-white"
    >

      {/* drag handle */}
      <button
        type="button"
        className="cursor-grab text-gray-400 hover:text-gray-600"
        aria-label="Drag option"
        title="Drag to reorder"
        {...attributes}
        {...listeners}
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        <GripVertical className="w-4 h-4" />
      </button>

      {/* inline input */}
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 outline-none text-sm border rounded px-1 py-0.5"
      />

      {/* edit */}
      <button
        type="button"
        className="text-blue-500 text-xs px-1 inline-flex items-center gap-1"
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          inputRef.current?.focus();
          inputRef.current?.select();
        }}
        title="Edit text"
        aria-label="Edit option"
      >
        <Pencil className="w-3 h-3" /> Edit
      </button>

      {/* delete */}
      <button
        type="button"
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className="text-red-500 inline-flex items-center gap-1"
        aria-label="Delete option"
        title="Delete option"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}