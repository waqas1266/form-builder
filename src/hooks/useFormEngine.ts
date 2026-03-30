import {Field, FormValues} from "../types/schema";
import {useEffect, useRef} from "react";
import {runEngine} from "../core/engine";
import {buildDependencyGraph} from "../core/dependency";


export function useFormEngine(
    fields: Field[],
    values: FormValues,
    setValue: (key: string, value: string) => void
) {
    const prevValues= useRef<FormValues>({});
    const graph = useRef(buildDependencyGraph(fields));

    useEffect(() => {
        const changedKey = Object.keys(values).find(
            key => values[key] !== prevValues.current[key]
        );
        if(!changedKey) return

        const updatedValues = runEngine(fields, values, changedKey, graph.current)
        Object.entries(updatedValues).forEach(([key, value]) => {
            if (value !== values[key]) setValue(key, value)
        })
        prevValues.current = updatedValues;
    }, [values, fields, setValue]);
}
