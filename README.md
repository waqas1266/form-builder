# Form Builder

A powerful, drag-and-drop form builder component built with React, TypeScript, and Tailwind CSS. Features sortable sections and fields with customizable field types.

## Features

- 🖱️ **Drag & Drop Interface** - Intuitive drag-and-drop for fields and sections
- 📋 **Sortable Sections** - Reorder sections with visual drag overlays
- 🎨 **Customizable Fields** - Configurable field types and properties
- 📱 **Responsive Design** - Works on desktop and mobile devices
- 💾 **Auto-save** - Automatically saves form schema to localStorage
- 🔧 **Extensible** - Easy to add new field types and customize behavior
- 🎯 **TypeScript Support** - Full TypeScript support for better development experience

## Installation

```bash
npm install @waqas1266/form-builder
```

**Peer Dependencies:** This package requires React 18+ and React DOM. Make sure your project has them installed.

## Quick Start

```tsx
import React from 'react';
import { Builder } from '@waqas1266/form-builder';

function App() {
  const handleAction = (action: string, data?: any) => {
    console.log('Action:', action, data);
    // Handle different actions like 'export', 'save', etc.
  };

  return (
    <div className="h-screen">
      <Builder onAction={handleAction} />
    </div>
  );
}
```

## Props

### BuilderProps

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `onAction` | `(action: string, data?: any) => void` | `undefined` | Callback function for handling actions like export, save, etc. |
| `availableFields` | `Array<{ type: string; label: string }>` | `FIELD_TYPES` | Array of available field types to show in the sidebar |
| `initialSections` | `Section[]` | `[{ id: crypto.randomUUID(), columns: 1, fields: [] }]` | Initial sections to load in the builder |

## Field Types

The builder supports the following field types by default:

- **heading** - Section headings
- **paragraph** - Text paragraphs
- **text** - Single line text input
- **number** - Number input
- **date** - Date picker
- **select** - Dropdown selection
- **textarea** - Multi-line text input
- **checkbox** - Multiple choice checkboxes
- **radio** - Single choice radio buttons
- **attachment** - File attachment with customizable text

## Custom Field Types

You can customize which fields are available by passing the `availableFields` prop:

```tsx
const customFields = [
  { type: 'text', label: 'Text Field' },
  { type: 'email', label: 'Email' },
  { type: 'phone', label: 'Phone Number' },
];

<Builder
  availableFields={customFields}
  onAction={handleAction}
/>
```

## Actions

The builder emits actions through the `onAction` callback:

### Export Schema
```tsx
<button
  onClick={() => {
    console.log('Form Builder Action:', { sections, selectedId });
    onAction?.('export', { sections, selectedId });
  }}
>
  Export Schema
</button>
```

The export action provides:
- `sections`: Array of section objects with their fields
- `selectedId`: ID of currently selected field (if any)

## Schema Structure

### Section
```typescript
type Section = {
  id: string;
  title?: string;
  info?: string;
  columns: 1 | 2 | 3;
  fields: Field[];
  showTitle?: boolean;
  showInfo?: boolean;
}
```

### Field
```typescript
type Field = {
  id: string;
  name: string;
  type: FieldType;
  label: string;
  required?: boolean;
  placeholder?: string;
  helpText?: string;
  defaultValue?: any;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  rows?: number;
  min?: number | string;
  max?: number | string;
  step?: number;
  defaultChecked?: boolean;
  accept?: string;
  multiple?: boolean;
  maxSize?: number;
  variant?: 'h1' | 'h2' | 'h3' | 'h4';
  align?: 'left' | 'center' | 'right';
  showDate?: boolean;
  dateLabel?: string;
  criteria?: string[];
  stars?: number;
  lowLabel?: string;
  highLabel?: string;
  options?: any[];
  logic?: LogicRule[];
  beforeText?: string;
  afterText?: string;
  stepId?: string;
  colSpan?: number;
}
```

## Usage Examples

### Basic Usage
```tsx
import { Builder } from './components/Builder';

function MyFormBuilder() {
  return (
    <Builder
      onAction={(action, data) => {
        if (action === 'export') {
          console.log('Exported schema:', data);
          // Save to database, download as JSON, etc.
        }
      }}
    />
  );
}
```

### With Custom Fields
```tsx
const businessFields = [
  { type: 'text', label: 'Company Name' },
  { type: 'email', label: 'Business Email' },
  { type: 'select', label: 'Industry' },
  { type: 'textarea', label: 'Description' },
];

<Builder
  availableFields={businessFields}
  onAction={handleAction}
/>
```

### With Initial Data
```tsx
const initialSections = [
  {
    id: 'section-1',
    title: 'Personal Information',
    info: 'Please fill out your personal details',
    columns: 2,
    fields: [
      {
        id: 'field-1',
        name: 'firstName',
        type: 'text',
        label: 'First Name',
        required: true,
      },
      {
        id: 'field-2',
        name: 'lastName',
        type: 'text',
        label: 'Last Name',
        required: true,
      },
    ],
  },
];

<Builder
  initialSections={initialSections}
  onAction={handleAction}
/>
```

## Styling

The component uses Tailwind CSS classes. You can customize the appearance by:

1. **Overriding Tailwind classes** in your global CSS
2. **Creating a wrapper component** with custom styling
3. **Modifying the component source** for advanced customization

## Dependencies

- React 18+
- TypeScript
- Tailwind CSS
- @dnd-kit/core, @dnd-kit/sortable, @dnd-kit/utilities
- lucide-react (for icons)

## Browser Support

- Chrome 88+
- Firefox 85+
- Safari 14+
- Edge 88+

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - feel free to use in your projects!
