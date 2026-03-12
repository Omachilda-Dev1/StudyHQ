# Requirements Document: Study Arena Room-Based Competition

## Introduction

The Study Arena Room-Based Competition feature enables Nigerian students preparing for JAMB, WAEC, and NECO exams to compete in real-time quiz competitions with their peers. Similar to Kahoot, students can create competition rooms, share join codes via WhatsApp/SMS, and compete simultaneously on the same questions with live leaderboard updates. This feature transforms solo practice into engaging social competition, increasing student motivation and engagement.

## Glossary

- **Room**: A virtual competition space where students take the same test simultaneously
- **Room_Creator**: The student who creates and configures a competition room
- **Room_Member**: A student who has joined a competition room (includes the creator)
- **Room_Code**: A unique 6-character alphanumeric identifier (e.g., "ABC123") used to join a room
- **Arena_System**: The backend system managing room lifecycle, real-time updates, and competition logic
- **Leaderboard**: Real-time ranking display showing participant scores and positions
- **Room_State**: The current phase of a room (waiting, active, or completed)
- **Question_Set**: The collection of questions generated for a specific room competition
- **Supabase_Realtime**: The real-time subscription system for live updates
- **Test_Session**: An individual student's test-taking session within a room
- **Disconnection**: Network interruption causing temporary loss of connection to the room
- **Late_Joiner**: A student attempting to join after the competition has started

## Requirements

### Requirement 1: Room Creation

**User Story:** As a student, I want to create a competition room with custom settings, so that I can challenge my friends with questions matching our study needs.

#### Acceptance Criteria

1. WHEN an authenticated student initiates room creation, THE Arena_System SHALL generate a unique 6-character Room_Code
2. THE Arena_System SHALL ensure the Room_Code contains only uppercase letters and numbers for easy sharing
3. THE Arena_System SHALL verify the Room_Code is unique before assigning it to a room
4. WHEN the Room_Creator configures the room, THE Arena_System SHALL accept subject, exam board, level, difficulty, question count (5-50), and timer duration (1-60 minutes)
5. THE Arena_System SHALL validate that question count is between 5 and 50 questions
6. THE Arena_System SHALL validate that timer duration is between 1 and 60 minutes
7. WHEN room creation succeeds, THE Arena_System SHALL set the Room_State to "waiting"
8. WHEN room creation succeeds, THE Arena_System SHALL automatically add the Room_Creator as the first Room_Member
9. THE Arena_System SHALL store the Room_Creator's user ID for authorization purposes
10. WHEN room creation succeeds, THE Arena_System SHALL return the Room_Code to the Room_Creator for sharing

### Requirement 2: Room Code Sharing

**User Story:** As a room creator, I want to easily share the room code with friends, so that they can quickly join my competition.

#### Acceptance Criteria

1. WHEN the Room_Creator views the room code, THE Arena_System SHALL display it in a large, readable format
2. THE Arena_System SHALL provide a copy-to-clipboard button for the Room_Code
3. THE Arena_System SHALL provide a share button that opens the device's native share sheet
4. WHEN the share button is clicked, THE Arena_System SHALL format the share message to include the Room_Code and a brief invitation text
5. THE Arena_System SHALL ensure the share functionality works on both mobile and desktop devices

### Requirement 3: Room Joining

**User Story:** As a student, I want to join a competition room using a code, so that I can compete with my friends.

#### Acceptance Criteria

1. WHEN a student enters a Room_Code, THE Arena_System SHALL validate the code format (6 alphanumeric characters)
2. WHEN a valid Room_Code is submitted, THE Arena_System SHALL verify the room exists in the database
3. IF the room does not exist, THEN THE Arena_System SHALL return an error message "Room not found"
4. WHEN a room is found, THE Arena_System SHALL check the Room_State
5. IF the Room_State is "active" or "completed", THEN THE Arena_System SHALL prevent joining and return an error message "This room has already started"
6. IF the Room_State is "waiting", THEN THE Arena_System SHALL add the student as a Room_Member
7. THE Arena_System SHALL prevent duplicate joins by the same user to the same room
8. WHEN a student successfully joins, THE Arena_System SHALL broadcast the updated member list to all Room_Members via Supabase_Realtime
9. THE Arena_System SHALL display the room configuration (subject, difficulty, question count, timer) to newly joined members
10. WHEN a student joins, THE Arena_System SHALL display the list of current Room_Members

### Requirement 4: Waiting Room Management

**User Story:** As a room member, I want to see who has joined the room in real-time, so that I know when everyone is ready to start.

#### Acceptance Criteria

1. WHILE the Room_State is "waiting", THE Arena_System SHALL display all Room_Members with their names and avatars
2. WHEN a new Room_Member joins, THE Arena_System SHALL update the member list for all participants within 1 second
3. WHEN a Room_Member leaves the waiting room, THE Arena_System SHALL remove them from the member list within 1 second
4. THE Arena_System SHALL display the Room_Creator with a special indicator (e.g., crown icon)
5. THE Arena_System SHALL display the total count of Room_Members
6. WHILE the Room_State is "waiting", THE Arena_System SHALL allow only the Room_Creator to start the competition
7. THE Arena_System SHALL disable the start button if fewer than 1 Room_Member is present (creator only)
8. THE Arena_System SHALL display the room configuration settings in the waiting room

### Requirement 5: Question Generation and Storage

**User Story:** As a room creator, I want questions to be generated when I start the competition, so that all participants answer the same questions.

#### Acceptance Criteria

1. WHEN the Room_Creator starts the competition, THE Arena_System SHALL generate the Question_Set based on room configuration
2. THE Arena_System SHALL generate exactly the number of questions specified in the room configuration
3. THE Arena_System SHALL ensure all questions match the configured subject, exam board, level, and difficulty
4. THE Arena_System SHALL store the Question_Set in the study_rooms table questions field as JSONB
5. THE Arena_System SHALL ensure each question includes question text, four options, correct answer, explanation, topic, and difficulty
6. THE Arena_System SHALL generate questions within 10 seconds of the start request
7. IF question generation fails, THEN THE Arena_System SHALL return an error message and keep the Room_State as "waiting"
8. WHEN questions are successfully generated and stored, THE Arena_System SHALL proceed to start the competition

### Requirement 6: Competition Start

**User Story:** As a room creator, I want to start the competition when everyone is ready, so that we can all compete simultaneously.

#### Acceptance Criteria

1. WHEN the Room_Creator clicks the start button, THE Arena_System SHALL change the Room_State from "waiting" to "active"
2. THE Arena_System SHALL record the started_at timestamp
3. THE Arena_System SHALL broadcast the state change to all Room_Members via Supabase_Realtime within 1 second
4. WHEN the state changes to "active", THE Arena_System SHALL create a Test_Session for each Room_Member
5. THE Arena_System SHALL link each Test_Session to the corresponding Room_Member record
6. WHEN the competition starts, THE Arena_System SHALL display the first question to all Room_Members simultaneously
7. THE Arena_System SHALL start the countdown timer for all participants
8. THE Arena_System SHALL prevent new students from joining once the Room_State is "active"

### Requirement 7: Synchronized Question Display

**User Story:** As a room member, I want to see the same questions as other participants, so that the competition is fair.

#### Acceptance Criteria

1. WHEN the competition is active, THE Arena_System SHALL serve questions from the stored Question_Set
2. THE Arena_System SHALL present questions in the same order to all Room_Members
3. THE Arena_System SHALL display question number, question text, and four options (A, B, C, D)
4. THE Arena_System SHALL display the remaining time for the entire test
5. THE Arena_System SHALL allow Room_Members to select one answer per question
6. THE Arena_System SHALL allow Room_Members to change their answer before submitting
7. THE Arena_System SHALL provide a "Next" button to move to the next question after answering
8. THE Arena_System SHALL allow Room_Members to skip questions and return to them later
9. THE Arena_System SHALL display progress (e.g., "Question 5 of 20")
10. THE Arena_System SHALL prevent Room_Members from viewing questions beyond the current question set

### Requirement 8: Answer Submission and Scoring

**User Story:** As a room member, I want my answers to be recorded and scored accurately, so that my performance is reflected correctly on the leaderboard.

#### Acceptance Criteria

1. WHEN a Room_Member selects an answer, THE Arena_System SHALL record the answer in the test_answers table
2. THE Arena_System SHALL record the time spent on each question
3. THE Arena_System SHALL evaluate each answer against the correct answer from the Question_Set
4. THE Arena_System SHALL mark each answer as correct or incorrect
5. THE Arena_System SHALL calculate the score as the count of correct answers
6. THE Arena_System SHALL update the Room_Member's score in the room_members table after each answer
7. THE Arena_System SHALL calculate score_percentage as (correct_count / question_count) × 100
8. THE Arena_System SHALL store the score_percentage in the Test_Session record
9. THE Arena_System SHALL ensure answer submissions are processed within 500 milliseconds
10. THE Arena_System SHALL prevent answer modification after moving to the next question

### Requirement 9: Real-Time Leaderboard Updates

**User Story:** As a room member, I want to see live leaderboard updates during the competition, so that I know my current ranking.

#### Acceptance Criteria

1. WHILE the Room_State is "active", THE Arena_System SHALL maintain a real-time Leaderboard
2. THE Arena_System SHALL rank Room_Members by score (correct answer count) in descending order
3. WHEN Room_Members have equal scores, THE Arena_System SHALL rank by total time taken in ascending order (faster completion ranks higher)
4. THE Arena_System SHALL broadcast Leaderboard updates via Supabase_Realtime after each answer submission
5. THE Arena_System SHALL update the Leaderboard display for all Room_Members within 2 seconds of score changes
6. THE Arena_System SHALL display rank, participant name, current score, and progress for each Room_Member
7. THE Arena_System SHALL highlight the current user's position on the Leaderboard
8. THE Arena_System SHALL display the Leaderboard in a non-intrusive sidebar or collapsible panel
9. THE Arena_System SHALL ensure Leaderboard updates do not disrupt the question-answering experience

### Requirement 10: Timer Management

**User Story:** As a room member, I want a visible countdown timer, so that I can pace myself during the competition.

#### Acceptance Criteria

1. WHEN the competition starts, THE Arena_System SHALL initialize a countdown timer with the configured duration
2. THE Arena_System SHALL display the remaining time in MM:SS format
3. THE Arena_System SHALL update the timer display every second
4. WHEN the timer reaches 5 minutes remaining, THE Arena_System SHALL change the timer color to yellow as a warning
5. WHEN the timer reaches 1 minute remaining, THE Arena_System SHALL change the timer color to red
6. WHEN the timer reaches zero, THE Arena_System SHALL automatically submit all answers and end the competition for all Room_Members
7. THE Arena_System SHALL synchronize the timer across all Room_Members within 2 seconds
8. THE Arena_System SHALL handle timer synchronization even if Room_Members join at slightly different times
9. THE Arena_System SHALL allow Room_Members to submit early before the timer expires
10. WHEN a Room_Member submits early, THE Arena_System SHALL record their completion time but keep the room active for others

### Requirement 11: Competition Completion

**User Story:** As a room member, I want to see final results when the competition ends, so that I know how I performed compared to others.

#### Acceptance Criteria

1. WHEN all Room_Members have submitted OR the timer expires, THE Arena_System SHALL change the Room_State to "completed"
2. THE Arena_System SHALL record the completed_at timestamp
3. THE Arena_System SHALL calculate final rankings for all Room_Members
4. THE Arena_System SHALL store the final rank in the room_members table for each participant
5. THE Arena_System SHALL broadcast the completion event to all Room_Members via Supabase_Realtime
6. WHEN the competition completes, THE Arena_System SHALL display the final Leaderboard with all participants
7. THE Arena_System SHALL display winner announcement with special visual effects for the top 3 participants
8. THE Arena_System SHALL display each Room_Member's score, accuracy percentage, and rank
9. THE Arena_System SHALL provide a button to view detailed answer review
10. THE Arena_System SHALL update each participant's Test_Session with completed_at timestamp and final statistics

### Requirement 12: Answer Review

**User Story:** As a room member, I want to review all questions and answers after the competition, so that I can learn from my mistakes.

#### Acceptance Criteria

1. WHEN the Room_State is "completed", THE Arena_System SHALL allow Room_Members to access answer review
2. THE Arena_System SHALL display all questions with the Room_Member's selected answer
3. THE Arena_System SHALL display the correct answer for each question
4. THE Arena_System SHALL visually indicate whether each answer was correct or incorrect
5. THE Arena_System SHALL display the explanation for each question
6. THE Arena_System SHALL display the topic and difficulty for each question
7. THE Arena_System SHALL allow Room_Members to bookmark questions for later review
8. THE Arena_System SHALL display time spent on each question
9. THE Arena_System SHALL allow Room_Members to navigate between questions freely during review
10. THE Arena_System SHALL provide a summary showing correct/incorrect counts by topic

### Requirement 13: Disconnection Handling

**User Story:** As a room member, I want to reconnect to an active competition if I lose connection, so that I can continue competing without losing my progress.

#### Acceptance Criteria

1. WHEN a Room_Member experiences a Disconnection during active competition, THE Arena_System SHALL maintain their Test_Session state
2. WHEN a disconnected Room_Member reconnects, THE Arena_System SHALL verify their Room_Member status
3. IF the Room_State is still "active", THEN THE Arena_System SHALL restore the Room_Member to their current question
4. THE Arena_System SHALL restore the Room_Member's previous answers and progress
5. THE Arena_System SHALL synchronize the remaining timer value upon reconnection
6. THE Arena_System SHALL update the Leaderboard to reflect the reconnected Room_Member's status
7. IF the Room_State changed to "completed" during Disconnection, THEN THE Arena_System SHALL show the final results
8. THE Arena_System SHALL display a reconnection notification to the Room_Member
9. THE Arena_System SHALL handle reconnection within 3 seconds of network restoration
10. WHILE a Room_Member is disconnected, THE Arena_System SHALL continue the timer and allow other participants to compete normally

### Requirement 14: Room Creator Controls

**User Story:** As a room creator, I want to manage the room during the waiting phase, so that I can ensure a smooth competition start.

#### Acceptance Criteria

1. WHILE the Room_State is "waiting", THE Arena_System SHALL allow the Room_Creator to view all Room_Members
2. WHILE the Room_State is "waiting", THE Arena_System SHALL allow the Room_Creator to remove Room_Members
3. WHEN the Room_Creator removes a Room_Member, THE Arena_System SHALL delete the room_members record
4. WHEN a Room_Member is removed, THE Arena_System SHALL notify them via Supabase_Realtime
5. WHEN a Room_Member is removed, THE Arena_System SHALL redirect them to the arena home page
6. WHILE the Room_State is "waiting", THE Arena_System SHALL allow the Room_Creator to cancel the room
7. WHEN the Room_Creator cancels the room, THE Arena_System SHALL delete the study_rooms record
8. WHEN a room is cancelled, THE Arena_System SHALL notify all Room_Members via Supabase_Realtime
9. THE Arena_System SHALL prevent Room_Creator controls once the Room_State changes to "active"
10. THE Arena_System SHALL transfer Room_Creator privileges to another Room_Member if the creator leaves during "waiting" state

### Requirement 15: Mobile Responsiveness

**User Story:** As a student using a mobile phone, I want the competition interface to work smoothly on my device, so that I can compete comfortably.

#### Acceptance Criteria

1. THE Arena_System SHALL render all competition screens responsively on devices with screen widths from 320px to 1920px
2. THE Arena_System SHALL display questions and options in a readable font size on mobile devices (minimum 16px)
3. THE Arena_System SHALL ensure answer option buttons are large enough for touch interaction (minimum 44px height)
4. THE Arena_System SHALL display the Leaderboard in a mobile-friendly format (collapsible or bottom sheet)
5. THE Arena_System SHALL ensure the timer is visible without scrolling on mobile devices
6. THE Arena_System SHALL optimize real-time updates for mobile network conditions
7. THE Arena_System SHALL handle mobile browser background/foreground transitions gracefully
8. THE Arena_System SHALL prevent accidental answer submissions due to touch gestures
9. THE Arena_System SHALL ensure all interactive elements are accessible via touch on mobile devices
10. THE Arena_System SHALL maintain performance on mobile devices with limited processing power

### Requirement 16: Room Expiration and Cleanup

**User Story:** As a system administrator, I want old rooms to be cleaned up automatically, so that the database doesn't accumulate stale data.

#### Acceptance Criteria

1. WHEN a room remains in "waiting" state for more than 24 hours, THE Arena_System SHALL automatically change the Room_State to "completed"
2. WHEN a room remains in "active" state for more than 2 hours beyond the configured timer, THE Arena_System SHALL automatically change the Room_State to "completed"
3. THE Arena_System SHALL run a cleanup job every hour to identify expired rooms
4. THE Arena_System SHALL archive completed rooms older than 30 days
5. THE Arena_System SHALL maintain Room_Code uniqueness even after room deletion
6. THE Arena_System SHALL prevent Room_Code reuse for at least 7 days after room completion
7. THE Arena_System SHALL log all room state transitions for debugging purposes
8. THE Arena_System SHALL notify Room_Members if their room is auto-completed due to expiration
9. THE Arena_System SHALL preserve Test_Session and test_answers data even after room cleanup
10. THE Arena_System SHALL ensure cleanup operations do not impact active competitions

### Requirement 17: Error Handling and User Feedback

**User Story:** As a room member, I want clear error messages when something goes wrong, so that I understand what happened and what to do next.

#### Acceptance Criteria

1. WHEN an error occurs during room creation, THE Arena_System SHALL display a specific error message describing the issue
2. WHEN question generation fails, THE Arena_System SHALL display an error message and allow the Room_Creator to retry
3. WHEN a Room_Member loses connection, THE Arena_System SHALL display a "Reconnecting..." indicator
4. WHEN reconnection fails after 30 seconds, THE Arena_System SHALL display instructions to refresh the page
5. WHEN a Room_Member attempts an invalid action, THE Arena_System SHALL display a helpful error message
6. THE Arena_System SHALL log all errors to the server for debugging purposes
7. THE Arena_System SHALL display loading states during asynchronous operations (joining room, starting competition, submitting answers)
8. THE Arena_System SHALL provide success feedback for important actions (room created, answer submitted, competition completed)
9. THE Arena_System SHALL handle API rate limits gracefully and inform users to wait before retrying
10. THE Arena_System SHALL display user-friendly messages for all database and network errors

### Requirement 18: Performance and Scalability

**User Story:** As a room member, I want the competition to run smoothly even with many participants, so that my experience is not degraded.

#### Acceptance Criteria

1. THE Arena_System SHALL support up to 50 Room_Members per room without performance degradation
2. THE Arena_System SHALL process answer submissions within 500 milliseconds under normal load
3. THE Arena_System SHALL deliver Supabase_Realtime updates within 2 seconds to all Room_Members
4. THE Arena_System SHALL handle 100 concurrent active rooms without performance degradation
5. THE Arena_System SHALL optimize database queries using appropriate indexes on room_code, room_id, and user_id
6. THE Arena_System SHALL cache Question_Sets to reduce database load
7. THE Arena_System SHALL implement connection pooling for database connections
8. THE Arena_System SHALL monitor real-time subscription connection counts and handle reconnections
9. THE Arena_System SHALL implement rate limiting on room creation (maximum 5 rooms per user per hour)
10. THE Arena_System SHALL load test the system with 1000 concurrent users before production deployment

### Requirement 19: Security and Anti-Cheating

**User Story:** As a room member, I want the competition to be fair, so that rankings reflect actual performance.

#### Acceptance Criteria

1. THE Arena_System SHALL authenticate all Room_Members before allowing room access
2. THE Arena_System SHALL verify Room_Member authorization before accepting answer submissions
3. THE Arena_System SHALL validate that answer submissions belong to the authenticated user's Test_Session
4. THE Arena_System SHALL prevent Room_Members from accessing questions before the competition starts
5. THE Arena_System SHALL prevent Room_Members from viewing correct answers during active competition
6. THE Arena_System SHALL validate all client-side timestamps against server time to prevent time manipulation
7. THE Arena_System SHALL rate-limit answer submissions to prevent automated bots (maximum 1 answer per second)
8. THE Arena_System SHALL log suspicious activity (rapid answer submissions, impossible timing)
9. THE Arena_System SHALL implement Row Level Security (RLS) policies to restrict data access
10. THE Arena_System SHALL sanitize all user inputs to prevent XSS and SQL injection attacks

### Requirement 20: Analytics and Insights

**User Story:** As a room member, I want to see performance insights after the competition, so that I can identify areas for improvement.

#### Acceptance Criteria

1. WHEN the competition completes, THE Arena_System SHALL calculate accuracy percentage for each Room_Member
2. THE Arena_System SHALL calculate average time per question for each Room_Member
3. THE Arena_System SHALL identify the Room_Member's strongest topics (highest accuracy)
4. THE Arena_System SHALL identify the Room_Member's weakest topics (lowest accuracy)
5. THE Arena_System SHALL compare the Room_Member's performance to the room average
6. THE Arena_System SHALL display performance insights on the results screen
7. THE Arena_System SHALL store performance data in the Test_Session for historical tracking
8. THE Arena_System SHALL update the user's profile statistics (total competitions, win rate, average score)
9. THE Arena_System SHALL award XP points based on performance (10 XP per correct answer, bonus for top 3 ranks)
10. THE Arena_System SHALL update the user's daily streak if they participate in a competition

