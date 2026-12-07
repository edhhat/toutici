# push.ps1 - Envoie les modifications du projet toutici vers GitHub
# Usage : .\push.ps1                      (message automatique)
#         .\push.ps1 -Message "Mon message"
param(
    [string]$Message = "",
    [string]$Path = "C:\Users\admin.PC-trav\Downloads\__Projects\toutici"
)

$ErrorActionPreference = "Continue"

function Find-Git {
    $cmd = Get-Command git -ErrorAction SilentlyContinue
    if ($cmd) { return $cmd.Source }

    $candidates = @(
        "C:\Program Files\Git\cmd\git.exe",
        "C:\Program Files (x86)\Git\cmd\git.exe",
        "$env:LOCALAPPDATA\Programs\Git\cmd\git.exe",
        "$env:LOCALAPPDATA\GitHubDesktop\app-*\resources\app\git\cmd\git.exe"
    )
    foreach ($c in $candidates) {
        $found = Get-ChildItem -Path $c -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($found) { return $found.FullName }
    }
    return $null
}

$git = Find-Git
if (-not $git) {
    Write-Host "Git est introuvable. Installe-le depuis https://git-scm.com puis relance ce script." -ForegroundColor Red
    exit 1
}
Write-Host "Git utilise : $git" -ForegroundColor DarkGray

if (-not (Test-Path $Path)) {
    Write-Host "Dossier introuvable : $Path" -ForegroundColor Red
    exit 1
}
Set-Location $Path

if (-not (Test-Path ".git")) {
    Write-Host "Ce dossier n'est pas un depot Git : $Path" -ForegroundColor Red
    exit 1
}

$branch = (& $git rev-parse --abbrev-ref HEAD).Trim()
Write-Host "Depot : $Path  (branche : $branch)" -ForegroundColor Cyan

$changes = & $git status --porcelain
if ($changes) {
    Write-Host "`nFichiers modifies :" -ForegroundColor Cyan
    & $git status --short

    if ([string]::IsNullOrWhiteSpace($Message)) {
        $Message = "Mise a jour " + (Get-Date -Format "yyyy-MM-dd HH:mm")
    }

    & $git add -A
    & $git commit -m $Message
    if ($LASTEXITCODE -ne 0) {
        Write-Host "`nLe commit a echoue. Si Git demande ton identite, configure-la une fois :" -ForegroundColor Red
        Write-Host '  git config --global user.name "Ton Nom"'
        Write-Host '  git config --global user.email "ton@courriel.com"'
        exit 1
    }
} else {
    Write-Host "`nAucune modification a commiter. Verification des commits non envoyes..." -ForegroundColor Yellow
}

Write-Host "`nEnvoi vers GitHub..." -ForegroundColor Cyan
& $git push origin $branch
if ($LASTEXITCODE -ne 0) {
    Write-Host "`nLe push a echoue. Si GitHub indique que la branche distante a de l'avance, fais :" -ForegroundColor Red
    Write-Host "  git pull --rebase origin $branch"
    Write-Host "puis relance ce script."
    exit 1
}

Write-Host "`nTermine. Cloudflare devrait lancer un nouveau build." -ForegroundColor Green
