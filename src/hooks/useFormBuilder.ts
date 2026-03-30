import { useEffect, useState } from "react";
import { DragEndEvent, DragStartEvent } from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";

import { Field, Section } from "../types/schema";

type BuilderAction = {
    onAction?: (action: string, data?: any) => void;
};

export function useFormBuilder(initialSections?: Section[], { onAction }: BuilderAction = {}) {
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
                newField.beforeText = 'My name is';
                newField.afterText = ', and I am working here.';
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

    function addSection() {
        setSections(prev => [...prev, { id: crypto.randomUUID(), title: 'New Section', info: '', columns: 1, fields: [] }]);
    }

    function clearAll() {
        setSections([]);
        setSelectedId(null);
    }

    function exportSchema() {
        console.log('Form Builder Action:', { sections, selectedId });
        onAction?.('export', { sections, selectedId });
    }

    function importSchema(parsed: any) {
        if (parsed.sections && Array.isArray(parsed.sections)) {
            setSections(parsed.sections);
            setSelectedId(null);
        } else {
            alert('Invalid schema file. Expect sections array.');
        }
    }

    return {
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
    };
}
