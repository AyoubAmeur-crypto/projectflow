$ErrorActionPreference = 'Stop'

function Invoke-Compose {
    docker compose @args
    if ($LASTEXITCODE -ne 0) {
        throw "Docker Compose failed with exit code $LASTEXITCODE."
    }
}

$root = Split-Path -Parent $PSScriptRoot
Push-Location -LiteralPath $root
try {
    if (-not (Test-Path -LiteralPath '.env')) {
        Copy-Item -LiteralPath '.env.example' -Destination '.env'
        Write-Host 'Created .env with local demo values.'
    }

    Write-Host 'Starting ProjectFlow (Nginx, Express, and MySQL)...'
    Invoke-Compose -f compose.yaml up -d --build --wait --wait-timeout 180
    Invoke-Compose -f compose.yaml ps
    $health = Invoke-RestMethod -Uri 'http://localhost:8080/api/health' -TimeoutSec 5
    if ($health.data.status -ne 'ok' -or $health.data.database -ne 'connected') {
        throw 'ProjectFlow did not confirm its database connection.'
    }
    Write-Host 'ProjectFlow API and MySQL connection verified.'

    Write-Host 'Starting Jenkins...'
    Invoke-Compose -f jenkins/compose.yaml up -d --no-recreate controller

    if (Test-Path -LiteralPath 'jenkins/agent.env') {
        Invoke-Compose --env-file jenkins/agent.env -f jenkins/compose.yaml --profile agent up -d --no-recreate agent
    } else {
        $agent = Invoke-Compose -f jenkins/compose.yaml --profile agent ps -a -q agent
        if ($agent) {
            Invoke-Compose -f jenkins/compose.yaml --profile agent start agent
        } else {
            Write-Host 'For first-time agent setup, follow docs/CI_CD_GUIDE.md.'
        }
    }

    $jenkinsReady = $false
    for ($attempt = 1; $attempt -le 24; $attempt++) {
        try {
            $response = Invoke-WebRequest -Uri 'http://localhost:8081/login' -UseBasicParsing -TimeoutSec 3
            $jenkinsReady = $response.StatusCode -eq 200
        } catch {
            if ($attempt -lt 24) { Start-Sleep -Seconds 3 }
        }
        if ($jenkinsReady) { break }
    }
    if (-not $jenkinsReady) {
        throw 'Jenkins did not become ready at http://localhost:8081/login.'
    }

    Invoke-Compose -f jenkins/compose.yaml --profile agent ps
    Write-Host ''
    Write-Host 'Application  http://localhost:8080'
    Write-Host 'API health   http://localhost:8080/api/health'
    Write-Host 'Jenkins      http://localhost:8081'
} finally {
    Pop-Location
}
