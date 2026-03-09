@echo off
echo ========================================
echo StudyHQ Setup Script
echo ========================================
echo.

echo Step 1: Installing dependencies...
call npm install
echo.

echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Next Steps:
echo 1. Run the SQL in setup-database.sql in Supabase
echo 2. Run: npm run dev
echo 3. Visit: http://localhost:3000
echo.
echo See READY_TO_LAUNCH.md for details!
echo.
pause
