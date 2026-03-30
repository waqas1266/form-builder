import React from "react";
import { Type, Hash, Calendar, ToggleLeft, List, File as FileIcon, Image as ImageIcon, CheckSquare, Radio, Heading3, AlignLeft, PenLine, Star, Scissors, LayoutGrid } from "lucide-react";

export function OverlayIcon({ type }: { type?: string }) {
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
        case "attachment":
            return <FileIcon className="w-4 h-4" />;
        case "section":
            return <LayoutGrid className="w-4 h-4" />;
        case "pageBreak":
            return <Scissors className="w-4 h-4" />;
        default:
            return <Type className="w-4 h-4" />;
    }
}
