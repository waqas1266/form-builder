import {evaluate} from "mathjs";
import {Field, FormValues} from "../types/schema"

export function applyComputed (
    fields: Field[],
    values: FormValues
): FormValues {
  const updatedValues: FormValues = {...values}
    fields.forEach((field) => {
        const rule = field.logic?.find( (l) => l.type === 'compute' )
        if (rule && rule.type === 'compute') {
            try {
                updatedValues[field.id] = evaluate(rule.formula, values)
            } catch (error) {
                console.error(`Error evaluating formula for field ${field.id}:`, error)
            }
        }
    })

    return updatedValues;
}