import { useForm } from "react-hook-form";
import { useMemo } from "react";

import { FormSchema, Field } from "../types/schema";
import { useFormEngine } from "../hooks/useFormEngine";
import { getStepFields } from "../core/stepEngine";
import { useSteps } from "../hooks/useSteps";

import FieldRenderer from "./FieldRenderer";

type Props = {
    schema: FormSchema;
    onSubmit?: (data: Record<string, any>) => void;
};

export default function FormRenderer({
                                         schema,
                                         onSubmit
                                     }: Props) {
    const {
        register,
        handleSubmit,
        watch,
        setValue
    } = useForm();

    const values = watch();

    // 🔁 Run logic engine (compute, etc.)
    const allFields = schema.sections.flatMap(s => s.fields);
    useFormEngine(allFields, values, setValue);

    // 🧭 Multi-step support
    const { current, next, prev } = useSteps(schema.steps || []);

    // 📦 Filter fields by step
    const visibleFields: Field[] = useMemo(() => {
        if (!current) return allFields;

        return getStepFields(allFields, current.id);
    }, [allFields, current]);

    const visibleSections = schema.sections.map(sec => ({
        ...sec,
        fields: sec.fields.filter(f => visibleFields.includes(f))
    })).filter(sec => sec.fields.length > 0);


    return (
        <form
            onSubmit={handleSubmit(onSubmit || console.log)}
            className="space-y-4"
        >
            {/* 🧭 Step Title */}
            {current && (
                <h2 className="text-xl font-bold">
                    {current.title}
                </h2>
            )}

            {/* 🧱 Sections */}
            {visibleSections.map(sec => (
                <div key={sec.id} className="mb-6">
                    {sec.showTitle !== false && sec.title && <h3 className="text-lg font-semibold mb-2">{sec.title}</h3>}
                    {sec.showInfo !== false && sec.info && <p className="text-sm text-gray-600 mb-4">{sec.info}</p>}
                    <div className={`grid gap-3 grid-cols-1 ${sec.columns === 1 ? 'md:grid-cols-1' : sec.columns === 2 ? 'md:grid-cols-2' : sec.columns === 3 ? 'md:grid-cols-3' : 'md:grid-cols-4'}`}>
                        {sec.fields.map((field) => {
                            const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
                            const span = (() => {
                                if (typeof field.colSpan === 'number') return clamp(field.colSpan, 1, sec.columns);
                                if (field.width === 'half') return clamp(Math.floor(sec.columns/2), 1, sec.columns);
                                return sec.columns;
                            })();
                            const spanClass = span === 4 ? 'md:col-span-4' : span === 3 ? 'md:col-span-3' : span === 2 ? 'md:col-span-2' : 'md:col-span-1';
                            return (
                                <div key={field.id} className={`col-span-1 ${spanClass}`}>
                                    <FieldRenderer
                                        field={field}
                                        register={register}
                                        value={values[field.id]}
                                        setValue={(v) => setValue(field.id, v)}
                                        values={values}
                                    />
                                </div>
                            );
                        })}
                    </div>
                </div>
            ))}

            {/* 🔘 Navigation */}
            <div className="flex gap-2">
                <button
                    type="button"
                    onClick={prev}
                    className="px-3 py-1 border"
                >
                    Prev
                </button>

                <button
                    type="button"
                    onClick={next}
                    className="px-3 py-1 border"
                >
                    Next
                </button>

                <button
                    type="submit"
                    className="px-3 py-1 bg-blue-500 text-white"
                >
                    Submit
                </button>
            </div>
        </form>
    );
}