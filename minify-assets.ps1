$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$jsInput = Join-Path $root 'assets\site.js'
$jsOutput = Join-Path $root 'assets\site.min.js'
$cssInput = Join-Path $root 'assets\site.css'
$cssOutput = Join-Path $root 'assets\site.min.css'

npx terser $jsInput -o $jsOutput -c -m
npx clean-css-cli -o $cssOutput $cssInput

Write-Host "Minified assets generated:"
Write-Host " - $jsOutput"
Write-Host " - $cssOutput"
