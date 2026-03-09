# StudyHQ 🎓

> Your smartest study companion

AI-powered exam preparation platform for Nigerian students. From Primary 1 to University level.

## 🚀 Quick Start

1. **Fix Supabase Key**: See `FIX_API_KEY.md`
2. **Setup Database**: Run SQL from `setup-database.sql` in Supabase
3. **Start Server**: `npm run dev`
4. **Visit**: http://localhost:3001

## 📍 Current Status

See `CURRENT_STATUS.md` for what's working and what needs to be fixed.

## ✨ Features

- 🤖 AI-generated practice questions (OpenAI GPT-4o-mini)
- 📊 Instant scoring and detailed analytics
- 🎯 Multiple exam boards (JAMB, WAEC, NECO)
- 🎨 Beautiful amber UI with dark/light mode
- 📱 Fully responsive design
- 👥 Group study rooms (coming soon)

## 🎓 Exam Coverage

- JAMB UTME
- WAEC SSCE
- NECO SSCE
- Common Entrance
- BECE
- Post-UTME
- IELTS (coming soon)

## 🛠️ Tech Stack

- **Framework**: Next.js 16 + React 19 + TypeScript
- **Styling**: Tailwind CSS v4 + Radix UI
- **Database**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth
- **AI**: OpenAI GPT-4o-mini
- **Deployment**: Vercel

## 📚 Documentation

### Setup & Configuration
- `CURRENT_STATUS.md` - Current status and blockers
- `FIX_API_KEY.md` - Fix Supabase key error
- `START_HERE.md` - Quick start guide
- `OAUTH_SETUP_SIMPLE.md` - OAuth setup (optional)

### Product & Design
- `PRD.md` - Product requirements
- `ARCHITECTURE.md` - System architecture
- `DESIGN_SYSTEM.md` - UI design system
- `CONTRIBUTING.md` - Development guidelines
- `DEPLOYMENT_CHECKLIST.md` - Production deployment

### Database
- `setup-database.sql` - Complete database schema
- `lib/supabase/schema.sql` - Original schema reference

## 🎨 Design System

- **Colors**: Black/White base with Amber (#F59E0B) accent
- **Cards**: All cards use amber backgrounds with black text
- **Typography**: Clean, modern, accessible
- **Theme**: Dark/Light mode support

## 📁 Project Structure

```
studyhq/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── auth/              # Authentication pages
│   ├── dashboard/         # Student dashboard
│   ├── practice/          # Practice test pages
│   └── arena/             # Group study rooms
├── components/            # React components
│   ├── ui/               # Radix UI components (57 components)
│   ├── cards/            # Feature cards
│   ├── forms/            # Form components
│   └── layout/           # Layout components
├── lib/                   # Core utilities
│   ├── ai/               # AI integration (OpenAI)
│   ├── supabase/         # Database client
│   ├── types/            # TypeScript types
│   └── constants/        # App constants
├── hooks/                 # Custom React hooks
└── public/                # Static assets
```

## 🔧 Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run type-check   # Check TypeScript types
npm run lint         # Lint code
```

## 📄 License

MIT

---

Built with ❤️ for Nigerian students
