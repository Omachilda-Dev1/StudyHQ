# Design Document: Study Arena Room-Based Competition

## Overview

The Study Arena Room-Based Competition feature enables real-time competitive quiz sessions where Nigerian students can compete simultaneously on the same questions with live leaderboard updates. This design implements a Kahoot-style experience using Next.js 16, TypeScript, Supabase, and Supabase Realtime for WebSocket-based live updates.

### Key Design Decisions

1. **Real-time Architecture**: Supabase Realtime channels for WebSocket-based live updates instead of polling
2. **Server-side Question Generation**: Questions generated once per room and stored in JSONB to ensure all participants see identical questions
3. **Optimistic UI Updates**: Client-side state updates with server reconciliation for responsive UX
4. **Room Code Format**: 6-character alphanumeric codes (uppercase) for easy verbal/SMS sharing
5. **State Machine**: Explicit room states (waiting → active → completed) with server-side enforcement
6. **Session Linking**: Each room member gets a test_session record linked via room_members table

## Architecture

### System Components

```
┌─────────────────────────────────────────────────────────────┐
│                     Client Layer (Next.js)                   │
├─────────────────────────────────────────────────────────────┤
│  • Room Creation UI          • Waiting Room UI               │
│  • Competition UI            • Results UI                    │
│  • Realtime Subscriptions    • State Management (React)      │
└─────────────────────────────────────────────────────────────┘
                              ↕ HTTP/WebSocket
┌─────────────────────────────────────────────────────────────┐
│                    API Layer (Next.js API Routes)            │
├─────────────────────────────────────────────────────────────┤
│  • POST /api/rooms/create    • POST /api/rooms/join         │
│  • POST /api/rooms/start     • POST /api/rooms/submit       │
│  • POST /api/rooms/leave     • GET  /api/rooms/[code]       │
└─────────────────────────────────────────────────────────────┘
                              ↕ SQL/Realtime
┌─────────────────────────────────────────────────────────────┐
│                  Database Layer (Supabase)                   │
├─────────────────────────────────────────────────────────────┤
│  • PostgreSQL Tables         • Row Level Security            │
│  • Realtime Channels         • Database Functions            │
│  • Indexes                   • Triggers                      │
└─────────────────────────────────────────────────────────────┘
                              ↕ HTTP
┌─────────────────────────────────────────────────────────────┐
│                   AI Layer (Claude API)                      │
├─────────────────────────────────────────────────────────────┤
│  • Question Generation       • Batch Processing              │
│  • Validation                • Caching                       │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow

#### Room Creation Flow
```
User → Create Room UI → POST /api/rooms/create
  → Generate room_code
  → Insert study_rooms record
  → Insert room_members record (creator)
  → Return room_code
  → Navigate to waiting room
```

#### Room Joining Flow
```
User → Enter Code UI → POST /api/rooms/join
  → Validate room_code
  → Check room status
  → Insert room_members record
  → Broadcast via Realtime
  → Navigate to waiting room
```

#### Competition Start Flow
```
Creator → Start Button → POST /api/rooms/start
  → Generate questions (AI)
  → Store questions in study_rooms.questions
  → Update status to 'active'
  → Create test_sessions for all members
  → Update room_members.session_id
  → Broadcast start event via Realtime
  → All clients navigate to competition UI
```

#### Answer Submission Flow
```
User → Select Answer → POST /api/rooms/submit
  → Insert test_answers record
  → Calculate correctness
  → Update room_members.score
  → Update test_sessions.correct_count
  → Broadcast score update via Realtime
  → Update leaderboard on all clients
```

#### Competition Completion Flow
```
Timer Expires OR All Submit → POST /api/rooms/complete
  → Update status to 'completed'
  → Calculate final ranks
  → Update room_members.rank
  → Update test_sessions.completed_at
  → Broadcast completion via Realtime
  → All clients navigate to results UI
```

### Real-time Subscription Strategy

Each room has a dedicated Supabase Realtime channel: `room:{room_id}`

**Events Broadcast:**
- `member:joined` - New member joins waiting room
- `member:left` - Member leaves waiting room
- `room:started` - Competition begins
- `score:updated` - Member submits answer
- `room:completed` - Competition ends
- `member:reconnected` - Member reconnects after disconnection

**Client Subscription Pattern:**
```typescript
const channel = supabase.channel(`room:${roomId}`)
  .on('broadcast', { event: 'member:joined' }, handleMemberJoined)
  .on('broadcast', { event: 'score:updated' }, handleScoreUpdate)
  .on('broadcast', { event: 'room:started' }, handleRoomStart)
  .on('broadcast', { event: 'room:completed' }, handleRoomComplete)
  .subscribe()
```

## Components and Interfaces

### Frontend Components

#### 1. RoomCreationForm
**Purpose**: Collect room configuration from creator
**Props**: None (uses form state)
**State**:
- subject, examBoard, level, difficulty
- questionCount (5-50), timerMinutes (1-60)
- loading, error

**Key Methods**:
- `handleSubmit()` - Validates and calls API
- `generateRoomCode()` - Called by API

#### 2. WaitingRoom
**Purpose**: Display members and allow creator to start
**Props**: `roomId: string`, `isCreator: boolean`
**State**:
- members: RoomMember[]
- roomConfig: StudyRoom
- realtimeChannel: RealtimeChannel

**Key Methods**:
- `subscribeToRoom()` - Setup Realtime subscription
- `handleMemberJoined()` - Update member list
- `handleStart()` - Creator starts competition
- `handleLeave()` - Member leaves room

#### 3. CompetitionView
**Purpose**: Display questions and handle answer submission
**Props**: `roomId: string`, `sessionId: string`
**State**:
- questions: Question[]
- currentQuestionIndex: number
- answers: Map<number, string>
- timeRemaining: number
- leaderboard: LeaderboardEntry[]

**Key Methods**:
- `handleAnswerSelect()` - Record answer locally
- `handleNext()` - Submit answer and move to next
- `handleSubmit()` - Submit all answers
- `updateLeaderboard()` - Handle Realtime updates
- `syncTimer()` - Synchronize countdown

#### 4. LiveLeaderboard
**Purpose**: Display real-time rankings
**Props**: `roomId: string`, `currentUserId: string`
**State**:
- entries: LeaderboardEntry[]
- highlightedUserId: string

**Key Methods**:
- `sortEntries()` - Sort by score, then time
- `handleScoreUpdate()` - Update from Realtime

#### 5. ResultsView
**Purpose**: Display final results and answer review
**Props**: `roomId: string`, `sessionId: string`
**State**:
- finalRankings: RoomMember[]
- userStats: SessionResults
- questions: Question[]
- answers: TestAnswer[]

**Key Methods**:
- `loadResults()` - Fetch final data
- `navigateToReview()` - Show answer review

### API Endpoints

#### POST /api/rooms/create
**Request Body**:
```typescript
{
  subject: string
  examBoard: string
  level: string
  difficulty: string
  questionCount: number  // 5-50
  timerMinutes: number   // 1-60
}
```

**Response**:
```typescript
{
  success: true
  room: {
    id: string
    room_code: string
    status: 'waiting'
    ...config
  }
}
```

**Logic**:
1. Authenticate user
2. Validate input ranges
3. Generate unique 6-char room_code
4. Insert study_rooms record
5. Insert room_members record (creator)
6. Return room data

#### POST /api/rooms/join
**Request Body**:
```typescript
{
  roomCode: string  // 6 chars, uppercase
}
```

**Response**:
```typescript
{
  success: true
  room: StudyRoom
  members: RoomMember[]
}
```

**Logic**:
1. Authenticate user
2. Validate room_code format
3. Find room by code
4. Check status (must be 'waiting')
5. Check duplicate membership
6. Insert room_members record
7. Broadcast 'member:joined' event
8. Return room data

#### POST /api/rooms/start
**Request Body**:
```typescript
{
  roomId: string
}
```

**Response**:
```typescript
{
  success: true
  questions: Question[]
  sessions: { userId: string, sessionId: string }[]
}
```

**Logic**:
1. Authenticate user
2. Verify user is creator
3. Verify status is 'waiting'
4. Generate questions using AI
5. Store questions in study_rooms.questions
6. Update status to 'active', set started_at
7. Create test_sessions for all members
8. Update room_members.session_id
9. Broadcast 'room:started' event
10. Return questions and session IDs

#### POST /api/rooms/submit
**Request Body**:
```typescript
{
  sessionId: string
  questionIndex: number
  answer: string  // 'A', 'B', 'C', 'D'
  timeSpent: number  // seconds
}
```

**Response**:
```typescript
{
  success: true
  isCorrect: boolean
  correctAnswer: string
  newScore: number
}
```

**Logic**:
1. Authenticate user
2. Verify session belongs to user
3. Get question from room
4. Insert test_answers record
5. Calculate correctness
6. Update room_members.score
7. Update test_sessions.correct_count
8. Broadcast 'score:updated' event
9. Return result

#### POST /api/rooms/complete
**Request Body**:
```typescript
{
  roomId: string
  sessionId: string
}
```

**Response**:
```typescript
{
  success: true
  finalRank: number
  stats: SessionResults
}
```

**Logic**:
1. Authenticate user
2. Verify session belongs to user
3. Calculate final score and time
4. Update test_sessions (completed_at, score_percentage)
5. Check if all members completed
6. If all done OR timer expired:
   - Update room status to 'completed'
   - Calculate ranks for all members
   - Update room_members.rank
   - Broadcast 'room:completed' event
7. Return user's rank and stats

#### GET /api/rooms/[code]
**Response**:
```typescript
{
  success: true
  room: StudyRoom
  members: RoomMember[]
  userMembership?: RoomMember
}
```

**Logic**:
1. Authenticate user (optional)
2. Find room by code
3. Load members with profiles
4. Check if user is member
5. Return room data

## Data Models

### Database Schema Updates

The existing schema already has `study_rooms` and `room_members` tables. We need to add indexes and update RLS policies:

```sql
-- Additional indexes for performance
CREATE INDEX IF NOT EXISTS idx_room_members_session_id ON room_members(session_id);
CREATE INDEX IF NOT EXISTS idx_study_rooms_creator_id ON study_rooms(creator_id);
CREATE INDEX IF NOT EXISTS idx_study_rooms_created_at ON study_rooms(created_at DESC);

-- Update RLS policies for room operations
DROP POLICY IF EXISTS "Room members can view room membership" ON room_members;
CREATE POLICY "Room members can view room membership" ON room_members FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM room_members rm 
      WHERE rm.room_id = room_members.room_id 
      AND rm.user_id = auth.uid()
    )
  );

CREATE POLICY "Room members can update own membership" ON room_members FOR UPDATE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Room creators can update their rooms" ON study_rooms;
CREATE POLICY "Room creators can update their rooms" ON study_rooms FOR UPDATE 
  USING (auth.uid() = creator_id);

CREATE POLICY "Room creators can delete their rooms" ON study_rooms FOR DELETE
  USING (auth.uid() = creator_id AND status = 'waiting');

-- Function to generate unique room code
CREATE OR REPLACE FUNCTION generate_room_code()
RETURNS TEXT AS $$
DECLARE
  chars TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; -- Exclude confusing chars
  result TEXT := '';
  i INTEGER;
  code_exists BOOLEAN;
BEGIN
  LOOP
    result := '';
    FOR i IN 1..6 LOOP
      result := result || substr(chars, floor(random() * length(chars) + 1)::int, 1);
    END LOOP;
    
    SELECT EXISTS(SELECT 1 FROM study_rooms WHERE room_code = result) INTO code_exists;
    EXIT WHEN NOT code_exists;
  END LOOP;
  
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate room rankings
CREATE OR REPLACE FUNCTION calculate_room_rankings(p_room_id UUID)
RETURNS void AS $$
BEGIN
  WITH ranked_members AS (
    SELECT 
      id,
      ROW_NUMBER() OVER (
        ORDER BY score DESC, 
        (SELECT SUM(time_spent_seconds) FROM test_answers WHERE session_id = room_members.session_id) ASC
      ) as rank
    FROM room_members
    WHERE room_id = p_room_id
  )
  UPDATE room_members rm
  SET rank = ranked_members.rank
  FROM ranked_members
  WHERE rm.id = ranked_members.id;
END;
$$ LANGUAGE plpgsql;

-- Function to auto-complete expired rooms
CREATE OR REPLACE FUNCTION auto_complete_expired_rooms()
RETURNS void AS $$
BEGIN
  -- Complete waiting rooms older than 24 hours
  UPDATE study_rooms
  SET status = 'completed', completed_at = NOW()
  WHERE status = 'waiting'
  AND created_at < NOW() - INTERVAL '24 hours';
  
  -- Complete active rooms that exceeded timer by 2 hours
  UPDATE study_rooms
  SET status = 'completed', completed_at = NOW()
  WHERE status = 'active'
  AND started_at < NOW() - (timer_minutes || ' minutes')::INTERVAL - INTERVAL '2 hours';
END;
$$ LANGUAGE plpgsql;
```

### TypeScript Interfaces

```typescript
// Extended types for room features
export interface LeaderboardEntry {
  userId: string
  userName: string
  avatarUrl: string | null
  score: number
  questionsAnswered: number
  totalTime: number
  rank: number
  isCurrentUser: boolean
}

export interface RoomRealtimeEvent {
  type: 'member:joined' | 'member:left' | 'room:started' | 'score:updated' | 'room:completed'
  payload: {
    userId?: string
    userName?: string
    roomId?: string
    score?: number
    rank?: number
    timestamp: string
  }
}

export interface RoomConfig {
  subject: string
  examBoard: string
  level: string
  difficulty: string
  questionCount: number
  timerMinutes: number
}

export interface CompetitionState {
  roomId: string
  sessionId: string
  questions: Question[]
  currentIndex: number
  answers: Map<number, string>
  timeRemaining: number
  leaderboard: LeaderboardEntry[]
  status: 'active' | 'completed'
}
```

## State Management

### Client-Side State Architecture

Using React hooks and context for state management:

```typescript
// useRoom hook - Manages room state and Realtime subscription
export function useRoom(roomId: string) {
  const [room, setRoom] = useState<StudyRoom | null>(null)
  const [members, setMembers] = useState<RoomMember[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  useEffect(() => {
    const channel = supabase
      .channel(`room:${roomId}`)
      .on('broadcast', { event: 'member:joined' }, handleMemberJoined)
      .on('broadcast', { event: 'member:left' }, handleMemberLeft)
      .on('broadcast', { event: 'room:started' }, handleRoomStarted)
      .on('broadcast', { event: 'score:updated' }, handleScoreUpdate)
      .on('broadcast', { event: 'room:completed' }, handleRoomCompleted)
      .subscribe()
    
    return () => {
      channel.unsubscribe()
    }
  }, [roomId])
  
  return { room, members, loading, error }
}

// useCompetition hook - Manages competition state
export function useCompetition(roomId: string, sessionId: string) {
  const [state, setState] = useState<CompetitionState>({
    roomId,
    sessionId,
    questions: [],
    currentIndex: 0,
    answers: new Map(),
    timeRemaining: 0,
    leaderboard: [],
    status: 'active'
  })
  
  const submitAnswer = async (answer: string) => {
    // Optimistic update
    setState(prev => ({
      ...prev,
      answers: new Map(prev.answers).set(prev.currentIndex, answer)
    }))
    
    // Server submission
    const response = await fetch('/api/rooms/submit', {
      method: 'POST',
      body: JSON.stringify({
        sessionId,
        questionIndex: state.currentIndex,
        answer,
        timeSpent: calculateTimeSpent()
      })
    })
    
    // Handle response
    if (!response.ok) {
      // Rollback optimistic update
      setState(prev => ({
        ...prev,
        answers: new Map(prev.answers).delete(prev.currentIndex)
      }))
    }
  }
  
  return { state, submitAnswer, nextQuestion, completeCompetition }
}

// useTimer hook - Manages countdown timer
export function useTimer(initialSeconds: number, onExpire: () => void) {
  const [timeRemaining, setTimeRemaining] = useState(initialSeconds)
  const [isRunning, setIsRunning] = useState(false)
  
  useEffect(() => {
    if (!isRunning || timeRemaining <= 0) return
    
    const interval = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          setIsRunning(false)
          onExpire()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    
    return () => clearInterval(interval)
  }, [isRunning, timeRemaining, onExpire])
  
  return { timeRemaining, isRunning, start: () => setIsRunning(true), pause: () => setIsRunning(false) }
}
```

### Server-Side State Management

Room state transitions are enforced server-side:

```typescript
// State machine validation
function validateStateTransition(
  currentState: 'waiting' | 'active' | 'completed',
  newState: 'waiting' | 'active' | 'completed'
): boolean {
  const validTransitions = {
    waiting: ['active', 'completed'],
    active: ['completed'],
    completed: []
  }
  
  return validTransitions[currentState].includes(newState)
}

// Room state update with validation
async function updateRoomState(
  roomId: string,
  newState: 'waiting' | 'active' | 'completed',
  userId: string
) {
  const { data: room } = await supabase
    .from('study_rooms')
    .select('status, creator_id')
    .eq('id', roomId)
    .single()
  
  if (!room) throw new Error('Room not found')
  if (room.creator_id !== userId) throw new Error('Unauthorized')
  if (!validateStateTransition(room.status, newState)) {
    throw new Error(`Invalid state transition: ${room.status} -> ${newState}`)
  }
  
  await supabase
    .from('study_rooms')
    .update({ status: newState })
    .eq('id', roomId)
}
```

