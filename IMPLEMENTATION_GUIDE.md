# StudyHQ Implementation Guide

This guide provides a step-by-step approach to implementing StudyHQ features based on the PRD.

## Phase 1: MVP Core (Weeks 3-8)

### Week 3-4: Authentication & User Profiles

**Tasks:**
1. Set up Supabase project and configure auth
2. Implement email/password signup and login
3. Add Google OAuth integration
4. Create user profile setup flow (level, exam board, subjects)
5. Build student dashboard layout

**Files to create:**
- `lib/supabase.ts` - Supabase client configuration
- `app/auth/signup/page.tsx` - Signup page (already exists)
- `app/auth/login/page.tsx` - Login page (already exists)
- `app/dashboard/page.tsx` - Dashboard (already exists)
- `components/forms/ProfileSetup.tsx` - Profile configuration

**Database tables:**
```sql
-- users (handled by Supabase Auth)
-- profiles
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  full_name TEXT,
  level TEXT, -- 'primary-1' to 'university-4'
  exam_board TEXT, -- 'jamb', 'waec', 'neco', etc.
  subjects TEXT[], -- array of subject codes
  school_id UUID,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Week 5-6: AI Question Generation Engine

**Tasks:**
1. Set up Anthropic Claude API integration
2. Create prompt templates for different exam boards
3. Build question generation service
4. Implement question validation pipeline
5. Create practice test UI

**Files to create:**
- `lib/ai/claude.ts` - Claude API client
- `lib/ai/prompts.ts` - Prompt templates
- `lib/ai/question-generator.ts` - Question generation logic
- `app/practice/setup/page.tsx` - Test configuration (already exists)
- `app/practice/[testId]/page.tsx` - Test taking interface (already exists)
- `components/practice/QuestionCard.tsx` - Question display component

**Example prompt template:**
```typescript
export const generateQuestionPrompt = (params: {
  subject: string;
  level: string;
  examBoard: string;
  topic?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  count: number;
}) => `
You are an expert Nigerian exam question writer for ${params.examBoard}.
Generate ${params.count} multiple-choice questions for ${params.subject} at ${params.level} level.
${params.topic ? `Focus on the topic: ${params.topic}` : ''}
Difficulty: ${params.difficulty}

Requirements:
- Align with Nigerian NERDC curriculum
- Use Nigerian context and examples
- Provide 4 options (A-D)
- Include detailed explanation for correct answer
- Ensure factual accuracy

Return JSON array with this structure:
[{
  "question": "...",
  "options": ["A. ...", "B. ...", "C. ...", "D. ..."],
  "correctAnswer": "A",
  "explanation": "...",
  "topic": "...",
  "difficulty": "medium"
}]
`;
```

### Week 7-8: Results & Analytics

**Tasks:**
1. Build score calculation engine
2. Create results display page
3. Implement session history
4. Add performance analytics charts
5. Set up email delivery with Resend

**Files to create:**
- `lib/scoring.ts` - Score calculation utilities
- `app/practice/results/[testId]/page.tsx` - Results page (already exists)
- `components/analytics/ScoreChart.tsx` - Performance visualization
- `components/analytics/StrengthsMap.tsx` - Topic strengths display
- `lib/email/templates.tsx` - Email templates with React Email

**Database tables:**
```sql
CREATE TABLE test_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id),
  subject TEXT NOT NULL,
  exam_board TEXT NOT NULL,
  question_count INTEGER NOT NULL,
  correct_count INTEGER NOT NULL,
  score_percentage DECIMAL(5,2),
  time_taken_seconds INTEGER,
  completed_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE test_answers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID REFERENCES test_sessions(id),
  question_text TEXT NOT NULL,
  user_answer TEXT,
  correct_answer TEXT NOT NULL,
  is_correct BOOLEAN,
  topic TEXT,
  difficulty TEXT
);
```

## Phase 2: Group Study Rooms (Weeks 9-14)

### Week 9-10: Room Infrastructure

**Tasks:**
1. Set up Socket.io server
2. Create room creation and joining flow
3. Implement room lobby with member list
4. Build synchronized timer system

**Files to create:**
- `lib/socket/server.ts` - Socket.io server setup
- `lib/socket/client.ts` - Socket.io client hooks
- `app/arena/page.tsx` - Arena landing page (already exists)
- `app/arena/create/page.tsx` - Room creation
- `app/arena/[roomCode]/page.tsx` - Room lobby and test
- `components/arena/RoomLobby.tsx` - Waiting room UI

**Database tables:**
```sql
CREATE TABLE study_rooms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  room_code TEXT UNIQUE NOT NULL,
  creator_id UUID REFERENCES profiles(id),
  subject TEXT NOT NULL,
  question_count INTEGER NOT NULL,
  timer_minutes INTEGER NOT NULL,
  difficulty TEXT NOT NULL,
  status TEXT DEFAULT 'waiting', -- 'waiting', 'active', 'completed'
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE room_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  room_id UUID REFERENCES study_rooms(id),
  user_id UUID REFERENCES profiles(id),
  joined_at TIMESTAMP DEFAULT NOW(),
  score INTEGER,
  rank INTEGER
);
```

### Week 11-12: Live Competition Features

**Tasks:**
1. Implement real-time leaderboard updates
2. Add live progress indicators
3. Build group results screen
4. Create shareable results card

**Files to create:**
- `components/arena/LiveLeaderboard.tsx` - Real-time rankings
- `components/arena/GroupResults.tsx` - Post-session results
- `components/arena/ShareCard.tsx` - Social media share card
- `lib/arena/results-generator.ts` - Results card image generation

### Week 13-14: Gamification

**Tasks:**
1. Implement XP and points system
2. Create badges and achievements
3. Build daily streak tracker
4. Add referral program

**Files to create:**
- `lib/gamification/xp.ts` - XP calculation
- `lib/gamification/badges.ts` - Badge definitions and unlocking
- `components/gamification/StreakCounter.tsx` - Daily streak display
- `components/gamification/BadgeDisplay.tsx` - Achievement showcase

## Phase 3: Monetization (Weeks 15-20)

### Week 15-16: Paystack Integration

**Tasks:**
1. Set up Paystack account and API keys
2. Implement subscription plans
3. Create payment flow
4. Build subscription management

**Files to create:**
- `lib/payments/paystack.ts` - Paystack API client
- `app/pricing/page.tsx` - Pricing page
- `app/checkout/page.tsx` - Payment checkout
- `components/payments/SubscriptionCard.tsx` - Plan selection

### Week 17-18: Parent Portal

**Tasks:**
1. Create parent account linking
2. Build parent dashboard
3. Implement progress monitoring
4. Set up weekly email reports

**Files to create:**
- `app/parent/dashboard/page.tsx` - Parent dashboard (already exists)
- `components/parent/ProgressOverview.tsx` - Child progress display
- `components/parent/WeakAreasReport.tsx` - Areas needing attention
- `lib/email/parent-reports.tsx` - Parent email templates

### Week 19-20: IELTS Module (Premium)

**Tasks:**
1. Create IELTS-specific question types
2. Build writing task interface
3. Implement AI essay scoring
4. Add speaking simulation

**Files to create:**
- `app/ielts/page.tsx` - IELTS module landing
- `app/ielts/writing/page.tsx` - Writing tasks
- `app/ielts/speaking/page.tsx` - Speaking simulation
- `lib/ai/ielts-scoring.ts` - IELTS-specific AI scoring

## Phase 4: Scale & Polish (Weeks 21-28)

### AI Chat Assistant
- Floating chat widget on all pages
- Context-aware responses based on current subject
- Step-by-step problem solving
- Exam strategy guidance

### Mobile PWA
- Service worker for offline support
- App manifest for "Add to Home Screen"
- Push notifications for streaks
- Optimized for low-data mode

### School B2B Portal
- Bulk license management
- School administrator dashboard
- Student cohort tracking
- Custom branding options

## Development Best Practices

### Performance
- Use Next.js Image component for all images
- Implement lazy loading for heavy components
- Cache AI responses in Redis
- Optimize for 3G connections

### Accessibility
- Use semantic HTML
- Add ARIA labels where needed
- Ensure keyboard navigation works
- Test with screen readers

### Security
- Validate all user inputs
- Use Supabase RLS policies
- Rate limit AI API calls
- Sanitize user-generated content

### Testing
- Write unit tests for utilities
- Test AI prompt outputs manually
- Verify payment flows in sandbox
- Test on real Nigerian networks

## Deployment Checklist

- [ ] Environment variables configured in Vercel
- [ ] Supabase production database set up
- [ ] Paystack live keys added
- [ ] Custom domain configured (studyhq.ng)
- [ ] SSL certificate active
- [ ] Error tracking (Sentry) configured
- [ ] Analytics (PostHog) set up
- [ ] Email sending (Resend) verified
- [ ] SMS OTP (Termii) tested
- [ ] CDN (Cloudflare) configured

---

For detailed feature specifications, refer to PRD.md
