import React from "react";
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";

import { Field, Section } from "../types/schema";
import { SortableField } from "./SortableField";
import { DroppableEmpty } from "./DroppableEmpty";

export function SortableSection({
    section,
    fields,
    selectedId,
    onSelectField,
    updateField,
    deleteField,
    duplicateField,
    updateSection,
    deleteSection,
}: {
    section: Section;
    fields: Field[];
    selectedId: string | null;
    onSelectField: (id: string) => void;
    updateField: (id: string, updates: Partial<Field>) => void;
    deleteField: (id: string) => void;
    duplicateField: (id: string) => void;
    updateSection: (id: string, updates: Partial<Section>) => void;
    deleteSection: (id: string) => void;
}) {
    const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({ id: section.id });
    
    const style: React.CSSProperties = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`mb-6 border rounded p-4 ${isDragging ? 'bg-gray-200' : 'bg-gray-50'}`}
        >
            <div className="flex items-center gap-4 mb-4">
                <button
                    type="button"
                    className="text-gray-400 hover:text-gray-600 cursor-grab"
                    {...attributes}
                    {...listeners}
                    title="Drag to reorder section"
                >
                    <GripVertical className="w-4 h-4" />
                </button>
                
                <input
                    type="text"
                    placeholder="Section Title"
                    value={section.title || ''}
                    onChange={(e) => updateSection(section.id, { title: e.target.value })}
                    className="flex-1 px-2 py-1 border rounded text-lg font-semibold"
                />
                <input
                    type="text"
                    placeholder="Section Info"
                    value={section.info || ''}
                    onChange={(e) => updateSection(section.id, { info: e.target.value })}
                    className="flex-1 px-2 py-1 border rounded text-sm"
                />
                <div className="flex items-center gap-1">
                    <label className="text-sm">Columns:</label>
                    <select
                        className="border px-2 py-1 text-sm"
                        value={section.columns}
                        onChange={(e) => updateSection(section.id, { columns: Number(e.target.value) as 1|2|3 })}
                    >
                        <option value={1}>1</option>
                        <option value={2}>2</option>
                        <option value={3}>3</option>
                        <option value={4}>4</option>
                    </select>
                </div>

                <label className="inline-flex items-center gap-2 text-sm">
                    <input
                        type="checkbox"
                        checked={section.showTitle !== false}
                        onChange={(e) => updateSection(section.id, { showTitle: e.target.checked })}
                    />
                    <span>Show Title</span>
                </label>

                <label className="inline-flex items-center gap-2 text-sm">
                    <input
                        type="checkbox"
                        checked={section.showInfo !== false}
                        onChange={(e) => updateSection(section.id, { showInfo: e.target.checked })}
                    />
                    <span>Show Info</span>
                </label>

                <button
                    type="button"
                    className="px-2 py-1 border rounded text-sm text-red-600"
                    onClick={() => {
                        if (confirm('Delete this section?')) {
                            deleteSection(section.id);
                        }
                    }}
                >
                    Delete Section
                </button>
            </div>

            <div className={`grid gap-3 grid-cols-1 ${section.columns === 1 ? 'md:grid-cols-1' : section.columns === 2 ? 'md:grid-cols-2' : section.columns === 3 ? 'md:grid-cols-3' : 'md:grid-cols-4'}`}>
                <SortableContext items={fields.map(f => f.id)} strategy={verticalListSortingStrategy}>
                    {fields.map((field) => (
                        <SortableField
                            key={field.id}
                            field={field}
                            columns={section.columns}
                            isSelected={field.id === selectedId}
                            onSelect={() => onSelectField(field.id)}
                            updateField={updateField}
                            deleteField={deleteField}
                            duplicateField={duplicateField}
                        />
                    ))}
                </SortableContext>
            </div>
            
            {fields.length === 0 && (
                <DroppableEmpty id={`empty-${section.id}`}>
                    Drop fields here or drag from the sidebar
                </DroppableEmpty>
            )}
        </div>
    );
}
