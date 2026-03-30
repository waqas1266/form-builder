import {FieldType} from "../constants/fieldTypes";

export type Operator = 'equals' | 'notEquals' | 'contains' | 'notContains' | 'startsWith' | 'endsWith' | 'in' | 'notIn' | 'isNull' | 'isNotNull' | 'lessThan' | 'lessThanOrEqual' | 'greaterThan' | 'greaterThanOrEqual' | 'between' | 'notBetween' | 'and' | 'or' ;

export type Condition = {
    field: string,
    Operator: Operator,
    value?: any
}
export type LogicRule =
   | {
       type: 'visibility',
    conditions: Condition[]
} | {
    type: 'compute',
    formula: string
}


export type Field = {
    id: string,
    name: string,
    type: FieldType,
    label: string,
    required?: boolean,
    placeholder?: string,
    helpText?: string,
    defaultValue?: any,

    // Layout
    width?: 'full' | 'half' | 'third' | 'quarter' | 'fifth', // legacy; kept for backward compatibility
    colSpan?: number, // 1..columns

    // Text/Textarea specific
    minLength?: number,
    maxLength?: number,
    pattern?: string,
    rows?: number,
    // Number/Date specific
    min?: number | string,
    max?: number | string,
    step?: number,
    // Boolean specific
    defaultChecked?: boolean,
    // File/Image specific
    accept?: string,
    multiple?: boolean,
    maxSize?: number,
    // Heading/Paragraph specific
    variant?: 'h1' | 'h2' | 'h3' | 'h4',
    align?: 'left' | 'center' | 'right',

    // Signature specific
    showDate?: boolean,
    dateLabel?: string,

    // Rating group specific
    criteria?: string[],
    stars?: number,
    lowLabel?: string,
    highLabel?: string,

    options?: any[],
    logic?: LogicRule[],

    beforeText?: string,
    afterText?: string,
    stepId?: string,
}

export type Step = {
    id: string,
    title: string,
}

export type Section = {
    id: string,
    title?: string,
    info?: string,
    columns: 1 | 2 | 3,
    fields: Field[],
    showTitle?: boolean,
    showInfo?: boolean,
}

export type FormSchema = {
    sections: Section[],
    steps?: Step[]
}

export type FormValues = Record<string, any>

export type DependencyGraph = Record<string, string[]>;

export type { FieldType };
