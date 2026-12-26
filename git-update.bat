@echo off
cd /d "%~dp0"

echo ========================================
echo   Git Update - SMW 0.4 Samay ^& Sharvari
echo ========================================
echo.

git add -A -- ":!desktop.ini"

git diff --cached --quiet
if %errorlevel%==0 (
    echo No changes to update.
    echo.
    pause
    exit /b 0
)

for /f "delims=" %%a in ('powershell -NoProfile -Command "Get-Date -Format \"yyyy-MM-dd HH:mm:ss\""') do set "NOW=%%a"
git commit -m "Update %NOW%"
if errorlevel 1 (
    echo.
    echo Commit failed!
    pause
    exit /b 1
)

echo.
echo Pushing to GitHub...
git push origin main
if errorlevel 1 (
    echo.
    echo Push failed! Check your internet connection or GitHub login.
    pause
    exit /b 1
)

echo.
echo ========================================
echo   GitHub updated successfully!
echo ========================================
echo.
pause
