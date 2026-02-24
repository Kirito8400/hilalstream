// Shared form field components for admin forms
interface FieldProps {
  label: string;
  name: string;
  defaultValue?: string | number;
  required?: boolean;
  type?: string;
  placeholder?: string;
  hint?: string;
}

export function Field({
  label,
  name,
  defaultValue,
  required,
  type = "text",
  placeholder,
  hint,
}: FieldProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-300 mb-1.5">
        {label} {required && <span className="text-rose-400">*</span>}
      </label>
      <input
        type={type}
        name={name}
        defaultValue={defaultValue}
        required={required}
        placeholder={placeholder}
        className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition placeholder:text-slate-500 text-sm"
      />
      {hint && <p className="text-xs text-slate-500 mt-1">{hint}</p>}
    </div>
  );
}

export function FileInput({
  label,
  name,
  required,
  accept,
  hint,
}: {
  label: string;
  name: string;
  required?: boolean;
  accept?: string;
  hint?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-300 mb-1.5">
        {label} {required && <span className="text-rose-400">*</span>}
      </label>
      <input
        type="file"
        name={name}
        required={required}
        accept={accept}
        className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-amber-500 file:text-black hover:file:bg-amber-400 focus:outline-none focus:border-amber-500 transition cursor-pointer"
      />
      {hint && <p className="text-xs text-slate-500 mt-1">{hint}</p>}
    </div>
  );
}

interface TextAreaProps {
  label: string;
  name: string;
  defaultValue?: string;
  required?: boolean;
  rows?: number;
  placeholder?: string;
}

export function TextArea({
  label,
  name,
  defaultValue,
  required,
  rows = 3,
  placeholder,
}: TextAreaProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-300 mb-1.5">
        {label} {required && <span className="text-rose-400">*</span>}
      </label>
      <textarea
        name={name}
        defaultValue={defaultValue}
        required={required}
        rows={rows}
        placeholder={placeholder}
        className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition placeholder:text-slate-500 text-sm resize-none"
      />
    </div>
  );
}

interface SelectProps {
  label: string;
  name: string;
  defaultValue?: string;
  options: { value: string; label: string }[];
}

export function Select({ label, name, defaultValue, options }: SelectProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-300 mb-1.5">
        {label}
      </label>
      <select
        name={name}
        defaultValue={defaultValue}
        className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-amber-500 transition text-sm"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

interface CheckboxProps {
  label: string;
  name: string;
  defaultChecked?: boolean;
  hint?: string;
}

export function Checkbox({ label, name, defaultChecked, hint }: CheckboxProps) {
  return (
    <div className="flex items-start gap-3">
      <input
        type="checkbox"
        name={name}
        value="on"
        id={name}
        defaultChecked={defaultChecked}
        className="mt-0.5 w-4 h-4 rounded border-slate-600 bg-slate-800 text-amber-500 focus:ring-amber-500 focus:ring-offset-slate-900"
      />
      <div>
        <label
          htmlFor={name}
          className="text-sm font-medium text-slate-300 cursor-pointer"
        >
          {label}
        </label>
        {hint && <p className="text-xs text-slate-500 mt-0.5">{hint}</p>}
      </div>
    </div>
  );
}

const RATINGS = ["TV-G", "TV-PG", "TV-14", "TV-MA", "G", "PG", "PG-13", "R"];

export const ratingOptions = RATINGS.map((r) => ({ value: r, label: r }));

export const currentYear = new Date().getFullYear();
