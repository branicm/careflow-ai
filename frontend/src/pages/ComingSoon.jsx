export default function ComingSoon({ title, description }) {
  return (
    <div className="p-8 max-w-6xl">
      <h1 className="font-display text-3xl mb-2" style={{ color: 'var(--color-ink)' }}>{title}</h1>
      <p className="text-sm mb-8" style={{ color: 'var(--color-ink-soft)' }}>{description}</p>
      <div
        className="rounded-xl border border-dashed p-12 text-center"
        style={{ borderColor: 'var(--color-border)', color: 'var(--color-ink-soft)' }}
      >
        This module is next on the build list.
      </div>
    </div>
  );
}
