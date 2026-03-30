import React, { useEffect, useState } from "react";
import { DndContext, DragEndEvent, DragStartEvent, DragOverlay, useDroppable } from "@dnd-kit/core";
import { arrayMove, SortableContext, verticalListSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import { Field, Section } from "../types/schema";
import { Sidebar } from "./Sidebar";
import Canvas from "./Canvas";
import SortableField from "./SortableField";

import { Type, Hash, Calendar, ToggleLeft, List, File as FileIcon, Image as ImageIcon, CheckSquare, Radio, Heading3, AlignLeft, PenLine, Star, Scissors, GripVertical, LayoutGrid } from "lucide-react";

function OverlayIcon({ type }: { type?: string }) {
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

function DroppableEmpty({ id, children }: { id: string; children: React.ReactNode }) {
    const { setNodeRef } = useDroppable({ id });

    return (<div ref={setNodeRef} id={id} className="border-2 border-dashed border-gray-300 rounded p-4 text-center text-gray-500 mt-3">
        {children}
    </div>);
}

function SortableSection({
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
                        onChange={(e) => updateSection(section.id, { columns: Number(e.target.value) as 1|2|3|4 })}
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

type BuilderProps = {
    onAction?: (action: string, data?: any) => void;
    availableFields?: Array<{ type: string; label: string }>;
    initialSections?: Section[];
};

export function Builder({ onAction, availableFields, initialSections }: BuilderProps = {}): React.ReactNode {
    const [sections, setSections] = useState<Section[]>(initialSections || [{ id: crypto.randomUUID(), columns: 1, fields: [] }]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [activeDrag, setActiveDrag] = useState<null | { source: 'sidebar' | 'field'; label: string; type?: string }>(null);

    // Load from localStorage on mount
    useEffect(() => {
        try {
            const rawSchema = localStorage.getItem("formBuilder:schema");
            if (rawSchema) {
                const parsed = JSON.parse(rawSchema);
                if (parsed.sections && Array.isArray(parsed.sections)) {
                    setSections(parsed.sections);
                } else {
                    setSections([{ id: crypto.randomUUID(), columns: 1, fields: [] }]);
                }
            } else {
                setSections([{ id: crypto.randomUUID(), columns: 1, fields: [] }]);
            }
        } catch (e) {
            console.warn("Failed to load saved form", e);
            setSections([{ id: crypto.randomUUID(), columns: 1, fields: [] }]);
        }
    }, []);

    // Autosave schema (sections)
    useEffect(() => {
        try {
            localStorage.setItem("formBuilder:schema", JSON.stringify({ sections }));
        } catch (e) {
            console.warn("Failed to save form", e);
        }
    }, [sections]);


    function updateField(id: string, updates: Partial<Field>) {
        setSections(prev => prev.map(sec => ({
            ...sec,
            fields: sec.fields.map(f => f.id === id ? { ...f, ...updates } : f)
        })));
    }

    function deleteField(id: string) {
        setSections(prev => prev.map(sec => ({
            ...sec,
            fields: sec.fields.filter(f => f.id !== id)
        })).filter(sec => sec.fields.length > 0)); // remove empty sections
        setSelectedId(prev => prev === id ? null : prev);
    }

    function duplicateField(id: string) {
        setSections(prev => prev.map(sec => {
            const idx = sec.fields.findIndex(f => f.id === id);
            if (idx === -1) return sec;
            const src = sec.fields[idx];
            const copy: Field = {
                ...src,
                id: crypto.randomUUID(),
                name: crypto.randomUUID(),
                label: src.label + " (copy)",
            };
            const newFields = [...sec.fields];
            newFields.splice(idx + 1, 0, copy);
            return { ...sec, fields: newFields };
        }));
    }

    function updateSection(id: string, updates: Partial<Section>) {
        setSections(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
    }

    function deleteSection(id: string) {
        setSections(prev => prev.filter(s => s.id !== id));
        setSelectedId(null);
    }

    const handleDragStart = (event: DragStartEvent) => {
        const { active } = event;
        if (!active?.id) return;
        const id = String(active.id);
        if (id.startsWith("sidebar-")) {
            const label = active.data?.current?.label || "Item";
            const type = active.data?.current?.type as string | undefined;
            setActiveDrag({ source: "sidebar", label, type });
        } else {
            // Check if dragging a section
            const section = sections.find(s => s.id === id);
            if (section) {
                setActiveDrag({ source: "field", label: section.title || "Section", type: "section" });
            } else {
                // Otherwise it's a field
                const field = sections.flatMap(s => s.fields).find(f => f.id === id);
                if (field) setActiveDrag({ source: "field", label: field.label, type: field.type });
            }
        }
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        setActiveDrag(null);
        if (!active.id || !over) return;

        // ✅ Check if dragging a section
        const draggedSection = sections.find(s => s.id === active.id);
        const overSection = sections.find(s => s.id === over.id);
        
        if (draggedSection && overSection) {
            // Section reordering
            const oldIndex = sections.findIndex(s => s.id === draggedSection.id);
            const newIndex = sections.findIndex(s => s.id === overSection.id);
            if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
                setSections(prev => arrayMove(prev, oldIndex, newIndex));
            }
            return;
        }

        const isFromSidebar = String(active.id).startsWith("sidebar-");

        // ✅ Add new field: allow insert anywhere
        if (isFromSidebar) {
            if (!active.data.current) return;
            const incomingType = active.data.current.type as string;
            const incomingLabel = (active.data.current.label as string) ?? "New Field";

            const newField: Field = {
                id: crypto.randomUUID(),
                name: crypto.randomUUID(),
                type: incomingType as any,
                label: incomingLabel,
                required: false,
                options: [],
                width: 'full', // legacy marker
                colSpan: 1,
            };

            // Set sensible defaults per new types
            if (incomingType === 'attachment') {
                newField.beforeText = 'Ein Anhang, bestehend aus ';
                newField.afterText = ', ist beigefügt.';
                newField.label = 'Attachment';
            }
            if (incomingType === 'signature') {
                (newField as any).showDate = true;
                (newField as any).dateLabel = 'Date';
                if (!newField.label) newField.label = 'Signature';
            }
            if (incomingType === 'ratingGroup') {
                (newField as any).criteria = ['Quality', 'Speed'];
                (newField as any).stars = 5;
                (newField as any).lowLabel = 'Poor';
                (newField as any).highLabel = 'Excellent';
                if (!newField.label) newField.label = 'Ratings';
            }

            // Find target section
            let targetSectionId = sections[0].id;
            if (String(over.id).startsWith("empty-")) {
                targetSectionId = String(over.id).replace("empty-", "");
            } else if (over.id !== "canvas") {
                const overField = sections.flatMap(s => s.fields.map(f => ({ ...f, sectionId: s.id }))).find(f => f.id === over.id);
                if (overField) targetSectionId = overField.sectionId;
            }
            const targetSection = sections.find(s => s.id === targetSectionId);
            if (!targetSection) return;
            newField.colSpan = targetSection.columns;

            setSections(prev => prev.map(s => {
                if (s.id !== targetSectionId) return s;
                if (String(over.id).startsWith("empty-") || over.id === "canvas" || !s.fields.find(f => f.id === over.id)) {
                    return { ...s, fields: [...s.fields, newField] };
                } else {
                    const idx = s.fields.findIndex(f => f.id === over.id);
                    const newFields = [...s.fields];
                    newFields.splice(idx, 0, newField);
                    return { ...s, fields: newFields };
                }
            }));
            return;
        }

        // ✅ Reorder existing items
        const activeField = sections.flatMap(s => s.fields.map(f => ({ ...f, sectionId: s.id }))).find(f => f.id === active.id);
        const overField = sections.flatMap(s => s.fields.map(f => ({ ...f, sectionId: s.id }))).find(f => f.id === over.id);
        if (!activeField || !overField) return;
        if (activeField.sectionId === overField.sectionId) {
            // reorder within
            const sec = sections.find(s => s.id === activeField.sectionId);
            if (!sec) return;
            const oldIndex = sec.fields.findIndex(f => f.id === active.id);
            const newIndex = sec.fields.findIndex(f => f.id === over.id);
            if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
                setSections(prev => prev.map(s => s.id === sec.id ? { ...s, fields: arrayMove(s.fields, oldIndex, newIndex) } : s ));
            }
        } else {
            // move between sections
            const fromSec = sections.find(s => s.id === activeField.sectionId);
            const toSec = sections.find(s => s.id === overField.sectionId);
            if (!fromSec || !toSec) return;
            const field = fromSec.fields.find(f => f.id === active.id);
            if (!field) return;
            const newField = { ...field, colSpan: toSec.columns };
            const toIdx = toSec.fields.findIndex(f => f.id === over.id);
            setSections(prev => prev.map(s => {
                if (s.id === fromSec.id) {
                    return { ...s, fields: s.fields.filter(f => f.id !== active.id) };
                } else if (s.id === toSec.id) {
                    const newFields = [...s.fields];
                    newFields.splice(toIdx, 0, newField);
                    return { ...s, fields: newFields };
                } else {
                    return s;
                }
            }));
        }
    };

    return (
        <DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd} onDragCancel={() => setActiveDrag(null)}>
            <div className="flex h-screen">
                <Sidebar availableFields={availableFields} />

                <Canvas>
                    {/* Toolbar */}
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3 text-sm text-gray-500">
                            <span>Drag fields from the left into sections below. Reorder by dragging the handle.</span>
                        </div>
                        <div className="flex items-center gap-2">

                            <label className="px-2 py-1 border rounded text-sm cursor-pointer">
                                Import JSON
                                <input
                                    type="file"
                                    accept="application/json"
                                    className="hidden"
                                    onChange={async (e) => {
                                        const file = e.target.files?.[0];
                                        if (!file) return;
                                        try {
                                            const text = await file.text();
                                            const parsed = JSON.parse(text);
                                            if (parsed.sections && Array.isArray(parsed.sections)) {
                                                setSections(parsed.sections);
                                                setSelectedId(null);
                                            } else {
                                                alert('Invalid schema file. Expect sections array.');
                                            }
                                        } catch (err) {
                                            alert('Failed to import JSON: ' + (err as Error).message);
                                        } finally {
                                            e.currentTarget.value = '';
                                        }
                                    }}
                                />
                            </label>

                            <button
                                type="button"
                                className="px-2 py-1 border rounded text-sm"
                                onClick={() => setSections(prev => [...prev, { id: crypto.randomUUID(), title: 'New Section', info: '', columns: 1, fields: [] }])}
                            >
                                Add Section
                            </button>

                            <button
                                type="button"
                                className="px-2 py-1 border rounded text-sm text-red-600"
                                onClick={() => {
                                    if (confirm('Clear all sections and fields?')) {
                                        setSections([]);
                                        setSelectedId(null);
                                    }
                                }}
                            >
                                Clear
                            </button>

                            <button
                                type="button"
                                className="px-2 py-1 border rounded text-sm bg-blue-500 text-white"
                                onClick={() => {
                                    console.log('Form Builder Action:', { sections, selectedId });
                                    onAction?.('export', { sections, selectedId });
                                }}
                            >
                                Export Schema
                            </button>
                        </div>
                    </div>

                    {/* Empty state */}
                    {sections.length === 0 && (
                        <div className="border-2 border-dashed border-gray-300 rounded p-10 text-center text-gray-500 bg-white">
                            Create a section to get started, then drag fields from the sidebar on the left.
                        </div>
                    )}

                    <SortableContext items={sections.flatMap(s => s.fields.map(f => f.id))} strategy={verticalListSortingStrategy}>
                        {sections.map(sec => (
                            <SortableSection
                                key={sec.id}
                                section={sec}
                                fields={sec.fields}
                                selectedId={selectedId}
                                onSelectField={setSelectedId}
                                updateField={updateField}
                                deleteField={deleteField}
                                duplicateField={duplicateField}
                                updateSection={updateSection}
                                deleteSection={deleteSection}
                            />
                        ))}
                    </SortableContext>
                </Canvas>

            </div>

            <DragOverlay>
                {activeDrag && (
                    <div className="px-3 py-2 bg-white border rounded shadow text-sm inline-flex items-center gap-2">
                        <OverlayIcon type={activeDrag.type} />
                        <span>{activeDrag.label}</span>
                    </div>
                )}
            </DragOverlay>
        </DndContext>
    );
}