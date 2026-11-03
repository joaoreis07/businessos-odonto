$max = 36
for ($i = 1; $i -le $max; $i++) {
  & docker info *> $null
  if ($LASTEXITCODE -eq 0) {
    Write-Output "DOCKER_READY attempt=$i"
    exit 0
  }
  Write-Output "waiting attempt=$i"
  Start-Sleep -Seconds 5
}
Write-Output "DOCKER_TIMEOUT"
exit 1
