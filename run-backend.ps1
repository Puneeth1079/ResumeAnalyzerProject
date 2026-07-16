# CareerPilot AI Backend Launcher Script
# Automatically reads .env and sets up Spring Boot properties

$envPath = ".env"
if (-not (Test-Path $envPath)) {
    $envPath = "../.env"
}

if (-not (Test-Path $envPath)) {
    Write-Host "Error: .env file not found in root directory!" -ForegroundColor Red
    Exit 1
}

# Parse .env and set process-level environment variables
Get-Content $envPath | Where-Object { $_ -match '=' -and $_ -notmatch '^\s*#' } | ForEach-Object {
    $line = $_.Trim()
    $key, $value = $line -split '=', 2
    $key = $key.Trim()
    
    # Strip comments if any
    if ($value -match '#') {
        $value = ($value -split '#')[0].Trim()
    } else {
        $value = $value.Trim()
    }

    # Map .env names to Spring Boot expectation keys
    if ($key -eq "GEMINI_API_KEY") {
        $env:AI_GEMINI_API_KEY = $value
    } elseif ($key -eq "DB_USER") {
        $env:SPRING_DATASOURCE_USERNAME = $value
    } elseif ($key -eq "DB_PASSWORD") {
        $env:SPRING_DATASOURCE_PASSWORD = $value
    } elseif ($key -eq "JWT_SECRET") {
        $env:APP_JWT_SECRET = $value
    } elseif ($key -eq "APP_CORS_ALLOWED_ORIGINS") {
        $env:APP_CORS_ALLOWED_ORIGINS = $value
    } else {
        # Set generic env variable
        Set-Item -Path "env:$key" -Value $value
    }
}

Write-Host "✔ Environment variables loaded from .env" -ForegroundColor Green
Write-Host "🚀 Launching CareerPilot Spring Boot Backend..." -ForegroundColor Cyan

# Navigate to backend and run
if (Test-Path "backend") {
    cd backend
}

mvn spring-boot:run
