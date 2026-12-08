import { Link } from 'react-router-dom';

export default function Button({ children, variant = 'primary', to, onClick, type = 'button', className = '', disabled, size = 'md', ...props }) {
  const base = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    outline: 'btn-outline',
    ghost: 'btn-ghost',
    danger: 'btn-danger',
  }[variant];

  const sizeClass = size === 'lg' ? 'px-7 py-3.5 text-base' : size === 'sm' ? 'px-3.5 py-2 text-xs' : '';

  const classes = `${base} ${sizeClass} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} onClick={onClick} className={classes} disabled={disabled} {...props}>
      {children}
    </button>
  );
}
