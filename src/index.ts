// Main exports
export { Builder } from './builder/Builder';
export { Sidebar } from './builder/Sidebar';
export { Canvas } from './builder/Canvas';
export { SortableField } from './builder/SortableField';
export { SettingsPanel } from './builder/SettingsPanel';

// Types
export type { Section, Field, FormSchema, FieldType } from './types/schema';

// Constants
export { FIELD_TYPES } from './constants/fieldTypes';

// Re-export dnd-kit utilities for convenience
export { DndContext, DragOverlay } from '@dnd-kit/core';
export { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
