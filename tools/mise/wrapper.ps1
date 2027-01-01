$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$version = (Get-Content (Join-Path $PSScriptRoot 'version') -Raw).Trim()
$architecture = $env:PROCESSOR_ARCHITEW6432
if (-not $architecture) { $architecture = $env:PROCESSOR_ARCHITECTURE }
switch ($architecture) {
    'AMD64' { $platform = 'windows-x64' }
    'ARM64' { $platform = 'windows-arm64' }
    default { throw "Unsupported architecture: $architecture" }
}
$cache = Join-Path $root ".mise-wrapper/$version/$platform"
$bin = Join-Path $cache 'mise.exe'
if (-not (Test-Path -LiteralPath $bin)) {
    New-Item -ItemType Directory -Force -Path $cache | Out-Null
    $tmp = Join-Path $cache ([Guid]::NewGuid().ToString())
    New-Item -ItemType Directory -Path $tmp | Out-Null
    $modulePath = $env:PSModulePath
    try {
        # A pwsh caller can pass PowerShell 7 modules to the Windows PowerShell wrapper.
        $env:PSModulePath = "$(Join-Path $PSHOME 'Modules');$modulePath"
        $asset = "mise-v$version-$platform.zip"
        $base = "https://github.com/jdx/mise/releases/download/v$version"
        $zip = Join-Path $tmp $asset
        $checksums = Join-Path $tmp 'checksums'
        Invoke-WebRequest -UseBasicParsing "$base/SHASUMS256.txt" -OutFile $checksums
        Invoke-WebRequest -UseBasicParsing "$base/$asset" -OutFile $zip
        $pattern = '^([a-fA-F0-9]{64})\s+\*?(?:\./)?' + [regex]::Escape($asset) + '$'
        $match = @(Get-Content $checksums | Select-String -Pattern $pattern)
        if ($match.Count -ne 1 -or (Get-FileHash $zip -Algorithm SHA256).Hash -ne $match[0].Matches[0].Groups[1].Value) {
            throw 'mise checksum mismatch'
        }
        $expanded = Join-Path $tmp 'expanded'
        Expand-Archive -LiteralPath $zip -DestinationPath $expanded
        $exe = @(Get-ChildItem $expanded -Recurse -File -Filter 'mise.exe')
        if ($exe.Count -ne 1) { throw 'Unexpected mise archive layout' }
        $shim = Join-Path $exe[0].DirectoryName 'mise-shim.exe'
        if (Test-Path $shim) { Copy-Item $shim $cache -Force }
        Move-Item $exe[0].FullName $bin -Force
    } finally {
        $env:PSModulePath = $modulePath
        Remove-Item $tmp -Recurse -Force
    }
}
Set-Location $root
& $bin @args
exit $LASTEXITCODE
