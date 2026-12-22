$ErrorActionPreference = 'Stop'

$projectRoot = Split-Path -Parent $PSScriptRoot
$privateDirectory = Join-Path $projectRoot 'storage\app\local-https'
$publicDirectory = Join-Path $projectRoot 'public'
$pfxPath = Join-Path $privateDirectory 'server.pfx'
$passwordPath = Join-Path $privateDirectory 'password.dpapi'
$hostsPath = Join-Path $privateDirectory 'hosts.json'
$rootCertificatePath = Join-Path $publicDirectory 'local-dev-ca.cer'
$rootSubject = 'CN=Asset Tracker Local Development CA'
$serverSubject = 'CN=Asset Tracker Local HTTPS'

New-Item -ItemType Directory -Path $privateDirectory -Force | Out-Null

$addresses = @(
    Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
        Where-Object {
            $_.AddressState -eq 'Preferred' -and
            $_.IPAddress -notmatch '^(127|169\.254)\.'
        } |
        Select-Object -ExpandProperty IPAddress -Unique
)

if ($addresses.Count -eq 0) {
    throw 'No active IPv4 address was found for local HTTPS.'
}

$bindAddress = $addresses |
    Where-Object { $_ -like '192.168.137.*' } |
    Select-Object -First 1

if (-not $bindAddress) {
    $bindAddress = $addresses | Select-Object -First 1
}

$rootCertificate = Get-ChildItem Cert:\CurrentUser\My |
    Where-Object {
        $_.Subject -eq $rootSubject -and
        $_.HasPrivateKey -and
        $_.NotAfter -gt (Get-Date)
    } |
    Sort-Object NotAfter -Descending |
    Select-Object -First 1

if (-not $rootCertificate) {
    $rootCertificate = New-SelfSignedCertificate `
        -Type Custom `
        -Subject $rootSubject `
        -CertStoreLocation Cert:\CurrentUser\My `
        -KeyAlgorithm RSA `
        -KeyLength 2048 `
        -HashAlgorithm SHA256 `
        -KeyUsage CertSign, CRLSign, DigitalSignature `
        -KeyExportPolicy NonExportable `
        -NotAfter (Get-Date).AddYears(5) `
        -TextExtension @('2.5.29.19={critical}{text}ca=TRUE&pathlength=1')
}

Export-Certificate -Cert $rootCertificate -FilePath $rootCertificatePath -Type CERT -Force |
    Out-Null
& certutil.exe -user -addstore -f Root $rootCertificatePath | Out-Null

if ($LASTEXITCODE -ne 0) {
    throw 'Could not add the local HTTPS CA to the current user trust store.'
}

Get-ChildItem Cert:\CurrentUser\My |
    Where-Object { $_.Subject -eq $serverSubject } |
    Remove-Item

$subjectAlternativeNames = @('DNS=localhost', 'IPAddress=127.0.0.1')
$subjectAlternativeNames += $addresses | ForEach-Object { "IPAddress=$_" }
$extensions = @(
    "2.5.29.17={text}$($subjectAlternativeNames -join '&')",
    '2.5.29.37={text}1.3.6.1.5.5.7.3.1'
)

$serverCertificate = New-SelfSignedCertificate `
    -Type Custom `
    -Subject $serverSubject `
    -Signer $rootCertificate `
    -CertStoreLocation Cert:\CurrentUser\My `
    -KeyAlgorithm RSA `
    -KeyLength 2048 `
    -HashAlgorithm SHA256 `
    -KeyUsage DigitalSignature, KeyEncipherment `
    -KeyExportPolicy Exportable `
    -NotAfter (Get-Date).AddYears(1) `
    -TextExtension $extensions

$pfxPassword = ConvertTo-SecureString `
    -String ([Guid]::NewGuid().ToString('N')) `
    -AsPlainText `
    -Force

Export-PfxCertificate -Cert $serverCertificate -FilePath $pfxPath -Password $pfxPassword -Force |
    Out-Null
ConvertFrom-SecureString -SecureString $pfxPassword |
    Set-Content -Path $passwordPath -Encoding ASCII -NoNewline

$allowedHosts = @('localhost', '127.0.0.1') + $addresses
[ordered]@{
    bindAddress = $bindAddress
    port = 8443
    upstreamPort = 8000
    hosts = $allowedHosts
} |
    ConvertTo-Json -Depth 3 |
    Set-Content -Path $hostsPath -Encoding ASCII

Write-Output "Local HTTPS certificate created. CA fingerprint: $($rootCertificate.Thumbprint)"
Write-Output "Download the public CA certificate at http://$bindAddress`:8000/local-dev-ca.cer"
foreach ($address in $addresses) {
    Write-Output "HTTPS app address: https://${address}:8443"
}
