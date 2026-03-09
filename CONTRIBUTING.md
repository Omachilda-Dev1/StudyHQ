# Contributing to StudyHQ

Thank you for your interest in contributing to StudyHQ! This document provides guidelines and instructions for contributing to the project.

## Development Philosophy

StudyHQ is designed to be built with AI assistance. We prioritize:
- Well-documented, modern technologies
- Simple, maintainable code
- Mobile-first, accessible design
- Fast performance on 3G connections

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/yourusername/studyhq.git`
3. Install dependencies: `pnpm install`
4. Copy `.env.example` to `.env.local` and add your API keys
5. Run the development server: `pnpm dev`

## Code Standards

### TypeScript
- Use TypeScript for all new code
- Avoid `any` types - use proper typing
- Use interfaces for object shapes
- Export types alongside components

### React Components
- Use functional components with hooks
- Keep components small and focused
- Use shadcn/ui components when possible
- Follow the existing component structure

### Styling
- Use Tailwind CSS utility classes
- Follow mobile-first responsive design
- Use CSS variables for theming
- Maintain dark mode support

### File Naming
- Components: PascalCase (e.g., `QuestionCard.tsx`)
- Utilities: camelCase (e.g., `formatScore.ts`)
- Pages: lowercase with hyphens (e.g., `practice-setup`)

## Commit Messages

Follow conventional commits format:

```
feat: add group study room timer
fix: resolve question navigation bug
docs: update API documentation
style: format code with prettier
refactor: simplify score calculation
test: add tests for AI question generation
chore: update dependencies
```

## Pull Request Process

1. Create a feature branch: `git checkout -b feat/your-feature-name`
2. Make your changes and commit with clear messages
3. Push to your fork: `git push origin feat/your-feature-name`
4. Open a Pull Request with:
   - Clear description of changes
   - Screenshots for UI changes
   - Link to related issue (if applicable)

## Testing

- Test on mobile devices (or Chrome DevTools mobile view)
- Verify dark mode works correctly
- Check accessibility with screen readers
- Test on slow 3G connections

## AI Question Quality

When working on AI question generation:
- Test across multiple subjects and levels
- Verify curriculum alignment
- Check for factual accuracy
- Ensure explanations are clear and helpful

## Nigerian Context

Remember our target users:
- Design for limited data connectivity
- Use Nigerian English and examples
- Consider payment methods (USSD, bank transfer)
- Test with Nigerian phone numbers and addresses

## Questions?

Open an issue or contact the team at dev@studyhq.ng

---

Thank you for helping make StudyHQ better for Nigerian students! 🎓
