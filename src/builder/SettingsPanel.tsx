import { useState } from "react";
import { Field } from "../types/schema";
import { DndContext, DragEndEvent } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, arrayMove } from "@dnd-kit/sortable";
import SortableOption from "./SortableOption";

type Props = {
    field: Field | null;
    updateField: (id: string, updates: Partial<Field>) => void;
    deleteField: (id: string) => void;
    duplicateField: (id: string) => void;
};

export default function SettingsPanel({
                                          field,
                                          updateField,
                                          deleteField,
                                          duplicateField,
                                      }: Props) {
    const [isOpen, setIsOpen] = useState(false);
    const [newOption, setNewOption] = useState("");

    if (!field) {
        return (
            <div className="w-1/4 p-4 border-l">
                <p className="text-gray-400">Select a field</p>
            </div>
        );
    }

    const addOption = () => {
        if (!newOption.trim()) return;

        updateField(field.id, {
            options: [...(field.options ?? []), newOption],
        });

        setNewOption("");
        setIsOpen(false);
    };

    const removeOption = (index: number) => {
        const updated = (field.options ?? []).filter(
            (_, i) => i !== index
        );

        updateField(field.id, { options: updated });
    };

    const updateOption = (index: number, value: string) => {
        const updated = [...(field.options ?? [])];
        updated[index] = value;
        updateField(field.id, { options: updated });
    };

    const optionIds = (field.options ?? []).map((_, i) => `${field.id}:${i}`);

    const handleOptionDragEnd = (e: DragEndEvent) => {
        const { active, over } = e;
        if (!over) return;
        const [_, fromIndexStr] = String(active.id).split(":");
        const [__, toIndexStr] = String(over.id).split(":");
        const from = Number(fromIndexStr);
        const to = Number(toIndexStr);
        if (Number.isNaN(from) || Number.isNaN(to) || from === to) return;
        const opts = field.options ?? [];
        const reordered = arrayMove(opts, from, to);
        updateField(field.id, { options: reordered });
    };

    return (
        <div className="w-1/4 p-4 border-l">
            <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold">Field Settings</h3>
                <div className="flex items-center gap-2">
                    <button
                        className="px-2 py-1 border rounded text-sm"
                        onClick={() => duplicateField(field.id)}
                    >
                        Duplicate
                    </button>
                    <button
                        className="px-2 py-1 border rounded text-sm text-red-600"
                        onClick={() => deleteField(field.id)}
                    >
                        Delete
                    </button>
                </div>
            </div>

            {/* Label */}
            <div className="mb-3">
                <label className="block mb-1">Label</label>
                <input
                    value={field.label}
                    onChange={(e) =>
                        updateField(field.id, {
                            label: e.target.value,
                        })
                    }
                    className="border px-2 py-1 w-full"
                />
            </div>

            {/* Required toggle */}
            <div className="mb-3 flex items-center justify-between">
                <label>Required</label>
                <input
                    type="checkbox"
                    checked={field.required || false}
                    onChange={(e) =>
                        updateField(field.id, {
                            required: e.target.checked,
                        })
                    }
                />
            </div>

            {/* ATTACHMENT FIELD TEXT */}
            {field.type === "attachment" && (
                <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded">
                    <label className="font-medium mb-2 block">Attachment Text</label>
                    
                    <div className="mb-3">
                        <label className="block text-sm mb-1">Before text</label>
                        <input
                            value={field.beforeText || ""}
                            onChange={(e) =>
                                updateField(field.id, {
                                    beforeText: e.target.value,
                                })
                            }
                            className="border px-2 py-1 w-full text-sm"
                            placeholder="e.g. Ein Anhang, bestehend aus"
                        />
                    </div>

                    <div>
                        <label className="block text-sm mb-1">After text</label>
                        <input
                            value={field.afterText || ""}
                            onChange={(e) =>
                                updateField(field.id, {
                                    afterText: e.target.value,
                                })
                            }
                            className="border px-2 py-1 w-full text-sm"
                            placeholder="e.g. ist beigefügt."
                        />
                    </div>
                </div>
            )}

            {/* OPTIONS */}
            {["select", "radio", "checkbox"].includes(field.type) && (
                <div className="mb-3">
                    <div className="flex justify-between items-center mb-2">
                        <label className="font-medium">Options</label>

                        <button
                            onClick={() => setIsOpen(true)}
                            className="text-sm text-blue-500"
                        >
                            + Add
                        </button>
                    </div>

                    {/* List with drag-and-drop */}
                    <DndContext onDragEnd={handleOptionDragEnd}>
                        <SortableContext items={optionIds} strategy={verticalListSortingStrategy}>
                            <div className="space-y-2">
                                {(field.options ?? []).map((opt, i) => (
                                    <SortableOption
                                        key={`${field.id}:${i}`}
                                        id={`${field.id}:${i}`}
                                        value={String(opt)}
                                        onChange={(val) => updateOption(i, val)}
                                        onDelete={() => removeOption(i)}
                                    />
                                ))}
                            </div>
                        </SortableContext>
                    </DndContext>
                </div>
            )}

            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
                    onClick={() => setIsOpen(false)} // close on outside click
                >
                    <div
                        className="bg-white p-4 rounded w-80"
                        onClick={(e) => e.stopPropagation()} // prevent close inside
                    >
                        <h4 className="font-bold mb-2">Add Option</h4>

                        <input
                            value={newOption}
                            onChange={(e) =>
                                setNewOption(e.target.value)
                            }
                            className="border px-2 py-1 w-full mb-3"
                            placeholder="Option value"
                        />

                        <div className="flex justify-end gap-2">
                            <button
                                onClick={() => setIsOpen(false)}
                                className="px-3 py-1 border"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={addOption}
                                className="px-3 py-1 bg-blue-500 text-white"
                            >
                                Add
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}