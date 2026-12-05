export default function PixelThemeButton({ darkMode, onToggle }) {
  const colors = darkMode
    ? {
        border: '#d99bb7',
        highlight: '#f7edf2',
        fill: '#1c151a',
        shadow: '#78465e',
        text: '#f2c6da',
      }
    : {
        border: '#18221e',
        highlight: '#ff8ec2',
        fill: '#ff1e6e',
        shadow: '#b80d4b',
        text: '#18221e',
      };

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={darkMode ? 'Passer en mode clair' : 'Passer en mode sombre'}
      className="pixel-theme-btn"
    >
      <svg
        viewBox="0 0 64 26"
        shapeRendering="crispEdges"
        className="pixel-theme-btn__bg"
        aria-hidden="true"
      >
        <rect x="6" y="0" width="52" height="1" fill={colors.border} />
        <rect x="4" y="1" width="2" height="1" fill={colors.border} />
        <rect x="58" y="1" width="2" height="1" fill={colors.border} />
        <rect x="2" y="2" width="2" height="2" fill={colors.border} />
        <rect x="60" y="2" width="2" height="2" fill={colors.border} />
        <rect x="1" y="4" width="1" height="18" fill={colors.border} />
        <rect x="62" y="4" width="1" height="18" fill={colors.border} />
        <rect x="0" y="7" width="1" height="12" fill={colors.border} />
        <rect x="63" y="7" width="1" height="12" fill={colors.border} />
        <rect x="2" y="22" width="2" height="2" fill={colors.border} />
        <rect x="60" y="22" width="2" height="2" fill={colors.border} />
        <rect x="4" y="24" width="2" height="1" fill={colors.border} />
        <rect x="58" y="24" width="2" height="1" fill={colors.border} />
        <rect x="6" y="25" width="52" height="1" fill={colors.border} />

        <rect x="6" y="1" width="52" height="1" fill={colors.highlight} />
        <rect x="4" y="2" width="56" height="2" fill={colors.highlight} />
        <rect x="2" y="4" width="2" height="17" fill={colors.highlight} />
        <rect x="1" y="7" width="2" height="12" fill={colors.highlight} />

        <rect x="4" y="4" width="58" height="17" fill={colors.fill} />
        <rect x="3" y="7" width="60" height="12" fill={colors.fill} />

        <rect x="60" y="19" width="2" height="2" fill={colors.shadow} />
        <rect x="2" y="21" width="60" height="1" fill={colors.shadow} />
        <rect x="4" y="22" width="56" height="2" fill={colors.shadow} />
        <rect x="6" y="24" width="52" height="1" fill={colors.shadow} />
      </svg>

      <span className="pixel-theme-btn__label" style={{ color: colors.text }}>
        {darkMode ? '☀ CLAIR' : '☾ SOMBRE'}
      </span>
    </button>
  );
}
