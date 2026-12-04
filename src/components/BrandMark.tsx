export function BrandMark({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <img
      src="/images/logo.png"
      alt="বৌদ্ধ ছায়াঙ্গন লোগো"
      className={`${className} object-contain select-none`}
    />
  );
}

export function SacredDivider({ className = "" }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-center gap-4 my-6 ${className}`}
      aria-hidden="true"
    >
      <div className="h-px flex-1 max-w-28 bg-gradient-to-r from-transparent to-[var(--saffron)]/50" />
      <img
        src="/images/logo.png"
        alt=""
        className="w-8 h-8 object-contain opacity-90"
      />
      <div className="h-px flex-1 max-w-28 bg-gradient-to-l from-transparent to-[var(--saffron)]/50" />
    </div>
  );
}
