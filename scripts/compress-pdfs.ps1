# ==========================================
# TIRO MAESTRO - COMPRESIÓN SEGURA DE PDFs
# Requiere Ghostscript (gswin64c) instalado:
#   winget install ArtifexSoftware.Ghostscript
# ==========================================

$ErrorActionPreference = 'Stop'

$gs = Get-Command gswin64c -ErrorAction SilentlyContinue
if (-not $gs) {
    $gs = Get-Command gs -ErrorAction SilentlyContinue
}

if (-not $gs) {
    Write-Host "Ghostscript no esta instalado en este equipo." -ForegroundColor Yellow
    Write-Host "Instalalo con: winget install ArtifexSoftware.Ghostscript" -ForegroundColor Cyan
    Write-Host "Luego ejecuta de nuevo: npm run pdf:compress" -ForegroundColor Cyan
    exit 1
}

$pdfDir = Join-Path $PSScriptRoot '..\assets\pdf'
$backupDir = Join-Path $PSScriptRoot '..\_backup_original\pdf'
New-Item -ItemType Directory -Force -Path $backupDir | Out-Null

$files = Get-ChildItem -Path $pdfDir -Filter '*.pdf'
foreach ($file in $files) {
    $beforeMB = [math]::Round($file.Length / 1MB, 2)
    $backupPath = Join-Path $backupDir $file.Name
    if (-not (Test-Path $backupPath)) {
        Copy-Item $file.FullName $backupPath
    }

    $tempOut = "$($file.FullName).compressed.pdf"
    Write-Host "Comprimiendo $($file.Name) ($beforeMB MB)..." -ForegroundColor Cyan

    & $gs.Source `
        -sDEVICE=pdfwrite `
        -dCompatibilityLevel=1.4 `
        -dPDFSETTINGS=/ebook `
        -dNOPAUSE -dQUIET -dBATCH `
        "-sOutputFile=$tempOut" `
        $file.FullName

    if ((Test-Path $tempOut) -and ((Get-Item $tempOut).Length -gt 0)) {
        Move-Item -Force $tempOut $file.FullName
        $afterMB = [math]::Round((Get-Item $file.FullName).Length / 1MB, 2)
        Write-Host "  OK: $($file.Name) reducido de $beforeMB MB a $afterMB MB" -ForegroundColor Green
    } else {
        Write-Host "  Aviso: no se pudo comprimir $($file.Name), se mantiene el original." -ForegroundColor Yellow
    }
}
