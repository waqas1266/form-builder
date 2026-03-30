export const FIELD_TYPES = [
    { type: 'heading', label: 'Heading'},
    { type: 'paragraph', label: 'Paragraph'},
    { type: 'text', label: 'Text'},
    { type: 'number', label: 'Number'},
    { type: 'date', label: 'Date'},
    { type: 'boolean', label: 'Boolean'},
    { type: 'select', label: 'Select'},
    { type: 'textarea', label: 'Textarea'},
    { type: 'file', label: 'File'},
    { type: 'image', label: 'Image'},
    { type: 'checkbox', label: 'Checkbox'},
    { type: 'radio', label: 'Radio'},
    { type: 'signature', label: 'Signature'},
    { type: 'ratingGroup', label: 'Ratings'},
    { type: 'attachment', label: 'Inline Input' },
    { type: 'pageBreak', label: 'Page Break' },
] as const;

export type FieldType = (typeof FIELD_TYPES)[number]['type'];