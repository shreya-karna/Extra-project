interface SoapFieldProps {
  id: string;
  label: string;
  description: string;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}

function SoapField({
  id,
  label,
  description,
  value,
  disabled,
  onChange,
}: SoapFieldProps) {
  return (
    <div className="soap-field">
      <label className="soap-field__label" htmlFor={id}>
        {label}
      </label>
      <p className="soap-field__description" id={`${id}-description`}>
        {description}
      </p>
      <textarea
        id={id}
        name={id}
        rows={5}
        value={value}
        disabled={disabled}
        aria-describedby={`${id}-description`}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

export default SoapField;
