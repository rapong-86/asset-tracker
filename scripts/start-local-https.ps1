$ErrorActionPreference = 'Stop'

$projectRoot = Split-Path -Parent $PSScriptRoot
$privateDirectory = Join-Path $projectRoot 'storage\app\local-https'
$passwordPath = Join-Path $privateDirectory 'password.dpapi'

if (-not (Test-Path (Join-Path $privateDirectory 'server.pfx')) -or
    -not (Test-Path $passwordPath) -or
    -not (Test-Path (Join-Path $privateDirectory 'hosts.json'))) {
    throw 'Run scripts\setup-local-https.ps1 before starting the HTTPS proxy.'
}

$encryptedPassword = Get-Content -Path $passwordPath -Raw
$securePassword = ConvertTo-SecureString -String $encryptedPassword
$pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)

try {
    $env:ASSET_TRACKER_HTTPS_PFX_PASSWORD =
        [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)

    & node (Join-Path $PSScriptRoot 'dev-https.mjs')
    $nodeExitCode = $LASTEXITCODE
}
finally {
    $env:ASSET_TRACKER_HTTPS_PFX_PASSWORD = $null
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)
}

exit $nodeExitCode
