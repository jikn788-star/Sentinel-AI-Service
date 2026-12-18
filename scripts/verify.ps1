param(
    [switch]$SkipWeb,
    [switch]$SkipBackend,
    [switch]$SkipAi,
    [switch]$SkipContracts
)

# Native commands (Maven, Node, Python) write warnings to stderr; do not let
# PowerShell treat those as terminating errors. Exit codes are checked below.
$ErrorActionPreference = "Continue"
$root = Split-Path -Parent $PSScriptRoot
$env:NODE_NO_WARNINGS = "1"

function Run-Step([string]$Name, [scriptblock]$Block) {
    Write-Host ""
    Write-Host "=== $Name ===" -ForegroundColor Cyan
    & $Block
    if ($LASTEXITCODE -ne 0) {
        throw "Step failed: $Name (exit $LASTEXITCODE)"
    }
}

if (-not $SkipContracts -or -not $SkipAi) {
    $aiDir = Join-Path $root "services\ai-runtime"
    $venvPython = Join-Path $aiDir ".venv\Scripts\python.exe"
    $python = if (Test-Path -LiteralPath $venvPython) { $venvPython } else { "python" }
}

if (-not $SkipContracts) {
    Run-Step "OpenAPI contracts" {
        Push-Location $root
        try { & $python "scripts\validate_contracts.py" } finally { Pop-Location }
    }
}

if (-not $SkipBackend) {
    Run-Step "Business API (Maven verify)" {
        Push-Location (Join-Path $root "services\business-api")
        try {
            $mvnw = Join-Path (Get-Location) "mvnw.cmd"
            & $mvnw -B verify
        } finally { Pop-Location }
    }
}

if (-not $SkipAi) {
    Run-Step "AI Runtime (pytest)" {
        Push-Location (Join-Path $root "services\ai-runtime")
        try { & $python -m pytest } finally { Pop-Location }
    }
}

if (-not $SkipWeb) {
    Run-Step "Web (lint + test + build)" {
        Push-Location $root
        try {
            & corepack pnpm --filter "@sentinel/web" lint
            if ($LASTEXITCODE -ne 0) { throw "web lint failed" }
            & corepack pnpm --filter "@sentinel/web" test
            if ($LASTEXITCODE -ne 0) { throw "web test failed" }
            & corepack pnpm --filter "@sentinel/web" build
            if ($LASTEXITCODE -ne 0) { throw "web build failed" }
        } finally { Pop-Location }
    }
}

Write-Host ""
Write-Host "All requested verification steps passed." -ForegroundColor Green
