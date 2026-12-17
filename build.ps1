$ErrorActionPreference = 'Stop'
$stage = Join-Path $env:LOCALAPPDATA 'HackathonDesk/codegeist'
New-Item -Type Directory -Force -Path $stage | Out-Null
foreach ($file in 'package.json','graph.js','ui.js','main.js','demo.js','example.js','test.mjs','static') {
    Copy-Item -LiteralPath (Join-Path $PSScriptRoot $file) -Destination $stage -Force -Recurse
}
if (!(Test-Path "$stage/manifest.yml")) { Copy-Item "$PSScriptRoot/manifest.yml" $stage }
Push-Location $stage
try {
    if (Test-Path "$PSScriptRoot/package-lock.json") {
        Copy-Item "$PSScriptRoot/package-lock.json" $stage -Force
        npm.cmd ci --ignore-scripts --no-audit --no-fund
        if ($LASTEXITCODE) { throw "Install failed" }
    } elseif (!(Test-Path node_modules)) { throw "Missing build dependencies" }
    npm.cmd test
    if ($LASTEXITCODE) { throw "Tests failed" }
    npm.cmd run build
    if ($LASTEXITCODE) { throw "Forge build failed" }
    & './node_modules/.bin/esbuild.cmd' demo.js --bundle --outfile=example.bundle.js
    if ($LASTEXITCODE) { throw "Demo build failed" }
    $html = Get-Content -LiteralPath 'static/index.html' -Raw
    $css = Get-Content -LiteralPath 'static/panel.css' -Raw
    $js = Get-Content -LiteralPath 'example.bundle.js' -Raw
    $icon = [Convert]::ToBase64String([IO.File]::ReadAllBytes("$stage/static/mark.svg"))
    $html.Replace('<link rel="stylesheet" href="panel.css">',"<style>$css</style>").Replace('mark.svg',"data:image/svg+xml;base64,$icon").Replace('<script defer src="app.js"></script>',"<script>$js</script>") | Set-Content "$PSScriptRoot/demo.html" -Encoding utf8
} finally { Pop-Location }
