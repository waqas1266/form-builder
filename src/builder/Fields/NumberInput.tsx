
export function NumberInput({ label, value, onChange }: { label: string; value?: number; onChange: (v: number | undefined) => void }) {
    return (
        <div>
            <label className="block text-xs text-gray-600 mb-1">{label}</label>
            <input
                type="number"
                className="border px-2 py-1 w-full"
                value={value ?? ""}
                onChange={(e) => {
                    const v = e.target.value;
                    onChange(v === "" ? undefined : Number(v));
                }}
            />
        </div>
    );
}