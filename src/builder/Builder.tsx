import React from "react";
import { DndContext, DragOverlay } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";

import { Section } from "../types/schema";
import { Sidebar } from "./Sidebar";
import { Canvas } from "./Canvas";
import { useFormBuilder } from "../hooks/useFormBuilder";
import { OverlayIcon } from "./OverlayIcon";
import { SortableSection } from "./SortableSection";

type BuilderProps = {
    onAction?: (action: string, data?: any) => void;
    availableFields?: Array<{ type: string; label: string }>;
    initialSections?: Section[];
};

export function Builder({ onAction, availableFields, initialSections }: BuilderProps = {}): React.ReactNode {
    const {
        sections,
        selectedId,
        setSelectedId,
        activeDrag,
        updateField,
        deleteField,
        duplicateField,
        updateSection,
        deleteSection,
        handleDragStart,
        handleDragEnd,
        addSection,
        clearAll,
        exportSchema,
        importSchema,
    } = useFormBuilder(initialSections, { onAction });

    return (
        <DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd} onDragCancel={() => {}}>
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
                                            importSchema(parsed);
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
                                onClick={addSection}
                            >
                                Add Section
                            </button>

                            <button
                                type="button"
                                className="px-2 py-1 border rounded text-sm text-red-600"
                                onClick={() => {
                                    if (confirm('Clear all sections and fields?')) {
                                        clearAll();
                                    }
                                }}
                            >
                                Clear
                            </button>

                            <button
                                type="button"
                                className="px-2 py-1 border rounded text-sm bg-blue-500 text-white"
                                onClick={exportSchema}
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