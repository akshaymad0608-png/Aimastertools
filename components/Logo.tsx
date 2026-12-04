import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md';
  showWordmark?: boolean;
}

/**
 * The AI Master Tools logo: a slanted "AI" badge with a spark, then the name
 * in a heavy italic with a swoosh under it.
 *
 * It replaces the index-card mark. The wordmark and the swoosh are outlined
 * paths (Inter Display Black Italic), so the logo does not depend on a font
 * loading and looks the same everywhere.
 *
 * Colours come through `style` rather than presentation attributes, because
 * var() does not resolve in SVG paint attributes. That also makes the logo
 * follow the theme: in light mode the badge is the magenta accent with white
 * letters, in dark mode it is the light pink accent with dark letters, and
 * the name is always the primary text colour. One accent, as before.
 *
 * `showWordmark={false}` draws only the badge.
 */
const FILL_ACCENT = { fill: 'var(--color-primary)' };
const FILL_TEXT = { fill: 'var(--color-text-primary)' };
const FILL_ON_ACCENT = { fill: 'var(--color-background)' };

export const Logo: React.FC<LogoProps> = ({ size = 'md', showWordmark = true }) => {
  const height = size === 'sm' ? 32 : 46;

  if (!showWordmark) {
    return (
      <svg aria-hidden="true" width={height} height={height} viewBox="26 36 150 100" className="shrink-0">
        <g transform="skewX(-10)">
          <rect x="46" y="42" width="136" height="84" rx="20" style={FILL_ACCENT} />
        </g>
        <path d="M56.9 106H74.7L79.1 96.7H98L99.2 106H116.5L106.7 49.3H85.3ZM84.7 84.5 85 84C88.2 77.1 91.2 70.5 94.1 63.6C94.8 70.5 95.6 77.1 96.5 84L96.5 84.5ZM142.8 49.3H127L117.5 106H133.4Z" style={FILL_ON_ACCENT} />
      </svg>
    );
  }

  return (
    <svg
      role="img"
      aria-label="AI Master Tools"
      height={height}
      viewBox="20 2 644 146"
      className="shrink-0"
      style={{ height, width: 'auto', aspectRatio: '644.98828125/146' }}
    >
      <g transform="skewX(-10)">
        <rect x="46" y="42" width="136" height="84" rx="20" style={FILL_ACCENT} />
      </g>
      <path d="M56.9 106H74.7L79.1 96.7H98L99.2 106H116.5L106.7 49.3H85.3ZM84.7 84.5 85 84C88.2 77.1 91.2 70.5 94.1 63.6C94.8 70.5 95.6 77.1 96.5 84L96.5 84.5ZM142.8 49.3H127L117.5 106H133.4Z" style={FILL_ON_ACCENT} />
      <path d="M174 6C176 22 180 26 196 28C180 30 176 34 174 50C172 34 168 30 152 28C168 26 172 22 174 6Z" transform="translate(2,-2) scale(.82) translate(38,0)" style={FILL_ACCENT} />
      <path d="M195.7 104H210.5L213.9 83.2C214.5 79.7 215.4 72.9 216.3 66.2C216.9 72.8 217.6 79.5 218.1 83.2L221 104H233.2L242.9 83.2C244.6 79.4 247.7 72.3 250.5 65.5C249.2 72.3 247.7 79.6 247.1 83.2L243.7 104H258.4L267.3 50.2H244.8L237.2 67C235.6 70.6 233 76.9 230.7 82.4C230.2 76.9 229.6 70.6 229.2 67L227.1 50.2H204.7ZM277.8 104.9C282.8 104.9 287 102.6 289.4 98.4H289.5L288.6 104H302.7L309 65.8H294.9L294.1 70.6H293.9C292.3 66.9 289.2 65 284.2 65C274.6 65 266.5 73.2 264.6 84.8C262.6 97 267.7 104.9 277.8 104.9ZM283.9 93.5C280 93.5 278.3 90.1 279.2 84.8C280.1 79.6 282.8 76.2 286.8 76.2C290.7 76.2 293 79.6 292.1 84.8C291.3 90.1 287.9 93.5 283.9 93.5ZM325.8 105C337.8 105 346.5 98.6 346.5 90.3C346.5 85.1 343.1 82.2 335.8 80.9L327.9 79.6C326.1 79.3 325.3 78.6 325.3 77.6C325.3 75.9 327.3 74.6 330.1 74.6C333 74.6 334.6 76.1 334.4 78.5H347.5C347.6 77.9 347.7 77.1 347.7 76.6C347.7 69.5 341.1 65.1 330.5 65.1C318.7 65.1 310.6 70.8 310.6 79.1C310.6 84.6 314.3 88.1 321.3 89.2L328.2 90.4C330.6 90.8 331.5 91.4 331.5 92.5C331.5 94.1 329.4 95.4 326.4 95.4C323.4 95.4 321.7 94 321.8 91.5H307.7V91.9C307.7 99.9 315.1 105 325.8 105ZM380 65.8H372.1L373.8 55.4H359.4L357.6 65.8H351.2L349.4 76.8H355.8L353.2 92.6C351.9 100.5 355.7 104 365.7 104H373.7L375.5 93H370.9C368.3 93 367.7 92.3 368.1 90.1L370.3 76.8H378.1ZM396.6 104.9C407.8 104.9 414.9 99.4 417.6 91H404.4C403.7 93.3 401.8 94.8 397.9 94.8C393.3 94.8 392.1 92.8 392.1 89.5C408.7 89.3 419 87.8 419 77.7C419 69 411.5 65 402.3 65C389.8 65 380.5 72.4 378.4 84.9C376.2 98 383.7 104.9 396.6 104.9ZM393.1 81C393.9 77.8 395.5 75.2 400.8 75.2C404 75.2 405.9 76.2 405.9 77.8C405.9 79.6 403.8 80.7 393.1 81ZM418.6 104H433L436.1 85.7C436.9 80.6 440.3 77.4 444.8 77.4H450.1L452 65.8H448.4C443.2 65.8 440.1 67.7 437.9 72.8H437.8L438.9 65.8H424.9Z" style={FILL_TEXT} />
      <path d="M469 62.9H484.4L477.6 104H492.6L499.4 62.9H514.7L516.8 50.2H471.2ZM531 104.9C545.5 104.9 554.6 94.4 554.6 81.7C554.6 71.4 547.4 65 536.1 65C522.4 65 512.5 74.6 512.5 88.1C512.5 98.4 519.6 104.9 531 104.9ZM531.9 93.6C529.4 93.6 526.9 91.9 526.9 88.2C526.9 82.7 529.7 76.2 535.1 76.2C537.7 76.2 540.1 78 540.1 81.7C540.1 87.1 537.4 93.6 531.9 93.6ZM574.4 104.9C588.9 104.9 598 94.4 598 81.7C598 71.4 590.9 65 579.5 65C565.8 65 555.9 74.6 555.9 88.1C555.9 98.4 563.1 104.9 574.4 104.9ZM575.4 93.6C572.8 93.6 570.4 91.9 570.4 88.2C570.4 82.7 573.1 76.2 578.6 76.2C581.1 76.2 583.5 78 583.5 81.7C583.5 87.1 580.8 93.6 575.4 93.6ZM621.3 50.2H606.8L597.9 104H612.4ZM635.5 105C647.5 105 656.2 98.6 656.2 90.3C656.2 85.1 652.8 82.2 645.5 80.9L637.6 79.6C635.8 79.3 635 78.6 635 77.6C635 75.9 637 74.6 639.7 74.6C642.7 74.6 644.3 76.1 644.1 78.5H657.2C657.3 77.9 657.4 77.1 657.4 76.6C657.4 69.5 650.8 65.1 640.2 65.1C628.4 65.1 620.3 70.8 620.3 79.1C620.3 84.6 624 88.1 631 89.2L637.9 90.4C640.2 90.8 641.2 91.4 641.2 92.5C641.2 94.1 639 95.4 636.1 95.4C633.1 95.4 631.4 94 631.5 91.5H617.4V91.9C617.4 99.9 624.8 105 635.5 105Z" style={FILL_TEXT} />
      <path d="M206 132C270 142 360 140 653 118C350 134 270 134 206 132Z" style={FILL_ACCENT} />
    </svg>
  );
};

export default Logo;
