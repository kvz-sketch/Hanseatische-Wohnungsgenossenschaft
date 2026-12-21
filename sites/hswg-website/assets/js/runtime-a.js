/* @ds-bundle: {"format":4,"namespace":"GerlachGIGDesignSystem_9efe8b","components":[{"name":"GigMark","sourcePath":"components/brand/Logo.jsx"},{"name":"Logo","sourcePath":"components/brand/Logo.jsx"},{"name":"Badge","sourcePath":"components/data-display/Badge.jsx"},{"name":"Card","sourcePath":"components/data-display/Card.jsx"},{"name":"Tag","sourcePath":"components/data-display/Tag.jsx"},{"name":"Dialog","sourcePath":"components/feedback/Dialog.jsx"},{"name":"Button","sourcePath":"components/forms/Button.jsx"},{"name":"Checkbox","sourcePath":"components/forms/Checkbox.jsx"},{"name":"IconButton","sourcePath":"components/forms/IconButton.jsx"},{"name":"Input","sourcePath":"components/forms/Input.jsx"},{"name":"Radio","sourcePath":"components/forms/Radio.jsx"},{"name":"Select","sourcePath":"components/forms/Select.jsx"},{"name":"Switch","sourcePath":"components/forms/Switch.jsx"},{"name":"Tabs","sourcePath":"components/navigation/Tabs.jsx"}],"sourceHashes":{"components/brand/Logo.jsx":"8244d1da836c","components/data-display/Badge.jsx":"4745c8cb8f22","components/data-display/Card.jsx":"461d9a5ef3ae","components/data-display/Tag.jsx":"15d339c43787","components/feedback/Dialog.jsx":"933076a0395e","components/forms/Button.jsx":"376db395d76b","components/forms/Checkbox.jsx":"2ffb90cbff03","components/forms/IconButton.jsx":"c98593a41d5e","components/forms/Input.jsx":"7f531562ac0c","components/forms/Radio.jsx":"c0f2c3e2cd8f","components/forms/Select.jsx":"ce2259707a52","components/forms/Switch.jsx":"ac222ae997f6","components/navigation/Tabs.jsx":"958264e0d4cb"},"inlinedExternals":[],"unexposedExports":[]} */

(() => {

const __ds_ns = (window.GerlachGIGDesignSystem_9efe8b = window.GerlachGIGDesignSystem_9efe8b || {});

const __ds_scope = {};

(__ds_ns.__errors = __ds_ns.__errors || []);

// components/brand/Logo.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/* Resolve the design-system root URL from the loaded bundle <script>, so logo
   image src works regardless of the consuming page's directory depth. */
function dsRoot() {
  if (typeof document === "undefined") return "";
  if (window.__gigRoot != null) return window.__gigRoot;
  const s = [...document.querySelectorAll("script")].find(x => /_ds_bundle\.js/.test(x.src || ""));
  return window.__gigRoot = s ? s.src.replace(/_ds_bundle\.js.*$/, "") : "";
}

/* The brand roof mark — two strokes meeting at an apex (the "Dachsymbol"). */
function GigMark({
  size = 40,
  color = "currentColor",
  strokeWidth = 8.5,
  style,
  ...rest
}) {
  const w = size;
  const h = Math.round(size * (72 / 128));
  return /*#__PURE__*/React.createElement("svg", _extends({
    width: w,
    height: h,
    viewBox: "0 0 128 72",
    fill: "none",
    role: "img",
    "aria-label": "Gerlach roof mark",
    style: style
  }, rest), /*#__PURE__*/React.createElement("path", {
    d: "M6 66 L64 8 L122 66",
    stroke: color,
    strokeWidth: strokeWidth,
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }));
}

/* Real logo artwork provided by the client (assets/logos). Each brand has a
   positive (dark) and negative (white) lockup with the Namenszusatz baked in. */
const LOGO = {
  gig: {
    primary: "gig-logo.png",
    white: "gig-logo-white.png",
    ratio: 1000 / 870,
    label: "GIG · Gerlach Immobilien Gruppe"
  },
  "hansea-invest": {
    primary: "hansea-invest-logo.png",
    white: "hansea-invest-logo-white.png",
    ratio: 1000 / 801,
    label: "Hansea Invest eG"
  },
  "hanseatische-wg": {
    primary: "hanseatische-logo.png",
    white: "hanseatische-logo-white.png",
    ratio: 1200 / 521,
    label: "Hanseatische Wohnungsgenossenschaft"
  },
  "hansea-grow": {
    primary: "hansea-grow-logo.png",
    ratio: 900 / 723,
    label: "Hansea Grow"
  },
  "immo-affiliate": {
    primary: "immo-affiliate-logo.png",
    ratio: 1100 / 537,
    label: "Immo Affiliate Network"
  },
  kapitalanlagevertrieb: {
    primary: "kapitalanlagevertrieb-logo.png",
    ratio: 1200 / 342,
    label: "Kapitalanlagevertrieb.de"
  },
  projektsuchtkapital: {
    primary: "projektsuchtkapital-logo.png",
    ratio: 1400 / 364,
    label: "Projektsuchtkapital.de"
  }
};
const HEIGHTS = {
  sm: 54,
  md: 82,
  lg: 124
};

/* Full brand lockup using the real client artwork. Positive (dark) exists for
   all seven marks; white (negative) artwork exists for GIG, Hansea Invest eG and
   the Hanseatische Wohnungsgenossenschaft — for the others, variant="white"
   falls back to a recolorable type lockup so it stays visible on dark surfaces. */
function Logo({
  brand = "gig",
  variant = "primary",
  // "primary" (dark) | "white"
  size = "md",
  // "sm" | "md" | "lg"
  showNamenszusatz = true,
  style,
  ...rest
}) {
  const height = HEIGHTS[size] ?? HEIGHTS.md;
  const entry = LOGO[brand];
  if (entry && (variant !== "white" || entry.white)) {
    const file = variant === "white" ? entry.white : entry.primary;
    return /*#__PURE__*/React.createElement("img", _extends({
      src: `${dsRoot()}assets/logos/${file}`,
      alt: entry.label,
      height: height,
      width: Math.round(height * entry.ratio),
      style: {
        display: "block",
        height,
        width: "auto",
        ...style
      }
    }, rest));
  }

  // Fallback type lockup (white variant of a mark with no white artwork, or unknown brand)
  const color = variant === "white" ? "var(--gig-white)" : "var(--gig-navy)";
  const scale = height / 82;
  const wordmark = entry ? entry.label.replace(/ · .*/, "") : brand;
  return /*#__PURE__*/React.createElement("span", _extends({
    style: {
      display: "inline-flex",
      flexDirection: "column",
      alignItems: "center",
      gap: `${7 * scale}px`,
      color,
      lineHeight: 1,
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement(GigMark, {
    size: 40 * scale,
    color: color,
    strokeWidth: 7
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-display)",
      fontWeight: 500,
      fontSize: `${26 * scale}px`,
      letterSpacing: "0.01em",
      color,
      whiteSpace: "nowrap"
    }
  }, wordmark), showNamenszusatz && /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-ui)",
      fontWeight: 500,
      textTransform: "uppercase",
      letterSpacing: "0.2em",
      fontSize: `${8 * scale}px`,
      color,
      opacity: variant === "white" ? 0.92 : 0.82
    }
  }, "Gerlach Immobilien Gruppe"));
}
Object.assign(__ds_scope, { GigMark, Logo });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/brand/Logo.jsx", error: String((e && e.message) || e) }); }

// components/data-display/Badge.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
let injected = false;
function injectStyles() {
  if (injected || typeof document === "undefined") return;
  injected = true;
  const css = `
.gig-badge{display:inline-flex;align-items:center;gap:5px;font-family:var(--font-ui);
  font-weight:var(--fw-semibold);font-size:var(--text-caption);line-height:1;
  padding:5px 9px;border-radius:var(--radius-sm);letter-spacing:.01em;white-space:nowrap;}
.gig-badge svg{width:12px;height:12px;}
.gig-badge--navy{background:var(--gig-navy);color:var(--gig-white);}
.gig-badge--gold{background:var(--gig-gold);color:var(--gig-navy);}
.gig-badge--coral{background:var(--coral-100);color:var(--coral-600);}
.gig-badge--neutral{background:var(--grey-100);color:var(--grey-700);}
.gig-badge--success{background:rgba(63,143,107,.12);color:var(--status-success);}
.gig-badge--outline{background:transparent;color:var(--gig-navy);
  box-shadow:inset 0 0 0 1px var(--navy-200);}
.gig-badge--soft{background:var(--navy-050);color:var(--navy-600);}
`;
  const el = document.createElement("style");
  el.setAttribute("data-gig", "badge");
  el.textContent = css;
  document.head.appendChild(el);
}
function Badge({
  variant = "navy",
  icon,
  className = "",
  children,
  ...rest
}) {
  injectStyles();
  return /*#__PURE__*/React.createElement("span", _extends({
    className: `gig-badge gig-badge--${variant} ${className}`.trim()
  }, rest), icon, children);
}
Object.assign(__ds_scope, { Badge });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data-display/Badge.jsx", error: String((e && e.message) || e) }); }

// components/data-display/Card.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
let injected = false;
function injectStyles() {
  if (injected || typeof document === "undefined") return;
  injected = true;
  const css = `
.gig-card{background:var(--surface-card);border-radius:var(--radius-md);
  border:var(--border-width) solid var(--border-subtle);overflow:hidden;
  transition:box-shadow var(--duration-base) var(--ease-standard),
    transform var(--duration-base) var(--ease-standard),
    border-color var(--duration-base) var(--ease-standard);}
.gig-card--flat{box-shadow:none;}
.gig-card--raised{box-shadow:var(--shadow-md);border-color:transparent;}
.gig-card--navy{background:var(--gig-navy);border-color:transparent;color:var(--gig-white);}
.gig-card--interactive{cursor:pointer;}
.gig-card--interactive:hover{box-shadow:var(--shadow-lg);transform:translateY(-2px);}
.gig-card--accent-gold{border-top:3px solid var(--gig-gold);}
.gig-card--accent-coral{border-top:3px solid var(--gig-coral);}
.gig-card__body{padding:var(--space-5);}
.gig-card__media{display:block;width:100%;object-fit:cover;}
`;
  const el = document.createElement("style");
  el.setAttribute("data-gig", "card");
  el.textContent = css;
  document.head.appendChild(el);
}
function Card({
  variant = "flat",
  // flat | raised | navy
  accent,
  // undefined | "gold" | "coral"
  interactive = false,
  media,
  padded = true,
  className = "",
  children,
  ...rest
}) {
  injectStyles();
  const cls = ["gig-card", `gig-card--${variant}`, accent ? `gig-card--accent-${accent}` : "", interactive ? "gig-card--interactive" : "", className].filter(Boolean).join(" ");
  return /*#__PURE__*/React.createElement("div", _extends({
    className: cls
  }, rest), media && (typeof media === "string" ? /*#__PURE__*/React.createElement("img", {
    className: "gig-card__media",
    src: media,
    alt: ""
  }) : /*#__PURE__*/React.createElement("div", {
    className: "gig-card__media"
  }, media)), padded ? /*#__PURE__*/React.createElement("div", {
    className: "gig-card__body"
  }, children) : children);
}
Object.assign(__ds_scope, { Card });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data-display/Card.jsx", error: String((e && e.message) || e) }); }

// components/data-display/Tag.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
let injected = false;
function injectStyles() {
  if (injected || typeof document === "undefined") return;
  injected = true;
  const css = `
.gig-tag{display:inline-flex;align-items:center;gap:6px;font-family:var(--font-ui);
  font-weight:var(--fw-medium);font-size:var(--text-sm);line-height:1;
  padding:6px 12px;border-radius:var(--radius-pill);background:var(--gig-white);
  color:var(--gig-navy);border:var(--border-width) solid var(--border-default);
  transition:border-color var(--duration-base) var(--ease-standard),
    background var(--duration-base) var(--ease-standard),color var(--duration-base) var(--ease-standard);}
.gig-tag--selected{background:var(--gig-navy);color:var(--gig-white);border-color:var(--gig-navy);}
.gig-tag--clickable{cursor:pointer;}
.gig-tag--clickable:hover:not(.gig-tag--selected){border-color:var(--gig-navy);}
.gig-tag__remove{display:inline-flex;margin:-2px -4px -2px 0;padding:2px;border:none;
  background:transparent;color:inherit;cursor:pointer;border-radius:50%;opacity:.7;}
.gig-tag__remove:hover{opacity:1;}
.gig-tag__remove svg{width:13px;height:13px;}
`;
  const el = document.createElement("style");
  el.setAttribute("data-gig", "tag");
  el.textContent = css;
  document.head.appendChild(el);
}
function Tag({
  selected = false,
  onRemove,
  className = "",
  children,
  onClick,
  ...rest
}) {
  injectStyles();
  const clickable = Boolean(onClick);
  const cls = ["gig-tag", selected ? "gig-tag--selected" : "", clickable ? "gig-tag--clickable" : "", className].filter(Boolean).join(" ");
  return /*#__PURE__*/React.createElement("span", _extends({
    className: cls,
    onClick: onClick
  }, rest), children, onRemove && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "gig-tag__remove",
    "aria-label": "Entfernen",
    onClick: e => {
      e.stopPropagation();
      onRemove(e);
    }
  }, /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2.4",
    strokeLinecap: "round"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M18 6 6 18M6 6l12 12"
  }))));
}
Object.assign(__ds_scope, { Tag });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data-display/Tag.jsx", error: String((e && e.message) || e) }); }

// components/feedback/Dialog.jsx
try { (() => {
let injected = false;
function injectStyles() {
  if (injected || typeof document === "undefined") return;
  injected = true;
  const css = `
.gig-dialog__overlay{position:fixed;inset:0;background:rgba(12,16,48,.55);
  backdrop-filter:blur(2px);display:flex;align-items:center;justify-content:center;
  padding:24px;z-index:1000;animation:gigDlgFade var(--duration-base) var(--ease-standard);}
.gig-dialog{background:var(--gig-white);border-radius:var(--radius-md);
  box-shadow:var(--shadow-xl);width:100%;max-width:var(--_max,480px);
  max-height:calc(100vh - 48px);display:flex;flex-direction:column;overflow:hidden;
  animation:gigDlgIn var(--duration-slow) var(--ease-out);}
.gig-dialog__head{display:flex;align-items:flex-start;gap:16px;
  padding:var(--space-5) var(--space-5) 0;}
.gig-dialog__titles{flex:1;}
.gig-dialog__title{font-family:var(--font-display);font-weight:var(--fw-display-medium);
  font-size:var(--text-headline);color:var(--gig-navy);line-height:1.2;margin:0;}
.gig-dialog__desc{font-family:var(--font-ui);font-size:var(--text-sm);
  color:var(--text-muted);margin:6px 0 0;line-height:1.5;}
.gig-dialog__close{flex:none;appearance:none;border:none;background:transparent;
  cursor:pointer;color:var(--grey-500);padding:4px;border-radius:var(--radius-sm);
  transition:background var(--duration-base),color var(--duration-base);}
.gig-dialog__close:hover{background:var(--grey-100);color:var(--gig-navy);}
.gig-dialog__body{padding:var(--space-4) var(--space-5);font-family:var(--font-ui);
  font-size:var(--text-body-size);color:var(--text-body);line-height:1.6;overflow:auto;}
.gig-dialog__foot{display:flex;justify-content:flex-end;gap:10px;
  padding:0 var(--space-5) var(--space-5);}
@keyframes gigDlgFade{from{opacity:0}to{opacity:1}}
@keyframes gigDlgIn{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}
`;
  const el = document.createElement("style");
  el.setAttribute("data-gig", "dialog");
  el.textContent = css;
  document.head.appendChild(el);
}
function Dialog({
  open,
  onClose,
  title,
  description,
  footer,
  maxWidth = 480,
  showClose = true,
  children
}) {
  injectStyles();
  React.useEffect(() => {
    if (!open) return;
    const onKey = e => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return /*#__PURE__*/React.createElement("div", {
    className: "gig-dialog__overlay",
    onClick: e => {
      if (e.target === e.currentTarget) onClose?.();
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "gig-dialog",
    role: "dialog",
    "aria-modal": "true",
    style: {
      "--_max": `${maxWidth}px`
    }
  }, (title || showClose) && /*#__PURE__*/React.createElement("div", {
    className: "gig-dialog__head"
  }, /*#__PURE__*/React.createElement("div", {
    className: "gig-dialog__titles"
  }, title && /*#__PURE__*/React.createElement("h2", {
    className: "gig-dialog__title"
  }, title), description && /*#__PURE__*/React.createElement("p", {
    className: "gig-dialog__desc"
  }, description)), showClose && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "gig-dialog__close",
    "aria-label": "Schlie\xDFen",
    onClick: () => onClose?.()
  }, /*#__PURE__*/React.createElement("svg", {
    width: "20",
    height: "20",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M18 6 6 18M6 6l12 12"
  })))), children && /*#__PURE__*/React.createElement("div", {
    className: "gig-dialog__body"
  }, children), footer && /*#__PURE__*/React.createElement("div", {
    className: "gig-dialog__foot"
  }, footer)));
}
Object.assign(__ds_scope, { Dialog });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/feedback/Dialog.jsx", error: String((e && e.message) || e) }); }

// components/forms/Button.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
let injected = false;
function injectStyles() {
  if (injected || typeof document === "undefined") return;
  injected = true;
  const css = `
.gig-btn{--_bg:var(--gig-navy);--_fg:var(--gig-white);--_bd:transparent;
  display:inline-flex;align-items:center;justify-content:center;gap:8px;
  font-family:var(--font-ui);font-weight:var(--fw-semibold);
  border:var(--border-width-thick) solid var(--_bd);border-radius:var(--radius-sm);
  background:var(--_bg);color:var(--_fg);cursor:pointer;white-space:nowrap;
  text-decoration:none;line-height:1;letter-spacing:0.01em;
  transition:background var(--duration-base) var(--ease-standard),
    color var(--duration-base) var(--ease-standard),
    border-color var(--duration-base) var(--ease-standard),
    transform var(--duration-fast) var(--ease-standard),
    box-shadow var(--duration-base) var(--ease-standard);}
.gig-btn:focus-visible{outline:none;box-shadow:var(--shadow-focus);}
.gig-btn:active{transform:translateY(0.5px);}
.gig-btn[disabled]{opacity:.42;cursor:not-allowed;transform:none;}
.gig-btn--sm{height:34px;padding:0 14px;font-size:var(--text-sm);}
.gig-btn--md{height:42px;padding:0 20px;font-size:var(--text-body-size);}
.gig-btn--lg{height:52px;padding:0 30px;font-size:var(--text-lg);}
.gig-btn--primary{--_bg:var(--gig-navy);--_fg:var(--gig-white);}
.gig-btn--primary:hover:not([disabled]){--_bg:var(--navy-600);}
.gig-btn--primary:active:not([disabled]){--_bg:var(--navy-800);}
.gig-btn--secondary{--_bg:transparent;--_fg:var(--gig-navy);--_bd:var(--navy-200);}
.gig-btn--secondary:hover:not([disabled]){--_bg:var(--navy-050);--_bd:var(--gig-navy);}
.gig-btn--gold{--_bg:var(--gig-gold);--_fg:var(--gig-navy);}
.gig-btn--gold:hover:not([disabled]){--_bg:var(--gold-600);}
.gig-btn--ghost{--_bg:transparent;--_fg:var(--gig-navy);--_bd:transparent;}
.gig-btn--ghost:hover:not([disabled]){--_bg:var(--navy-050);}
.gig-btn--on-navy{--_bg:transparent;--_fg:var(--gig-white);--_bd:var(--border-on-navy);}
.gig-btn--on-navy:hover:not([disabled]){--_bg:rgba(255,255,255,.1);--_bd:rgba(255,255,255,.4);}
.gig-btn--block{width:100%;}
.gig-btn svg{width:1.05em;height:1.05em;flex:none;}
`;
  const el = document.createElement("style");
  el.setAttribute("data-gig", "button");
  el.textContent = css;
  document.head.appendChild(el);
}
function Button({
  variant = "primary",
  // primary | secondary | gold | ghost | on-navy
  size = "md",
  // sm | md | lg
  block = false,
  as,
  leadingIcon,
  trailingIcon,
  className = "",
  children,
  ...rest
}) {
  injectStyles();
  const Tag = as || (rest.href ? "a" : "button");
  const cls = ["gig-btn", `gig-btn--${variant}`, `gig-btn--${size}`, block ? "gig-btn--block" : "", className].filter(Boolean).join(" ");
  return /*#__PURE__*/React.createElement(Tag, _extends({
    className: cls
  }, rest), leadingIcon, children != null && /*#__PURE__*/React.createElement("span", null, children), trailingIcon);
}
Object.assign(__ds_scope, { Button });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Button.jsx", error: String((e && e.message) || e) }); }

// components/forms/Checkbox.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
let injected = false;
function injectStyles() {
  if (injected || typeof document === "undefined") return;
  injected = true;
  const css = `
.gig-check{display:inline-flex;align-items:flex-start;gap:10px;font-family:var(--font-ui);
  font-size:var(--text-body-size);color:var(--text-body);cursor:pointer;line-height:1.4;}
.gig-check__box{position:relative;flex:none;width:20px;height:20px;margin-top:1px;
  border:var(--border-width-thick) solid var(--border-default);border-radius:var(--radius-xs);
  background:var(--gig-white);display:flex;align-items:center;justify-content:center;
  transition:background var(--duration-fast) var(--ease-standard),border-color var(--duration-fast) var(--ease-standard);}
.gig-check__box svg{width:13px;height:13px;color:var(--gig-white);
  opacity:0;transform:scale(.6);transition:opacity var(--duration-fast) var(--ease-standard),transform var(--duration-fast) var(--ease-standard);}
.gig-check__input{position:absolute;opacity:0;width:0;height:0;}
.gig-check:hover .gig-check__box{border-color:var(--navy-300);}
.gig-check__input:checked + .gig-check__box,
.gig-check__input:indeterminate + .gig-check__box{background:var(--gig-navy);border-color:var(--gig-navy);}
.gig-check__input:checked + .gig-check__box svg,
.gig-check__input:indeterminate + .gig-check__box svg{opacity:1;transform:scale(1);}
.gig-check__input:focus-visible + .gig-check__box{box-shadow:var(--shadow-focus);}
.gig-check__input:disabled + .gig-check__box{background:var(--grey-100);border-color:var(--grey-300);}
.gig-check--disabled{opacity:.5;cursor:not-allowed;}
.gig-check__desc{display:block;font-size:var(--text-sm);color:var(--text-muted);margin-top:2px;}
`;
  const el = document.createElement("style");
  el.setAttribute("data-gig", "checkbox");
  el.textContent = css;
  document.head.appendChild(el);
}
function Checkbox({
  label,
  description,
  indeterminate = false,
  disabled = false,
  className = "",
  ...rest
}) {
  injectStyles();
  const ref = React.useRef(null);
  React.useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return /*#__PURE__*/React.createElement("label", {
    className: `gig-check${disabled ? " gig-check--disabled" : ""} ${className}`.trim()
  }, /*#__PURE__*/React.createElement("input", _extends({
    ref: ref,
    type: "checkbox",
    className: "gig-check__input",
    disabled: disabled
  }, rest)), /*#__PURE__*/React.createElement("span", {
    className: "gig-check__box"
  }, /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "3.5",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, indeterminate ? /*#__PURE__*/React.createElement("path", {
    d: "M5 12h14"
  }) : /*#__PURE__*/React.createElement("path", {
    d: "M20 6 9 17l-5-5"
  }))), (label || description) && /*#__PURE__*/React.createElement("span", null, label, description && /*#__PURE__*/React.createElement("span", {
    className: "gig-check__desc"
  }, description)));
}
Object.assign(__ds_scope, { Checkbox });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Checkbox.jsx", error: String((e && e.message) || e) }); }

// components/forms/IconButton.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
let injected = false;
function injectStyles() {
  if (injected || typeof document === "undefined") return;
  injected = true;
  const css = `
.gig-iconbtn{display:inline-flex;align-items:center;justify-content:center;
  border:var(--border-width-thick) solid transparent;border-radius:var(--radius-sm);
  background:transparent;color:var(--gig-navy);cursor:pointer;padding:0;
  transition:background var(--duration-base) var(--ease-standard),
    color var(--duration-base) var(--ease-standard),
    border-color var(--duration-base) var(--ease-standard);}
.gig-iconbtn:focus-visible{outline:none;box-shadow:var(--shadow-focus);}
.gig-iconbtn[disabled]{opacity:.42;cursor:not-allowed;}
.gig-iconbtn--sm{width:34px;height:34px;}
.gig-iconbtn--md{width:42px;height:42px;}
.gig-iconbtn--lg{width:52px;height:52px;}
.gig-iconbtn--ghost:hover:not([disabled]){background:var(--navy-050);}
.gig-iconbtn--solid{background:var(--gig-navy);color:var(--gig-white);}
.gig-iconbtn--solid:hover:not([disabled]){background:var(--navy-600);}
.gig-iconbtn--outline{border-color:var(--navy-200);}
.gig-iconbtn--outline:hover:not([disabled]){border-color:var(--gig-navy);background:var(--navy-050);}
.gig-iconbtn--on-navy{color:var(--gig-white);border-color:var(--border-on-navy);}
.gig-iconbtn--on-navy:hover:not([disabled]){background:rgba(255,255,255,.1);}
.gig-iconbtn svg{width:1.15em;height:1.15em;}
.gig-iconbtn--sm{font-size:16px;}.gig-iconbtn--md{font-size:19px;}.gig-iconbtn--lg{font-size:22px;}
`;
  const el = document.createElement("style");
  el.setAttribute("data-gig", "iconbutton");
  el.textContent = css;
  document.head.appendChild(el);
}
function IconButton({
  variant = "ghost",
  // ghost | solid | outline | on-navy
  size = "md",
  // sm | md | lg
  "aria-label": ariaLabel,
  className = "",
  children,
  ...rest
}) {
  injectStyles();
  const cls = ["gig-iconbtn", `gig-iconbtn--${variant}`, `gig-iconbtn--${size}`, className].filter(Boolean).join(" ");
  return /*#__PURE__*/React.createElement("button", _extends({
    type: "button",
    className: cls,
    "aria-label": ariaLabel
  }, rest), children);
}
Object.assign(__ds_scope, { IconButton });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/IconButton.jsx", error: String((e && e.message) || e) }); }

// components/forms/Input.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
let injected = false;
function injectStyles() {
  if (injected || typeof document === "undefined") return;
  injected = true;
  const css = `
.gig-field{display:flex;flex-direction:column;gap:6px;font-family:var(--font-ui);}
.gig-field__label{font-size:var(--text-sm);font-weight:var(--fw-medium);color:var(--gig-navy);}
.gig-field__req{color:var(--coral-600);margin-left:2px;}
.gig-field__wrap{position:relative;display:flex;align-items:center;}
.gig-input{width:100%;height:44px;padding:0 14px;font-family:var(--font-ui);
  font-size:var(--text-body-size);color:var(--text-body);background:var(--gig-white);
  border:var(--border-width) solid var(--border-default);border-radius:var(--radius-sm);
  transition:border-color var(--duration-base) var(--ease-standard),
    box-shadow var(--duration-base) var(--ease-standard);outline:none;}
.gig-input::placeholder{color:var(--grey-400);}
.gig-input:hover:not(:disabled):not([aria-invalid=true]){border-color:var(--navy-300);}
.gig-input:focus{border-color:var(--gig-navy);box-shadow:var(--shadow-focus);}
.gig-input:disabled{background:var(--grey-100);color:var(--grey-500);cursor:not-allowed;}
.gig-input[aria-invalid=true]{border-color:var(--coral-600);}
.gig-input[aria-invalid=true]:focus{box-shadow:0 0 0 3px rgba(232,90,73,.28);}
.gig-input--has-lead{padding-left:42px;}
.gig-input--has-trail{padding-right:42px;}
.gig-field__icon{position:absolute;top:50%;transform:translateY(-50%);
  color:var(--grey-500);display:flex;font-size:18px;pointer-events:none;}
.gig-field__icon--lead{left:13px;}.gig-field__icon--trail{right:13px;}
.gig-field__msg{font-size:var(--text-xs);color:var(--text-muted);}
.gig-field__msg--error{color:var(--coral-600);}
`;
  const el = document.createElement("style");
  el.setAttribute("data-gig", "input");
  el.textContent = css;
  document.head.appendChild(el);
}
let uid = 0;
function Input({
  label,
  hint,
  error,
  required = false,
  leadingIcon,
  trailingIcon,
  id,
  className = "",
  ...rest
}) {
  injectStyles();
  const [autoId] = React.useState(() => id || `gig-input-${++uid}`);
  const invalid = Boolean(error);
  const inputCls = ["gig-input", leadingIcon ? "gig-input--has-lead" : "", trailingIcon ? "gig-input--has-trail" : "", className].filter(Boolean).join(" ");
  return /*#__PURE__*/React.createElement("div", {
    className: "gig-field"
  }, label && /*#__PURE__*/React.createElement("label", {
    className: "gig-field__label",
    htmlFor: autoId
  }, label, required && /*#__PURE__*/React.createElement("span", {
    className: "gig-field__req"
  }, "*")), /*#__PURE__*/React.createElement("div", {
    className: "gig-field__wrap"
  }, leadingIcon && /*#__PURE__*/React.createElement("span", {
    className: "gig-field__icon gig-field__icon--lead"
  }, leadingIcon), /*#__PURE__*/React.createElement("input", _extends({
    id: autoId,
    className: inputCls,
    "aria-invalid": invalid || undefined,
    required: required
  }, rest)), trailingIcon && /*#__PURE__*/React.createElement("span", {
    className: "gig-field__icon gig-field__icon--trail"
  }, trailingIcon)), (error || hint) && /*#__PURE__*/React.createElement("span", {
    className: `gig-field__msg${error ? " gig-field__msg--error" : ""}`
  }, error || hint));
}
Object.assign(__ds_scope, { Input });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Input.jsx", error: String((e && e.message) || e) }); }

// components/forms/Radio.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
let injected = false;
function injectStyles() {
  if (injected || typeof document === "undefined") return;
  injected = true;
  const css = `
.gig-radio{display:inline-flex;align-items:flex-start;gap:10px;font-family:var(--font-ui);
  font-size:var(--text-body-size);color:var(--text-body);cursor:pointer;line-height:1.4;}
.gig-radio__dot{position:relative;flex:none;width:20px;height:20px;margin-top:1px;border-radius:50%;
  border:var(--border-width-thick) solid var(--border-default);background:var(--gig-white);
  transition:border-color var(--duration-fast) var(--ease-standard);}
.gig-radio__dot::after{content:"";position:absolute;inset:0;margin:auto;width:9px;height:9px;
  border-radius:50%;background:var(--gig-navy);transform:scale(0);
  transition:transform var(--duration-fast) var(--ease-standard);}
.gig-radio__input{position:absolute;opacity:0;width:0;height:0;}
.gig-radio:hover .gig-radio__dot{border-color:var(--navy-300);}
.gig-radio__input:checked + .gig-radio__dot{border-color:var(--gig-navy);}
.gig-radio__input:checked + .gig-radio__dot::after{transform:scale(1);}
.gig-radio__input:focus-visible + .gig-radio__dot{box-shadow:var(--shadow-focus);}
.gig-radio__input:disabled + .gig-radio__dot{background:var(--grey-100);border-color:var(--grey-300);}
.gig-radio--disabled{opacity:.5;cursor:not-allowed;}
.gig-radio__desc{display:block;font-size:var(--text-sm);color:var(--text-muted);margin-top:2px;}
`;
  const el = document.createElement("style");
  el.setAttribute("data-gig", "radio");
  el.textContent = css;
  document.head.appendChild(el);
}
function Radio({
  label,
  description,
  disabled = false,
  className = "",
  ...rest
}) {
  injectStyles();
  return /*#__PURE__*/React.createElement("label", {
    className: `gig-radio${disabled ? " gig-radio--disabled" : ""} ${className}`.trim()
  }, /*#__PURE__*/React.createElement("input", _extends({
    type: "radio",
    className: "gig-radio__input",
    disabled: disabled
  }, rest)), /*#__PURE__*/React.createElement("span", {
    className: "gig-radio__dot"
  }), (label || description) && /*#__PURE__*/React.createElement("span", null, label, description && /*#__PURE__*/React.createElement("span", {
    className: "gig-radio__desc"
  }, description)));
}
Object.assign(__ds_scope, { Radio });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Radio.jsx", error: String((e && e.message) || e) }); }

// components/forms/Select.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
let injected = false;
function injectStyles() {
  if (injected || typeof document === "undefined") return;
  injected = true;
  const css = `
.gig-select-field{display:flex;flex-direction:column;gap:6px;font-family:var(--font-ui);}
.gig-select-field__label{font-size:var(--text-sm);font-weight:var(--fw-medium);color:var(--gig-navy);}
.gig-select-wrap{position:relative;display:flex;align-items:center;}
.gig-select{width:100%;height:44px;padding:0 40px 0 14px;font-family:var(--font-ui);
  font-size:var(--text-body-size);color:var(--text-body);background:var(--gig-white);
  border:var(--border-width) solid var(--border-default);border-radius:var(--radius-sm);
  appearance:none;cursor:pointer;outline:none;
  transition:border-color var(--duration-base) var(--ease-standard),box-shadow var(--duration-base) var(--ease-standard);}
.gig-select:hover:not(:disabled){border-color:var(--navy-300);}
.gig-select:focus{border-color:var(--gig-navy);box-shadow:var(--shadow-focus);}
.gig-select:disabled{background:var(--grey-100);color:var(--grey-500);cursor:not-allowed;}
.gig-select-chevron{position:absolute;right:13px;top:50%;transform:translateY(-50%);
  pointer-events:none;color:var(--grey-500);}
.gig-select-field__msg{font-size:var(--text-xs);color:var(--text-muted);}
`;
  const el = document.createElement("style");
  el.setAttribute("data-gig", "select");
  el.textContent = css;
  document.head.appendChild(el);
}
let uid = 0;
function Select({
  label,
  hint,
  id,
  options,
  placeholder,
  children,
  className = "",
  ...rest
}) {
  injectStyles();
  const [autoId] = React.useState(() => id || `gig-select-${++uid}`);
  return /*#__PURE__*/React.createElement("div", {
    className: "gig-select-field"
  }, label && /*#__PURE__*/React.createElement("label", {
    className: "gig-select-field__label",
    htmlFor: autoId
  }, label), /*#__PURE__*/React.createElement("div", {
    className: "gig-select-wrap"
  }, /*#__PURE__*/React.createElement("select", _extends({
    id: autoId,
    className: `gig-select ${className}`.trim()
  }, rest), placeholder && /*#__PURE__*/React.createElement("option", {
    value: "",
    disabled: true
  }, placeholder), options ? options.map(o => {
    const opt = typeof o === "string" ? {
      value: o,
      label: o
    } : o;
    return /*#__PURE__*/React.createElement("option", {
      key: opt.value,
      value: opt.value
    }, opt.label);
  }) : children), /*#__PURE__*/React.createElement("svg", {
    className: "gig-select-chevron",
    width: "16",
    height: "16",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, /*#__PURE__*/React.createElement("path", {
    d: "m6 9 6 6 6-6"
  }))), hint && /*#__PURE__*/React.createElement("span", {
    className: "gig-select-field__msg"
  }, hint));
}
Object.assign(__ds_scope, { Select });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Select.jsx", error: String((e && e.message) || e) }); }

// components/forms/Switch.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
let injected = false;
function injectStyles() {
  if (injected || typeof document === "undefined") return;
  injected = true;
  const css = `
.gig-switch{display:inline-flex;align-items:center;gap:10px;font-family:var(--font-ui);
  font-size:var(--text-body-size);color:var(--text-body);cursor:pointer;}
.gig-switch__track{position:relative;flex:none;width:42px;height:24px;border-radius:var(--radius-pill);
  background:var(--grey-300);transition:background var(--duration-base) var(--ease-standard);}
.gig-switch__thumb{position:absolute;top:2px;left:2px;width:20px;height:20px;border-radius:50%;
  background:var(--gig-white);box-shadow:var(--shadow-sm);
  transition:transform var(--duration-base) var(--ease-out);}
.gig-switch__input{position:absolute;opacity:0;width:0;height:0;}
.gig-switch__input:checked + .gig-switch__track{background:var(--gig-navy);}
.gig-switch__input:checked + .gig-switch__track .gig-switch__thumb{transform:translateX(18px);}
.gig-switch__input:focus-visible + .gig-switch__track{box-shadow:var(--shadow-focus);}
.gig-switch--disabled{opacity:.5;cursor:not-allowed;}
`;
  const el = document.createElement("style");
  el.setAttribute("data-gig", "switch");
  el.textContent = css;
  document.head.appendChild(el);
}
function Switch({
  label,
  disabled = false,
  className = "",
  ...rest
}) {
  injectStyles();
  return /*#__PURE__*/React.createElement("label", {
    className: `gig-switch${disabled ? " gig-switch--disabled" : ""} ${className}`.trim()
  }, /*#__PURE__*/React.createElement("input", _extends({
    type: "checkbox",
    role: "switch",
    className: "gig-switch__input",
    disabled: disabled
  }, rest)), /*#__PURE__*/React.createElement("span", {
    className: "gig-switch__track"
  }, /*#__PURE__*/React.createElement("span", {
    className: "gig-switch__thumb"
  })), label && /*#__PURE__*/React.createElement("span", null, label));
}
Object.assign(__ds_scope, { Switch });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Switch.jsx", error: String((e && e.message) || e) }); }

// components/navigation/Tabs.jsx
try { (() => {
let injected = false;
function injectStyles() {
  if (injected || typeof document === "undefined") return;
  injected = true;
  const css = `
.gig-tabs{font-family:var(--font-ui);}
.gig-tabs__list{display:flex;gap:4px;border-bottom:var(--border-width) solid var(--border-subtle);}
.gig-tabs__tab{position:relative;appearance:none;border:none;background:transparent;
  font-family:var(--font-ui);font-weight:var(--fw-medium);font-size:var(--text-body-size);
  color:var(--text-muted);padding:12px 16px;cursor:pointer;white-space:nowrap;
  transition:color var(--duration-base) var(--ease-standard);}
.gig-tabs__tab:hover{color:var(--gig-navy);}
.gig-tabs__tab--active{color:var(--gig-navy);font-weight:var(--fw-semibold);}
.gig-tabs__tab--active::after{content:"";position:absolute;left:12px;right:12px;bottom:-1px;
  height:2px;background:var(--gig-navy);border-radius:2px;}
.gig-tabs__tab:focus-visible{outline:none;box-shadow:var(--shadow-focus);border-radius:var(--radius-sm);}
.gig-tabs--pill .gig-tabs__list{border:none;gap:6px;background:var(--grey-100);padding:4px;
  border-radius:var(--radius-md);display:inline-flex;}
.gig-tabs--pill .gig-tabs__tab{padding:8px 16px;border-radius:var(--radius-sm);}
.gig-tabs--pill .gig-tabs__tab--active{background:var(--gig-white);color:var(--gig-navy);
  box-shadow:var(--shadow-xs);}
.gig-tabs--pill .gig-tabs__tab--active::after{display:none;}
.gig-tabs__panel{padding-top:var(--space-5);}
`;
  const el = document.createElement("style");
  el.setAttribute("data-gig", "tabs");
  el.textContent = css;
  document.head.appendChild(el);
}
function Tabs({
  tabs = [],
  value,
  defaultValue,
  onChange,
  variant = "underline",
  children
}) {
  injectStyles();
  const controlled = value !== undefined;
  const [internal, setInternal] = React.useState(defaultValue ?? tabs[0]?.value);
  const active = controlled ? value : internal;
  const select = v => {
    if (!controlled) setInternal(v);
    onChange?.(v);
  };
  const activeTab = tabs.find(t => t.value === active);
  return /*#__PURE__*/React.createElement("div", {
    className: `gig-tabs${variant === "pill" ? " gig-tabs--pill" : ""}`
  }, /*#__PURE__*/React.createElement("div", {
    className: "gig-tabs__list",
    role: "tablist"
  }, tabs.map(t => /*#__PURE__*/React.createElement("button", {
    key: t.value,
    type: "button",
    role: "tab",
    "aria-selected": t.value === active,
    className: `gig-tabs__tab${t.value === active ? " gig-tabs__tab--active" : ""}`,
    onClick: () => select(t.value)
  }, t.label))), (activeTab?.content || children) && /*#__PURE__*/React.createElement("div", {
    className: "gig-tabs__panel",
    role: "tabpanel"
  }, activeTab?.content ?? (typeof children === "function" ? children(active) : children)));
}
Object.assign(__ds_scope, { Tabs });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/navigation/Tabs.jsx", error: String((e && e.message) || e) }); }

__ds_ns.GigMark = __ds_scope.GigMark;

__ds_ns.Logo = __ds_scope.Logo;

__ds_ns.Badge = __ds_scope.Badge;

__ds_ns.Card = __ds_scope.Card;

__ds_ns.Tag = __ds_scope.Tag;

__ds_ns.Dialog = __ds_scope.Dialog;

__ds_ns.Button = __ds_scope.Button;

__ds_ns.Checkbox = __ds_scope.Checkbox;

__ds_ns.IconButton = __ds_scope.IconButton;

__ds_ns.Input = __ds_scope.Input;

__ds_ns.Radio = __ds_scope.Radio;

__ds_ns.Select = __ds_scope.Select;

__ds_ns.Switch = __ds_scope.Switch;

__ds_ns.Tabs = __ds_scope.Tabs;

})();
