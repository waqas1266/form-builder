import React from "react";
import { useDroppable } from "@dnd-kit/core";

export function DroppableEmpty({ id, children }: { id: string; children: React.ReactNode }) {
    const { setNodeRef } = useDroppable({ id });

    return (<div ref={setNodeRef} id={id} className="border-2 border-dashed border-gray-300 rounded p-4 text-center text-gray-500 mt-3">
        {children}
    </div>);
}
