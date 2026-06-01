# Bardo / 渡界 — Design System

## Color Strategy
**Restrained with Committed Gold Accent**

### Primary Palette
- **Void/Background** — `#0a0a0b` 深黑色背景，营造中阴界的虚空感
- **Surface** — `#111111` 面板和卡片表面
- **Border** — `rgba(255,255,255,0.05)` 极细的分隔线

### Accent Colors
- **Gold (主强调色)** — `#E49B0F` 金色，象征智慧和神圣，使用率约15%
  - Dim: `#a06f07`
  - Faint: `rgba(228,155,15,0.1)`
- **Cinnabar (次要强调)** — `#8B0000` 朱砂红，用于警告和特殊标记

### Text Colors
- **Primary** — `#F5F0E8` 羊皮纸白，主要文本
- **Secondary** — `#D3C4A5` 暗羊皮纸色，次要文本
- **Tertiary** — `#8a7d62` 更暗的羊皮纸色
- **Muted** — `#4a4a4a` 灰色，辅助信息

### Prayer Flag Colors (结构标记)
- Blue `#1B4F8A` / White `#F5F0E8` / Red `#8B0000` / Green `#2D5A27` / Yellow `#E49B0F`

## Typography

### Font Families
- **Serif** — `Noto Serif SC` 用于中文标题和正文，传达学术和传统感
- **Mono** — `JetBrains Mono` 用于英文标签、坐标、元数据，营造档案感
- **Tibetan** — `Tibetan Machine Uni` 用于藏文文本

### Scale & Hierarchy
- **Hero Title** — 14px Tibetan + 13px Serif, bold
- **Section Heading** — 16px Serif, bold
- **Body** — 11-12px Serif, regular
- **Label** — 9-10px Mono, uppercase, tracked (0.2-0.3em)
- **Metadata** — 8px Mono, muted

### Line Length
面板内容宽度控制在 400-500px，确保可读性

## Layout & Spacing

### Grid System
- **Header** — 42px 固定高度
- **Panel** — 420px 宽度，右侧滑入
- **Spacing Scale** — 4px base unit (4, 8, 12, 16, 20, 24, 32, 40)

### Rhythm
- 组件间距不统一，通过变化创造节奏感
- 密集信息区域（如时间线）使用紧凑间距
- 重要内容周围留白更多

## Elevation & Depth

### Layers (z-index)
- Map: 0
- Ambient UI (footer text): 300
- Header: 400
- Panel: 500
- Modal: 600

### Borders
- **Hairline** — 1px solid rgba(255,255,255,0.05)
- **Gold Hairline** — 1px solid rgba(228,155,15,0.15)
- **Accent Line** — 24px × 1px gold bar

### Effects
- **Backdrop Blur** — 8px on header
- **Grain Texture** — SVG noise overlay at 3.2% opacity
- **Vignette** — Radial gradient on map edges
- **Scanlines** — Subtle horizontal lines on panels (optional)

## Motion & Animation

### Timing
- **Fast** — 150ms for hover states
- **Standard** — 300-450ms for transitions
- **Slow** — 3s for ambient glow pulse

### Easing
- **Ease Out** — `cubic-bezier(0.16,1,0.3,1)` for slide-ins
- **Ease In-Out** — for glow and pulse effects

### Animations
- **Fade In** — Opacity 0→1 + translateY(6px→0)
- **Slide In** — Panel enters from right
- **Glow Pulse** — Ambient text opacity oscillation
- **Spin Slow** — 20s rotation for Dharma Wheel

### Performance
- Avoid animating layout properties
- Use `transform` and `opacity` only
- Respect `prefers-reduced-motion`

## Components

### Lotus Marker
- SVG icon with 8 petals
- Hover: scale(1.3)
- Active: scale(1.4) + glow
- Color: Gold with optional glow filter

### Site Nav Pills
- Horizontal scrollable list in header
- Active state: gold underline + background tint
- Hover: subtle background change

### Decoding Panel
- 420px width, full height
- Slide in from right with backdrop
- Six pillar tabs (神话/艺术/仪式/时间线/能量/电影)
- Close button with X icon

### Prayer Flag Strip
- 5 vertical bars (3px × 14px each)
- Colors in order: Blue, White, Red, Green, Yellow
- Centered in header, 55% opacity

## Accessibility

### Focus States
- 1px gold outline with 2px offset
- Visible on all interactive elements

### Keyboard Navigation
- Tab through site nav pills
- Enter to select site
- Escape to close panel
- Arrow keys for pillar tabs

### Screen Readers
- ARIA labels on all icons
- Semantic HTML structure
- Alt text for decorative elements marked as `aria-hidden`

### Reduced Motion
- All animations disabled when `prefers-reduced-motion: reduce`
- Transitions reduced to 0.01ms

## Responsive Behavior

### Breakpoints
- **Desktop** — 1024px+ (default)
- **Tablet** — 768-1023px (panel overlay full screen)
- **Mobile** — <768px (panel takes full screen, header stacks)

### Adaptations
- Panel width: 420px → 100vw on mobile
- Header: horizontal → vertical stack on small screens
- Site nav: scrollable on all sizes
- Map: always full viewport minus header

## Technical Notes

### CSS Architecture
- Tailwind CSS 4 with custom theme tokens
- Global styles in `app/globals.css`
- Component-specific styles inline or in CSS modules

### Performance
- Leaflet map tiles: grayscale filter applied
- Dynamic imports for map component (avoid SSR issues)
- Minimal JavaScript, mostly CSS animations

### Browser Support
- Modern browsers (Chrome, Firefox, Safari, Edge)
- CSS Grid and Flexbox
- CSS custom properties
- Backdrop filter (with fallback)
