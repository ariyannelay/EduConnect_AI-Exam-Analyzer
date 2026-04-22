Write-Host "Starting Exam Analyzer Project..." -ForegroundColor Green

# Start the Django Backend in a new terminal window
Write-Host "Starting Backend..." -ForegroundColor Yellow
Start-Process powershell -NoNewWindow -ArgumentList "-NoExit -Command `"cd backend; .\venv\Scripts\Activate.ps1; python manage.py runserver`""

# Start Vite Frontend in a new terminal window
Write-Host "Starting Frontend..." -ForegroundColor Cyan
Start-Process powershell -NoNewWindow -ArgumentList "-NoExit -Command `"cd frontend; npm run dev`""

Write-Host "Servers should be booting up. Press Ctrl+C to stop this master script (Note: you will still need to close the server processes manually)."
