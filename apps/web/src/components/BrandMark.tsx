interface BrandMarkProps {
  compact?: boolean;
  iconOnly?: boolean;
  tagline?: boolean;
}

function PlumLogo() {
  return (
    <span className="plum-logo" role="img" aria-label="梅事">
      {[0, 1, 2, 3, 4].map((index) => (
        <span key={index} className="plum-logo-petal" style={{ transform: `rotate(${index * 72}deg)` }} />
      ))}
      <span className="plum-logo-center" />
    </span>
  );
}

export default function BrandMark({ compact = false, iconOnly = false, tagline = false }: BrandMarkProps) {
  if (iconOnly) return <PlumLogo />;

  return (
    <div className="flex items-center gap-3">
      <span className={`brand-seal ${compact ? "brand-seal-small" : ""}`} aria-hidden="true">
        <span className="brand-seal-character">梅</span>
        <span className="brand-blossom">✿</span>
      </span>
      <div>
        <p className={`${compact ? "text-base" : "text-lg"} font-serif font-semibold text-ink-950`}>梅事</p>
        {tagline && <p className="text-xs text-ink-400">心有所思，数有所示</p>}
      </div>
    </div>
  );
}
