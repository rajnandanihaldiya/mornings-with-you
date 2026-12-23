export function PostageStamp({ icon, label = 'POST', variant = 'default' }) {
  const classes = ['stamp-outer'];
  if (variant === 'large') classes.push('stamp-outer--large');
  if (variant === 'final') classes.push('stamp-outer--final');

  return (
    <div className={classes.join(' ')} aria-hidden="true">
      <div className="stamp-inner">
        {icon}
        <span className="stamp-label">{label}</span>
      </div>
    </div>
  );
}
