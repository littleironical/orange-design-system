$ErrorActionPreference = 'Stop'
$endpoint = Read-Host 'Paste the HTTPS Worker URL ending in /figma'
if ($endpoint -notmatch '^https://[^/]+/figma$') { throw 'Expected https://your-worker.example/figma' }
$token = Read-Host 'Figma personal access token with webhooks:write' -AsSecureString
$passcode = Read-Host 'Same FIGMA_PASSCODE you saved in the Worker' -AsSecureString
$headers = @{ 'X-Figma-Token' = [Net.NetworkCredential]::new('', $token).Password }
$body = @{
  event_type = 'LIBRARY_PUBLISH'
  context = 'file'
  context_id = 'I5hXcTHZqKr1ON8GFVzxHV'
  endpoint = $endpoint
  passcode = [Net.NetworkCredential]::new('', $passcode).Password
  description = 'Orange Library documentation'
}
$result = Invoke-RestMethod -Method Post -Uri 'https://api.figma.com/v2/webhooks' -Headers $headers -ContentType 'application/json' -Body ($body | ConvertTo-Json)
$result | Select-Object id,status,endpoint,event_type
