export default function Select({ label, value, onChange, options, error, hint, placeholder, ...props }) {
  return (
    <div className="w-full">
      {label && <label className="label-field">{label}</label>}
      <select
        value={value}
        onChange={onChange}
        className={`input-field ${error ? 'border-status-error' : ''}`}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value || opt} value={opt.value || opt}>
            {opt.label || opt}
          </option>
        ))}
      </select>
      {hint && !error && <p className="text-xs text-neutral-muted mt-1">{hint}</p>}
      {error && <p className="text-xs text-status-error mt-1">{error}</p>}
    </div>
  );
}
