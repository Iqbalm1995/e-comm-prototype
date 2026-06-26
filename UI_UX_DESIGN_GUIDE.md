# Premium UI/UX Design System Guide

This guide defines the design tokens, layout patterns, color schemes, and interaction guidelines for building modern, responsive, and visually stunning web interfaces. Use it as a reference for any future feature implementations.

---

## 1. Color Palette (Harmonious HSL System)

Instead of using default browser colors, leverage custom HSL variables to maintain consistent shading, interactive opacity states, and smooth shadows.

### Dark Theme (Default)
| Token | CSS Variable / Value | Description |
| :--- | :--- | :--- |
| **Background App** | `hsl(220, 25%, 5%)` | Deep navy-slate base background |
| **Card / Container** | `hsla(220, 20%, 10%, 0.7)` | Semi-transparent card body |
| **Card Hover** | `hsla(220, 20%, 15%, 0.95)` | Accent card hover background |
| **Border Default** | `hsla(0, 0%, 100%, 0.08)` | Low-contrast boundary lines |
| **Border Active** | `hsla(260, 80%, 70%, 0.5)` | Focus ring and active input border |
| **Accent Primary** | `hsl(260, 85%, 65%)` | Electric Violet (primary actions, brand glow) |
| **Accent Secondary** | `hsl(175, 90%, 45%)` | Vibrant Teal (success states, refetches, stats) |
| **Accent Alert** | `hsl(345, 85%, 60%)` | Coral Rose (error alerts, delete buttons) |
| **Text Primary** | `hsl(210, 40%, 98%)` | Crisp text |
| **Text Secondary** | `hsl(215, 20%, 65%)` | Subtitles, muted fields, descriptions |

---

## 2. Typography & Hierarchy

Ensure clean, legible styling. Import modern sans-serif typography like **Inter**, **Outfit**, or **Geist** via Google Fonts.

- **Hero Headings (H1)**: `font-size: 2.75rem`, `font-weight: 800`, `letter-spacing: -0.04em`, `line-height: 1.15`.
- **Card Headings (H2)**: `font-size: 1.5rem`, `font-weight: 700`, `letter-spacing: -0.02em`.
- **Section Headings (H3)**: `font-size: 1.15rem`, `font-weight: 600`.
- **Body Copy**: `font-size: 0.95rem`, `line-height: 1.6`.
- **Code & Metadata**: `font-family: 'JetBrains Mono', monospace`, `font-size: 0.85rem`.

---

## 3. Glassmorphism & Depth

To create premium, modern cards, combine semi-transparent backgrounds with a backdrop blur and soft borders:
```css
.glass-card {
  background-color: var(--bg-card);
  backdrop-filter: blur(12px) saturate(180%);
  -webkit-backdrop-filter: blur(12px) saturate(180%);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
```

---

## 4. Interactive Feedback & Micro-animations

Dynamic, responsive UI components feel alive and engage users.

### Interactive Hover Scaling
Make buttons and cards lift on hover:
```css
.card:hover {
  transform: translateY(-4px) scale(1.01);
  background-color: var(--bg-card-hover);
  border-color: rgba(255, 255, 255, 0.15);
  box-shadow: 0 12px 24px rgba(139, 92, 246, 0.15);
}
```

### Soft Input Focus Glow
Use a soft shadow boundary to make inputs stand out when active:
```css
.input-field {
  transition: border-color 0.2s, box-shadow 0.2s;
}
.input-field:focus {
  outline: none;
  border-color: hsl(260, 80%, 70%);
  box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.25);
}
```

### Skeletal Loaders & Spinners
Never leave loading views empty. Implement soft flashing state skeletons:
```css
@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
.skeleton-shimmer {
  background: linear-gradient(90deg, rgba(255,255,255,0.03) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.03) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}
```

---

## 5. Accessibility Checkpoints
1. **Readable Contrast**: Maintain standard contrast ratios (at least 4.5:1 for body copy).
2. **Keyboard Nav**: Focus rings must remain fully functional.
3. **Screen Readers**: Provide `aria-label` elements for icon-only buttons.
