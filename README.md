# StudyHQ

An AI-powered exam preparation platform designed for Nigerian students preparing for JAMB, WAEC, and NECO examinations.

## Overview

StudyHQ leverages artificial intelligence to generate customized practice questions, provide intelligent tutoring, and deliver detailed performance analytics. The platform combines adaptive learning with competitive features to help students excel in their examinations.

## Features

- **AI-Powered Question Generation**: Groq and Google Gemini AI generate unlimited practice questions aligned with Nigerian curriculum standards
- **Adaptive Practice Tests**: Customizable tests with 10-50 questions across multiple difficulty levels
- **Real-Time Feedback**: Immediate answer validation with correct/incorrect highlighting
- **Performance Analytics**: Detailed topic-wise accuracy tracking and performance insights
- **AI Tutor**: Interactive chat interface for instant explanations and study guidance
- **User Authentication**: Secure login and signup with Supabase
- **Responsive Design**: Optimized for desktop and mobile devices with amber accent color scheme

## Technology Stack

- **Frontend**: Next.js 16 with TypeScript and Tailwind CSS
- **Backend**: Next.js API routes with Node.js runtime
- **Database**: Supabase (PostgreSQL)
- **AI Integration**: Groq API (Llama 3.3 70B) and Google Gemini
- **Authentication**: Supabase Auth
- **UI Components**: Shadcn/ui with custom styling

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Git
- Supabase account
- Groq API key (free tier available)
- Google Gemini API key (optional, for backup)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/Omachilda-Dev1/StudyHQ.git
cd StudyHQ
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables in `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
GROQ_API_KEY=your_groq_api_key
GEMINI_API_KEY=your_gemini_api_key
```

4. Set up the database:
```bash
npm run setup-db
```

5. Start the development server:
```bash
npm run dev
```

Visit `http://localhost:3000` to access the application.

## Project Structure

```
StudyHQ/
├── app/
│   ├── api/              # API routes for questions, chat, sessions
│   ├── auth/             # Authentication pages
│   ├── dashboard/        # User dashboard
│   ├── practice/         # Practice test flow
│   └── layout.tsx        # Root layout
├── components/
│   ├── ui/               # Shadcn UI components
│   ├── cards/            # Custom card components
│   └── forms/            # Form components
├── lib/
│   ├── ai/               # AI integration (Groq, Gemini)
│   ├── supabase/         # Database client
│   └── types/            # TypeScript types
├── public/               # Static assets
└── styles/               # Global styles
```

## API Endpoints

- `POST /api/questions/generate` - Generate practice questions
- `POST /api/questions/explain` - Get AI explanation for questions
- `POST /api/chat` - AI tutor chat interface
- `POST /api/sessions/create` - Create test session
- `POST /api/sessions/submit` - Submit test answers

## Database Schema

Key tables:
- `profiles` - User profile information
- `test_sessions` - Test attempt records
- `test_answers` - User answers and scoring
- `question_cache` - Generated questions cache

## Configuration

### AI Providers

The system uses a fallback mechanism:
1. Primary: Groq API (Llama 3.3 70B)
2. Backup: Google Gemini (gemini-1.5-flash)
3. Fallback: Mock question bank

For large question sets (16-50 questions), the system automatically batches requests to stay within token limits.

### Supabase Setup

1. Create a new Supabase project
2. Run the SQL schema from `lib/supabase/schema.sql`
3. Enable email authentication
4. Configure Row Level Security policies

## Development

### Running Tests

```bash
npm run test
```

### Building for Production

```bash
npm run build
npm start
```

### Code Quality

The project uses TypeScript for type safety and follows Next.js best practices.

## Performance Considerations

- Questions are generated in batches for optimal token usage
- Session storage is used for test data to avoid URL size limits
- Lazy loading for components and images
- Optimized database queries with proper indexing

## Security

- Environment variables are never exposed to the client
- Supabase Row Level Security policies protect user data
- Authentication required for all protected routes
- API rate limiting recommended for production

## Future Enhancements

- OAuth integration (Google, Facebook)
- Study groups and collaborative learning
- Mobile application
- Advanced analytics dashboard
- Question difficulty calibration
- Spaced repetition algorithm

## Contributing

Contributions are welcome. Please follow the existing code style and submit pull requests with clear descriptions.

## License

This project is proprietary software. All rights reserved.

## Support

For issues or questions, please contact the development team or open an issue on GitHub.

## Deployment

The application is optimized for deployment on Vercel. Configure environment variables in your deployment platform and push to your repository.

```bash
git push origin main
```

Vercel will automatically build and deploy the application.
