import { Field } from "../types/schema";
import { useSortable, SortableContext, verticalListSortingStrategy, arrayMove } from "@dnd-kit/sortable";
import { DndContext, DragEndEvent } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import React, { useMemo, useState } from "react";
import SortableOption from "./SortableOption";
import { GripVertical, Copy, Trash2, Star, ChevronUp, ChevronDown } from "lucide-react";
import {NumberInput} from "./Fields/NumberInput";

 type Props = {
     field: Field;
     columns: 1 | 2 | 3;
     isSelected: boolean;
     onSelect: () => void;
     updateField: (id: string, updates: Partial<Field>) => void;
     deleteField: (id: string) => void;
     duplicateField: (id: string) => void;
 };
 
 export default function SortableField({
                                           field,
                                           columns,
                                           isSelected,
                                           onSelect,
                                           updateField,
                                           deleteField,
                                           duplicateField,
                                       }: Props) {
     const { setNodeRef, attributes, listeners, transform, transition } = useSortable({ id: field.id });
 
     const style: React.CSSProperties = {
         transform: CSS.Transform.toString(transform),
         transition,
     };

    const isTextBlock = field.type === "heading" || field.type === "paragraph";
 
    // Compute col-span class (legacy width fallback)
    const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
    const inferredSpan = (() => {
        if (typeof field.colSpan === 'number') return clamp(field.colSpan, 1, columns);
        if (field.width === 'half') {
            // Half width → about half of current columns (at least 1)
            return clamp(Math.floor(columns / 2), 1, columns);
        }
        // Full or unspecified → take full row
        return columns;
    })();
    const spanClass = inferredSpan === 3 ? 'md:col-span-3' : inferredSpan === 2 ? 'md:col-span-2' : 'md:col-span-1';
 
    // Option IDs for nested DnD
    const optionIds = useMemo(() => (field.options ?? []).map((_, i) => `${field.id}:${i}`), [field.id, field.options]);

     // Rating criteria IDs for nested DnD
     const criteriaIds = useMemo(() => (field.criteria ?? []).map((_, i) => `${field.id}:crit:${i}`), [field.id, field.criteria]);
 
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

     const handleCriteriaDragEnd = (e: DragEndEvent) => {
         const { active, over } = e;
         if (!over) return;
         const [, , fromIndexStr] = String(active.id).split(":");
         const [, , toIndexStr] = String(over.id).split(":");
         const from = Number(fromIndexStr);
         const to = Number(toIndexStr);
         if (Number.isNaN(from) || Number.isNaN(to) || from === to) return;
         const crits = field.criteria ?? [];
         const reordered = arrayMove(crits, from, to);
         updateField(field.id, { criteria: reordered });
     };
 
     const [newOption, setNewOption] = useState("");
     const [newCriterion, setNewCriterion] = useState("");
     const [isEditorCollapsed, setIsEditorCollapsed] = useState(false);
 
     const addOption = () => {
         if (!newOption.trim()) return;
         updateField(field.id, { options: [...(field.options ?? []), newOption] });
         setNewOption("");
     };

     const addCriterion = () => {
         if (!newCriterion.trim()) return;
         const curr = field.criteria ?? [];
         updateField(field.id, { criteria: [...curr, newCriterion] });
         setNewCriterion("");
     };

     return (
         <div
             ref={setNodeRef}
             style={style}
             onClick={onSelect}
             className={`col-span-1 ${spanClass} p-3 border mb-2 cursor-pointer rounded ${
                 isSelected
                     ? "border-blue-500 bg-blue-50"
                     : "bg-white hover:border-gray-300"
             }`}
         >
             {/* Drag handle + Label + Actions */}
             <div className="flex items-center justify-between mb-2">
                 {!isTextBlock && (
                   <label className="font-medium select-none">
                     {field.label}
                     {field.required && (
                         <span className="text-red-500 ml-1">*</span>
                     )}
                   </label>
                 )}
                 <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                     <button
                         type="button"
                         className="text-xs px-2 py-1 border rounded inline-flex items-center gap-1"
                         onClick={() => duplicateField(field.id)}
                         title="Duplicate"
                         aria-label="Duplicate field"
                     >
                         <Copy className="w-3 h-3" />
                         <span className="hidden sm:inline">Duplicate</span>
                     </button>
                     <button
                         type="button"
                         className="text-xs px-2 py-1 border rounded text-red-600 inline-flex items-center gap-1"
                         onClick={() => deleteField(field.id)}
                         title="Delete"
                         aria-label="Delete field"
                     >
                         <Trash2 className="w-3 h-3" />
                         <span className="hidden sm:inline">Delete</span>
                     </button>
                     <button
                         type="button"
                         className="text-gray-400 hover:text-gray-600 cursor-grab"
                         aria-label="Drag to reorder"
                         title="Drag to reorder"
                         {...attributes}
                         {...listeners}
                         onClick={(e) => e.stopPropagation()}
                     >
                         <GripVertical className="w-4 h-4" />
                     </button>
                 </div>
             </div>
 
             {/* Interactive preview controls */}
             <div className="mt-1" onClick={(e) => e.stopPropagation()}>
                 {renderPreview(field)}
             </div>
 
             {/* Inline editor when selected */}
             {isSelected && (
                 <div className="mt-3 p-3 bg-white border rounded" onClick={(e) => e.stopPropagation()}>
                     <div className="flex items-center justify-between mb-2">
                         <h4 className="font-medium">Edit</h4>
                         <button
                             type="button"
                             className="text-gray-500 hover:text-gray-700"
                             onClick={() => setIsEditorCollapsed(!isEditorCollapsed)}
                             title={isEditorCollapsed ? "Expand" : "Collapse"}
                         >
                             {isEditorCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                         </button>
                     </div>

                     {!isEditorCollapsed && (
                         <>
                     {/* Common settings */}
                     {!isTextBlock ? (
                       <div className="grid grid-cols-2 gap-3">
                         <div>
                             <label className="block text-xs text-gray-600 mb-1">Label</label>
                             <input
                                 className="border px-2 py-1 w-full"
                                 value={field.label}
                                 onChange={(e) => updateField(field.id, { label: e.target.value })}
                             />
                         </div>
                         <div className="flex items-end gap-2">
                             <label className="inline-flex items-center gap-2">
                                 <input
                                     type="checkbox"
                                     checked={field.required || false}
                                     onChange={(e) => updateField(field.id, { required: e.target.checked })}
                                 />
                                 <span className="text-sm">Required</span>
                             </label>
                         </div>
                         <div>
                             <label className="block text-xs text-gray-600 mb-1">Placeholder</label>
                             <input
                                 className="border px-2 py-1 w-full"
                                 value={field.placeholder || ""}
                                 onChange={(e) => updateField(field.id, { placeholder: e.target.value })}
                             />
                         </div>
                         <div>
                             <label className="block text-xs text-gray-600 mb-1">Help text</label>
                             <input
                                 className="border px-2 py-1 w-full"
                                 value={field.helpText || ""}
                                 onChange={(e) => updateField(field.id, { helpText: e.target.value })}
                             />
                         </div>
                       </div>
                     ) : (
                       <div className="grid grid-cols-2 gap-3">
                         <div className="col-span-2">
                           <label className="block text-xs text-gray-600 mb-1">Text</label>
                           <input
                             className="border px-2 py-1 w-full"
                             value={field.label}
                             onChange={(e) => updateField(field.id, { label: e.target.value })}
                           />
                         </div>
                       </div>
                     )}
 
                     {/* Layout */}
                     <div className="mt-3">
                       <label className="block text-xs text-gray-600 mb-1">Layout span (1–{columns})</label>
                       <select
                         className="border px-2 py-1 w-full max-w-xs"
                         value={(() => {
                           const v = typeof field.colSpan === 'number' ? field.colSpan : (field.width === 'half' ? Math.max(1, Math.floor(columns/2)) : columns);
                           return Math.max(1, Math.min(columns, v));
                         })()}
                         onChange={(e) => updateField(field.id, { colSpan: Math.max(1, Math.min(columns, Number(e.target.value))) })}
                       >
                         {Array.from({ length: columns }, (_, i) => i + 1).map(n => (
                           <option key={n} value={n}>{n} column{n>1?'s':''}</option>
                         ))}
                       </select>
                       <div className="text-xs text-gray-500 mt-1">Legacy width is supported; choose span to override.</div>
                     </div>

                     {/* Type specific settings */}
                     {field.type === "text" && (
                         <>
                             <div className="grid grid-cols-3 gap-3 mt-3">
                                 <NumberInput label="Min length" value={field.minLength} onChange={(v) => updateField(field.id, { minLength: v })} />
                                 <NumberInput label="Max length" value={field.maxLength} onChange={(v) => updateField(field.id, { maxLength: v })} />
                                 <div>
                                     <label className="block text-xs text-gray-600 mb-1">Pattern</label>
                                     <input className="border px-2 py-1 w-full" value={field.pattern || ""} onChange={(e) => updateField(field.id, { pattern: e.target.value })} />
                                 </div>
                             </div>
                             <div className="grid grid-cols-2 gap-3 mt-3">
                                 <div>
                                     <label className="block text-xs text-gray-600 mb-1">Default value</label>
                                     <input className="border px-2 py-1 w-full" value={(field.defaultValue as string) || ""} onChange={(e) => updateField(field.id, { defaultValue: e.target.value })} />
                                 </div>
                             </div>
                         </>
                     )}
 
                     {field.type === "textarea" && (
                         <>
                             <div className="grid grid-cols-3 gap-3 mt-3">
                                 <NumberInput label="Rows" value={field.rows} onChange={(v) => updateField(field.id, { rows: v })} />
                                 <NumberInput label="Min length" value={field.minLength} onChange={(v) => updateField(field.id, { minLength: v })} />
                                 <NumberInput label="Max length" value={field.maxLength} onChange={(v) => updateField(field.id, { maxLength: v })} />
                             </div>
                             <div className="grid grid-cols-2 gap-3 mt-3">
                                 <div>
                                     <label className="block text-xs text-gray-600 mb-1">Default value</label>
                                     <input className="border px-2 py-1 w-full" value={(field.defaultValue as string) || ""} onChange={(e) => updateField(field.id, { defaultValue: e.target.value })} />
                                 </div>
                             </div>
                         </>
                     )}
 
                     {field.type === "number" && (
                         <>
                             <div className="grid grid-cols-3 gap-3 mt-3">
                                 <NumberInput label="Min" value={typeof field.min === 'number' ? field.min : undefined} onChange={(v) => updateField(field.id, { min: v })} />
                                 <NumberInput label="Max" value={typeof field.max === 'number' ? field.max : undefined} onChange={(v) => updateField(field.id, { max: v })} />
                                 <NumberInput label="Step" value={field.step} onChange={(v) => updateField(field.id, { step: v })} />
                             </div>
                             <div className="grid grid-cols-2 gap-3 mt-3">
                                 <NumberInput label="Default value" value={typeof field.defaultValue === 'number' ? field.defaultValue : undefined} onChange={(v) => updateField(field.id, { defaultValue: v })} />
                             </div>
                         </>
                     )}
 
                     {field.type === "date" && (
                         <>
                             <div className="grid grid-cols-2 gap-3 mt-3">
                                 <div>
                                     <label className="block text-xs text-gray-600 mb-1">Min date</label>
                                     <input type="date" className="border px-2 py-1 w-full" value={(field.min as string) || ""} onChange={(e) => updateField(field.id, { min: e.target.value })} />
                                 </div>
                                 <div>
                                     <label className="block text-xs text-gray-600 mb-1">Max date</label>
                                     <input type="date" className="border px-2 py-1 w-full" value={(field.max as string) || ""} onChange={(e) => updateField(field.id, { max: e.target.value })} />
                                 </div>
                             </div>
                             <div className="grid grid-cols-2 gap-3 mt-3">
                                 <div>
                                     <label className="block text-xs text-gray-600 mb-1">Default date</label>
                                     <input type="date" className="border px-2 py-1 w-full" value={(field.defaultValue as string) || ""} onChange={(e) => updateField(field.id, { defaultValue: e.target.value })} />
                                 </div>
                             </div>
                         </>
                     )}
 
                     {field.type === "boolean" && (
                         <div className="mt-3">
                             <label className="inline-flex items-center gap-2">
                                 <input type="checkbox" checked={field.defaultChecked || false} onChange={(e) => updateField(field.id, { defaultChecked: e.target.checked })} />
                                 <span className="text-sm">Default checked</span>
                             </label>
                         </div>
                     )}
 
                     {(field.type === "file" || field.type === "image") && (
                         <div className="grid grid-cols-3 gap-3 mt-3">
                             <div className="col-span-2">
                                 <label className="block text-xs text-gray-600 mb-1">Accept (e.g. image/*, .pdf)</label>
                                 <input className="border px-2 py-1 w-full" value={field.accept || ""} onChange={(e) => updateField(field.id, { accept: e.target.value })} />
                             </div>
                             <label className="inline-flex items-center gap-2">
                                 <input type="checkbox" checked={field.multiple || false} onChange={(e) => updateField(field.id, { multiple: e.target.checked })} />
                                 <span className="text-sm">Multiple</span>
                             </label>
                         </div>
                     )}

                     {field.type === "attachment" && (
                         <div className="grid grid-cols-2 gap-3 mt-3">
                             <div>
                                 <label className="block text-xs text-gray-600 mb-1">Before text</label>
                                 <input
                                     className="border px-2 py-1 w-full"
                                     value={field.beforeText || ""}
                                     onChange={(e) => updateField(field.id, { beforeText: e.target.value })}
                                     placeholder="e.g. Ein Anhang, bestehend aus"
                                 />
                             </div>
                             <div>
                                 <label className="block text-xs text-gray-600 mb-1">After text</label>
                                 <input
                                     className="border px-2 py-1 w-full"
                                     value={field.afterText || ""}
                                     onChange={(e) => updateField(field.id, { afterText: e.target.value })}
                                     placeholder="e.g. ist beigefügt."
                                 />
                             </div>
                         </div>
                     )}

                     {(field.type === "heading" || field.type === "paragraph") && (
                         <div className="grid grid-cols-3 gap-3 mt-3">
                             <div>
                                 <label className="block text-xs text-gray-600 mb-1">Variant</label>
                                 <select className="border px-2 py-1 w-full" value={field.variant || 'h3'} onChange={(e) => updateField(field.id, { variant: e.target.value as any })}>
                                     <option value="h1">H1</option>
                                     <option value="h2">H2</option>
                                     <option value="h3">H3</option>
                                     <option value="h4">H4</option>
                                 </select>
                             </div>
                             <div>
                                 <label className="block text-xs text-gray-600 mb-1">Align</label>
                                 <select className="border px-2 py-1 w-full" value={field.align || 'left'} onChange={(e) => updateField(field.id, { align: e.target.value as any })}>
                                     <option value="left">Left</option>
                                     <option value="center">Center</option>
                                     <option value="right">Right</option>
                                 </select>
                             </div>
                         </div>
                     )}

                     {field.type === "signature" && (
                         <div className="grid grid-cols-3 gap-3 mt-3">
                             <label className="inline-flex items-center gap-2">
                                 <input type="checkbox" checked={field.showDate !== false} onChange={(e) => updateField(field.id, { showDate: e.target.checked })} />
                                 <span className="text-sm">Show date</span>
                             </label>
                             <div className="col-span-2">
                                 <label className="block text-xs text-gray-600 mb-1">Date label</label>
                                 <input className="border px-2 py-1 w-full" value={field.dateLabel || 'Date'} onChange={(e) => updateField(field.id, { dateLabel: e.target.value })} />
                             </div>
                         </div>
                     )}

                     {field.type === "ratingGroup" && (
                         <div className="mt-3 space-y-3">
                             <div className="grid grid-cols-3 gap-3">
                                 <div>
                                     <label className="block text-xs text-gray-600 mb-1">Stars</label>
                                     <NumberInput label="" value={Math.min(10, Math.max(3, field.stars || 5))} onChange={(v) => updateField(field.id, { stars: Math.min(10, Math.max(3, v || 5)) })} />
                                 </div>
                                 <div>
                                     <label className="block text-xs text-gray-600 mb-1">Low label (1★)</label>
                                     <input className="border px-2 py-1 w-full" value={field.lowLabel || 'Poor'} onChange={(e) => updateField(field.id, { lowLabel: e.target.value })} />
                                 </div>
                                 <div>
                                     <label className="block text-xs text-gray-600 mb-1">High label ({String(field.stars || 5)}★)</label>
                                     <input className="border px-2 py-1 w-full" value={field.highLabel || 'Excellent'} onChange={(e) => updateField(field.id, { highLabel: e.target.value })} />
                                 </div>
                             </div>

                             <div className="mt-2">
                                 <div className="flex justify-between items-center mb-2">
                                     <label className="font-medium">Criteria</label>
                                     <div className="flex items-center gap-2">
                                         <input
                                             className="border px-2 py-1 text-sm"
                                             placeholder="New criterion"
                                             value={newCriterion}
                                             onChange={(e) => setNewCriterion(e.target.value)}
                                         />
                                         <button className="text-sm px-2 py-1 border rounded" onClick={addCriterion}>+ Add</button>
                                     </div>
                                 </div>
                                 <DndContext onDragEnd={handleCriteriaDragEnd}>
                                     <SortableContext items={criteriaIds} strategy={verticalListSortingStrategy}>
                                         <div className="space-y-2">
                                             {(field.criteria ?? []).map((crit, i) => (
                                                 <SortableOption
                                                     key={`${field.id}:crit:${i}`}
                                                     id={`${field.id}:crit:${i}`}
                                                     value={String(crit)}
                                                     onChange={(val) => {
                                                         const updated = [...(field.criteria ?? [])];
                                                         updated[i] = val;
                                                         updateField(field.id, { criteria: updated });
                                                     }}
                                                     onDelete={() => {
                                                         const updated = (field.criteria ?? []).filter((_, idx) => idx !== i);
                                                         updateField(field.id, { criteria: updated });
                                                     }}
                                                 />
                                             ))}
                                         </div>
                                     </SortableContext>
                                 </DndContext>
                             </div>
                         </div>
                     )}
 
                     {/* Options editor for select / radio / checkbox */}
                     {["select", "radio", "checkbox"].includes(field.type) && (
                         <div className="mt-4">
                             <div className="flex justify-between items-center mb-2">
                                 <label className="font-medium">Options</label>
                                 <div className="flex items-center gap-2">
                                     <input
                                         className="border px-2 py-1 text-sm"
                                         placeholder="New option"
                                         value={newOption}
                                         onChange={(e) => setNewOption(e.target.value)}
                                     />
                                     <button className="text-sm px-2 py-1 border rounded" onClick={addOption}>+ Add</button>
                                 </div>
                             </div>
                             <DndContext onDragEnd={handleOptionDragEnd}>
                                 <SortableContext items={optionIds} strategy={verticalListSortingStrategy}>
                                     <div className="space-y-2">
                                         {(field.options ?? []).map((opt, i) => (
                                             <SortableOption
                                                 key={`${field.id}:${i}`}
                                                 id={`${field.id}:${i}`}
                                                 value={String(opt)}
                                                 onChange={(val) => {
                                                     const updated = [...(field.options ?? [])];
                                                     updated[i] = val;
                                                     updateField(field.id, { options: updated });
                                                 }}
                                                 onDelete={() => {
                                                     const updated = (field.options ?? []).filter((_, idx) => idx !== i);
                                                     updateField(field.id, { options: updated });
                                                 }}
                                             />
                                         ))}
                                     </div>
                                 </SortableContext>
                             </DndContext>
 
                             {/* Defaults for lists */}
                             <div className="mt-3">
                                 {field.type === 'select' && (
                                     <div>
                                         <label className="block text-xs text-gray-600 mb-1">Default value</label>
                                         <select className="border px-2 py-1 w-full" value={(field.defaultValue as string) || ''} onChange={(e) => updateField(field.id, { defaultValue: e.target.value })}>
                                             <option value="">(none)</option>
                                             {(field.options ?? []).map((o, i) => (
                                                 <option key={i} value={String(o)}>{String(o)}</option>
                                             ))}
                                         </select>
                                     </div>
                                 )}
                                 {field.type === 'radio' && (
                                     <div>
                                         <label className="block text-xs text-gray-600 mb-1">Default value</label>
                                         <select className="border px-2 py-1 w-full" value={(field.defaultValue as string) || ''} onChange={(e) => updateField(field.id, { defaultValue: e.target.value })}>
                                             <option value="">(none)</option>
                                             {(field.options ?? []).map((o, i) => (
                                                 <option key={i} value={String(o)}>{String(o)}</option>
                                             ))}
                                         </select>
                                     </div>
                                 )}
                                 {field.type === 'checkbox' && (
                                     <div>
                                         <label className="block text-xs text-gray-600 mb-1">Default selected</label>
                                         <div className="flex flex-col gap-1">
                                             {(field.options ?? []).map((o, i) => {
                                                 const arr = Array.isArray(field.defaultValue) ? (field.defaultValue as any[]) : [];
                                                 const checked = arr.includes(o);
                                                 return (
                                                     <label key={i} className="inline-flex items-center gap-2">
                                                         <input
                                                             type="checkbox"
                                                             checked={checked}
                                                             onChange={(e) => {
                                                                 const prev = Array.isArray(field.defaultValue) ? [...(field.defaultValue as any[])] : [];
                                                                 if (e.target.checked) {
                                                                     if (!prev.includes(o)) prev.push(o);
                                                                 } else {
                                                                     const idx = prev.indexOf(o);
                                                                     if (idx !== -1) prev.splice(idx, 1);
                                                                 }
                                                                 updateField(field.id, { defaultValue: prev });
                                                             }}
                                                         />
                                                         <span>{String(o)}</span>
                                                     </label>
                                                 )
                                             })}
                                         </div>
                                     </div>
                                 )}
                             </div>
                         </div>
                     )}
                     </>
                     )}
                 </div>
             )}
         </div>
     );
 }

 function renderPreview(field: Field) {
     const common = "border px-2 py-1 w-full";
     switch (field.type) {
         case "text":
             return <input className={common} placeholder={field.placeholder || "Enter text"} defaultValue={field.defaultValue as any} />;
         case "number":
             return <input type="number" className={common} placeholder={field.placeholder || "0"} defaultValue={field.defaultValue as any} />;
         case "date":
             return <input type="date" className={common} defaultValue={field.defaultValue as any} />;
         case "boolean":
             return (
                 <label className="inline-flex items-center gap-2">
                     <input type="checkbox" defaultChecked={field.defaultChecked || false} />
                     <span>Checked</span>
                 </label>
             );
         case "textarea":
             return <textarea className={common} rows={field.rows || 4} placeholder={field.placeholder || "Type here..."} defaultValue={field.defaultValue as any} />;
         case "select":
             return (
                 <select className={common} value={(field.defaultValue as string) || ""} onChange={() => {}}>
                     <option value="" disabled>
                         Select an option
                     </option>
                     {(field.options || []).map((o, i) => (
                         <option key={i} value={String(o)}>
                             {String(o)}
                         </option>
                     ))}
                 </select>
             );
         case "checkbox":
             return (
                 <div className="flex flex-col gap-1">
                     {(field.options || []).map((o, i) => {
                         const arr = Array.isArray(field.defaultValue) ? (field.defaultValue as any[]) : [];
                         const checked = arr.includes(o);
                         return (
                             <label key={i} className="inline-flex items-center gap-2">
                                 <input type="checkbox" defaultChecked={checked} />
                                 <span>{String(o)}</span>
                             </label>
                         );
                     })}
                 </div>
             );
         case "radio":
             return (
                 <div className="flex flex-col gap-1">
                     {(field.options || []).map((o, i) => (
                         <label key={i} className="inline-flex items-center gap-2">
                             <input name={field.id} type="radio" defaultChecked={field.defaultValue === o} />
                             <span>{String(o)}</span>
                         </label>
                     ))}
                 </div>
             );
         case "file":
             return <input type="file" className={common} accept={field.accept} multiple={field.multiple} />;
         case "image":
             return <input type="file" accept={field.accept || "image/*"} className={common} multiple={field.multiple} />;
         case "attachment":
             return (
                 <div className="text-sm">
                     <p className="text-sm">
                         {field.beforeText || ''}
                         <input
                             className="border-b border-gray-400 inline-block mx-1 min-w-32"
                             placeholder="___________________"
                         />
                         {field.afterText || ''}
                     </p>
                 </div>
             );
         case "heading": {
             const Tag = (field.variant || 'h3') as any;
             const align = field.align || 'left';
             const alignClass = align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left';
             const sizeClass = Tag === 'h1' ? 'text-3xl' : Tag === 'h2' ? 'text-2xl' : Tag === 'h3' ? 'text-xl' : 'text-lg';
             return <Tag className={`${sizeClass} font-semibold ${alignClass}`}>{field.label}</Tag>;
         }
         case "paragraph": {
             const align = field.align || 'left';
             const alignClass = align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left';
             return <p className={`text-gray-700 ${alignClass}`}>{field.label}</p>;
         }
         case "signature": {
             const showDate = field.showDate !== false; // default true
             return (
                 <div className="flex items-end gap-4">
                     <div className="flex-1">
                         <div className="text-xs text-gray-600 mb-1">{field.label || 'Signature'}</div>
                         <div className="border-b border-gray-400 h-8" />
                     </div>
                     {showDate && (
                         <div className="w-48">
                             <div className="text-xs text-gray-600 mb-1">{field.dateLabel || 'Date'}</div>
                             <input type="date" className="border px-2 py-1 w-full" />
                         </div>
                     )}
                 </div>
             );
         }
         case "ratingGroup": {
             const stars = Math.min(10, Math.max(3, field.stars || 5));
             const criteria = field.criteria && field.criteria.length ? field.criteria : ["Criterion 1", "Criterion 2"]; 
             return (
                 <div className="space-y-3">
                     {criteria.map((c, i) => (
                         <div key={i} className="flex items-center justify-between gap-3">
                             <div className="text-sm text-gray-700 flex-1">{c}</div>
                             <div className="flex items-center gap-2">
                                 <span className="text-xs text-gray-500">{field.lowLabel || 'Poor'}</span>
                                 <div className="flex items-center">
                                     {Array.from({ length: stars }, (_, idx) => (
                                         <Star key={idx} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                                     ))}
                                 </div>
                                 <span className="text-xs text-gray-500">{field.highLabel || 'Excellent'}</span>
                             </div>
                         </div>
                     ))}
                 </div>
             );
         }
         default:
             return null;
     }
 }
