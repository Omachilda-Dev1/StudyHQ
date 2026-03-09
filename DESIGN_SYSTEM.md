# StudyHQ Design System

## Color Palette

### Core Colors

**Light Mode:**
- Background: `#FFFFFF` (Pure White)
- Foreground: `#000000` (Pure Black)
- Accent: `#F59E0B` (Amber)

**Dark Mode:**
- Background: `#000000` (Pure Black)
- Foreground: `#FFFFFF` (Pure White)
- Accent: `#F59E0B` (Amber)

### Card Design

All cards across the platform use:
- Background: `#F59E0B` (Amber)
- Text: `#000000` (Black)
- Border: 2px solid amber
- Shadow: Large shadow for depth

This creates a bold, energetic, and highly recognizable visual identity.

### Usage Guidelines

```tsx
// Feature Card Example
<div className="bg-card text-card-foreground border-2 border-card shadow-lg rounded-xl p-6">
  <h3 className="text-xl font-semibold text-card-foreground">Title</h3>
  <p className="text-card-foreground/80">Description</p>
</div>

// Stats Card Example
<div className="bg-card text-card-foreground border-2 border-card shadow-lg rounded-lg p-4">
  <div className="text-3xl font-bold text-card-foreground">10K+</div>
  <p className="text-sm text-card-foreground/80">Active Students</p>
</div>

// Button Primary (Amber)
<button className="bg-accent hover:bg-accent/90 text-accent-foreground">
  Start Practice
</button>

// Button Secondary (Black/White)
<button className="bg-primary hover:bg-primary/90 text-primary-foreground">
  Learn More
</button>
```

## Typography

### Font Families
- **Headings:** Inter
- **Body:** DM Sans
- **Monospace:** Geist Mono

### Font Sizes
- **Hero:** 3.5rem - 4.5rem (56px - 72px)
- **H1:** 2.5rem - 3rem (40px - 48px)
- **H2:** 2rem - 2.5rem (32px - 40px)
- **H3:** 1.5rem - 1.75rem (24px - 28px)
- **Body:** 1rem - 1.125rem (16px - 18px)
- **Small:** 0.875rem (14px)

### Font Weights
- **Bold:** 700 (Headings, emphasis)
- **Semibold:** 600 (Subheadings)
- **Medium:** 500 (Buttons, labels)
- **Regular:** 400 (Body text)

## Spacing

Using Tailwind's spacing scale:
- **xs:** 0.5rem (8px)
- **sm:** 0.75rem (12px)
- **md:** 1rem (16px)
- **lg:** 1.5rem (24px)
- **xl:** 2rem (32px)
- **2xl:** 3rem (48px)
- **3xl:** 4rem (64px)

## Border Radius

- **sm:** 0.375rem (6px)
- **md:** 0.5rem (8px)
- **lg:** 0.625rem (10px)
- **xl:** 0.75rem (12px)
- **2xl:** 1rem (16px)
- **full:** 9999px (Circular)

## Shadows

```css
/* Card Shadow */
shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)

/* Card Hover Shadow */
shadow-xl: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)

/* Button Shadow */
shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)
```

## Component Patterns

### Feature Cards

```tsx
<motion.div
  whileHover={{ y: -8 }}
  className="group p-6 sm:p-8 rounded-xl bg-card text-card-foreground border-2 border-card hover:border-accent/80 transition-all duration-300 shadow-lg hover:shadow-xl"
>
  <div className="w-12 h-12 rounded-lg bg-background/20 text-card-foreground mb-4 flex items-center justify-center">
    <Icon className="w-6 h-6" />
  </div>
  <h3 className="text-xl font-semibold text-card-foreground mb-2">Title</h3>
  <p className="text-card-foreground/80 leading-relaxed">Description</p>
</motion.div>
```

### Stats Cards

```tsx
<motion.div
  whileHover={{ scale: 1.05, y: -5 }}
  className="p-4 sm:p-6 rounded-lg bg-card text-card-foreground border-2 border-card shadow-lg"
>
  <Icon className="w-5 h-5 text-card-foreground mb-2 mx-auto" />
  <div className="text-2xl sm:text-3xl font-bold text-card-foreground">10K+</div>
  <p className="text-xs sm:text-sm text-card-foreground/80 mt-1">Active Students</p>
</motion.div>
```

### Buttons

```tsx
// Primary Button (Amber)
<Button className="bg-accent hover:bg-accent/90 text-accent-foreground px-8 h-12 text-base font-semibold">
  Start Free Practice
</Button>

// Secondary Button (Outline)
<Button variant="outline" className="border-border px-8 h-12 text-base">
  Learn More
</Button>

// Ghost Button
<Button variant="ghost" className="hover:bg-accent/10 hover:text-accent">
  View Details
</Button>
```

### Input Fields

```tsx
<input
  type="text"
  className="w-full px-4 py-3 rounded-lg border-2 border-input bg-background text-foreground focus:border-accent focus:ring-2 focus:ring-accent/20 outline-none transition-all"
  placeholder="Enter your email"
/>
```

## Animations

### Hover Effects

```tsx
// Card Lift
whileHover={{ y: -8 }}

// Scale Up
whileHover={{ scale: 1.05 }}

// Combined
whileHover={{ scale: 1.05, y: -5 }}
```

### Transitions

```css
/* Standard transition */
transition-all duration-300

/* Fast transition */
transition-all duration-200

/* Slow transition */
transition-all duration-500
```

### Framer Motion Variants

```tsx
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
}
```

## Accessibility

### Color Contrast

All text on amber cards uses black (#000000) for maximum contrast:
- Amber (#F59E0B) + Black (#000000) = WCAG AAA compliant
- Contrast ratio: 8.3:1

### Focus States

```css
/* Focus ring on interactive elements */
focus:ring-2 focus:ring-accent focus:ring-offset-2
focus:outline-none

/* Focus visible for keyboard navigation */
focus-visible:ring-2 focus-visible:ring-accent
```

### Screen Reader Support

- Use semantic HTML (`<button>`, `<nav>`, `<main>`, etc.)
- Add ARIA labels where needed
- Ensure all interactive elements are keyboard accessible

## Responsive Design

### Breakpoints

```css
sm: 640px   /* Small devices */
md: 768px   /* Medium devices */
lg: 1024px  /* Large devices */
xl: 1280px  /* Extra large devices */
2xl: 1536px /* 2X large devices */
```

### Mobile-First Approach

```tsx
// Base styles for mobile, then scale up
<div className="text-base sm:text-lg md:text-xl lg:text-2xl">
  Responsive Text
</div>

<div className="p-4 sm:p-6 md:p-8 lg:p-10">
  Responsive Padding
</div>
```

## Dark Mode

The design system fully supports dark mode with automatic switching:

```tsx
// In layout.tsx
<ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
  {children}
</ThemeProvider>
```

All colors automatically adapt based on the `.dark` class applied to the root element.

## Brand Voice

### Tone
- Friendly and encouraging
- Nigerian-aware (use local context and examples)
- Supportive, not authoritative
- Celebrates progress and achievements

### Language
- Use "You've got this!" not "You can do it"
- "Start Free Practice" not "Sign Up"
- "Study Arena" not "Competition Mode"
- "Your smartest study companion" not "AI-powered platform"

---

**Last Updated:** March 2026  
**Version:** 1.0
