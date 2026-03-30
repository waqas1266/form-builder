import React from 'react';
import ReactDOM from 'react-dom/client';
import { Builder } from './builder/Builder';

// Example usage with custom fields and actions
const customFields = [
  { type: 'heading', label: 'Heading' },
  { type: 'paragraph', label: 'Paragraph' },
  { type: 'text', label: 'Text' },
  { type: 'number', label: 'Number' },
  { type: 'date', label: 'Date' },
  { type: 'select', label: 'Select' },
  { type: 'textarea', label: 'Textarea' },
  { type: 'checkbox', label: 'Checkbox' },
  { type: 'radio', label: 'Radio' },
  { type: 'attachment', label: 'Attachment' },
];

const handleAction = (action: string, data?: any) => {
  console.log('Form Builder Action:', action, data);

  if (action === 'export') {
    // Handle export action
    const { sections, selectedId } = data;
    console.log('Exporting schema:', { sections, selectedId });

    // You can save to database, download as JSON, etc.
    const blob = new Blob([JSON.stringify({ sections }, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'form-schema.json';
    a.click();
    URL.revokeObjectURL(url);
  }
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <div className="h-screen">
      <Builder
        onAction={handleAction}
        availableFields={customFields}
      />
    </div>
  </React.StrictMode>,
);
