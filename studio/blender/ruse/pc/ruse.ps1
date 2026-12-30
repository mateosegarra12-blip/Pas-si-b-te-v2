# Fabrique une vidéo « Ruse de guerre ».   .\ruse.ps1      ou      .\ruse.ps1 -Video v02_xxx -Voix C:\chemin\voix.mp3 -Langue de
param([string]$Video = "", [string]$Voix = "", [string]$Langue = "", [ValidateSet("auto","oui","non")][string]$Carte = "auto", [switch]$Essai)
$ErrorActionPreference = "Stop"; $ProgressPreference = "SilentlyContinue"
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
if ($env:OS -eq "Windows_NT") { try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch { } }
if (-not $env:RUSE_DIR) { $env:RUSE_DIR = Join-Path $env:LOCALAPPDATA "Ruse" }
New-Item -ItemType Directory -Force -Path $env:RUSE_DIR | Out-Null
$env:PYTHONUTF8 = "1"
$env:UV_PYTHON_INSTALL_DIR = Join-Path $env:RUSE_DIR "python"
$env:UV_CACHE_DIR = Join-Path $env:RUSE_DIR "uv-cache"
if (-not $env:RUSE_UV) {
    $env:RUSE_UV = Join-Path $env:RUSE_DIR "uv.exe"
    if (-not (Test-Path $env:RUSE_UV)) {
        Write-Host "Téléchargement de l'installateur (uv)..."
        $zip = Join-Path $env:RUSE_DIR "uv.zip"
        Invoke-WebRequest -UseBasicParsing -Uri "https://github.com/astral-sh/uv/releases/latest/download/uv-x86_64-pc-windows-msvc.zip" -OutFile $zip
        Expand-Archive -Path $zip -DestinationPath $env:RUSE_DIR -Force
        Remove-Item $zip
    }
}
$suite = @("run", "--no-project", "--python", "3.13", (Join-Path $PSScriptRoot "ruse.py"), "--carte", $Carte)
if ($Langue) { $suite += @("--langue", $Langue) }
if ($Video) { $suite += $Video }
if ($Voix) { $suite += @("--voix", (Resolve-Path $Voix).Path) }
if ($Essai) { $suite += "--essai" }
& $env:RUSE_UV @suite
exit $LASTEXITCODE
