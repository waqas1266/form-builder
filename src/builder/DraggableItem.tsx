import { useDraggable } from "@dnd-kit/core";
import {
  Type,
  Hash,
  Calendar,
  ToggleLeft,
  List,
  File as FileIcon,
  Image as ImageIcon,
  CheckSquare,
  Radio,
  Heading3,
  AlignLeft,
  PenLine,
  Star,
} from "lucide-react";
import React from "react";

function IconForType({ type }: { type: string }) {
  switch (type) {
    case "text":
      return <Type className="w-4 h-4" />;
    case "number":
      return <Hash className="w-4 h-4" />;
    case "date":
      return <Calendar className="w-4 h-4" />;
    case "boolean":
      return <ToggleLeft className="w-4 h-4" />;
    case "select":
      return <List className="w-4 h-4" />;
    case "textarea":
      return <AlignLeft className="w-4 h-4" />;
    case "file":
      return <FileIcon className="w-4 h-4" />;
    case "image":
      return <ImageIcon className="w-4 h-4" />;
    case "checkbox":
      return <CheckSquare className="w-4 h-4" />;
    case "radio":
      return <Radio className="w-4 h-4" />;
    case "heading":
      return <Heading3 className="w-4 h-4" />;
    case "paragraph":
      return <AlignLeft className="w-4 h-4" />;
    case "signature":
      return <PenLine className="w-4 h-4" />;
    case "ratingGroup":
      return <Star className="w-4 h-4" />;
    default:
      return <Type className="w-4 h-4" />;
  }
}

export function DraggableItem({ type, label }: { type: string; label: string }) {
  const { attributes, listeners, setNodeRef } = useDraggable({
    id: `sidebar-${type}`,
    data: {
      type,
      label,
    },
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className="mb-2 cursor-grab rounded-md border bg-white px-3 py-2 shadow-sm hover:shadow transition-shadow flex items-center gap-2"
      title={label}
      aria-label={`Drag ${label}`}
    >
      <IconForType type={type} />
      <span className="text-sm">{label}</span>
    </div>
  );
}