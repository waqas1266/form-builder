import {Field} from "../types/schema";

export function getStepFields(
    fields: Field[],
    stepId: string
): Field[] {
    if (!stepId) return fields;
    return fields.filter((f) => f.stepId === stepId)
}
