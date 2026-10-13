# Converte a resposta mais recente de CDP Page.captureScreenshot em um PNG legível.
# Uso: pwsh scripts/shot.ps1 <nome-do-arquivo-sem-extensao>
param([string]$Name = "shot")

$dir = "C:\Users\jgrei\.cursor\browser-logs"
$out = Join-Path $env:TEMP "bos-shots"
New-Item -ItemType Directory -Force -Path $out | Out-Null

$latest = Get-ChildItem $dir -Filter "cdp-response-Page.captureScreenshot-*.json" |
  Sort-Object LastWriteTime -Descending | Select-Object -First 1

if (-not $latest) { Write-Error "Nenhuma captura encontrada"; exit 1 }

$json = Get-Content $latest.FullName -Raw | ConvertFrom-Json
$data = $json.data
if (-not $data) { $data = $json.result.data }
if (-not $data) { Write-Error "Campo 'data' ausente em $($latest.Name)"; exit 1 }

$path = Join-Path $out "$Name.png"
[IO.File]::WriteAllBytes($path, [Convert]::FromBase64String($data))
Write-Output $path
