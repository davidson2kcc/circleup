param(
    [Parameter(Mandatory = $true)]
    [string]$ServiceName,

    [Parameter(Mandatory = $true)]
    [int]$Port,

    [Parameter(Mandatory = $true)]
    [string]$Schema
)

$ErrorActionPreference = "Stop"
$repoRoot = Resolve-Path (Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Path) "..\..")
$templateDir = Join-Path $repoRoot "infrastructure\templates\microservice-template"
$targetDir = Join-Path $repoRoot "backend\services\$ServiceName"

if (Test-Path (Join-Path $targetDir "package.json")) {
    throw "Service '$ServiceName' already has a package.json at $targetDir"
}

New-Item -ItemType Directory -Force -Path $targetDir | Out-Null
Copy-Item -Path (Join-Path $templateDir "*") -Destination $targetDir -Recurse -Force

$pkgPath = Join-Path $targetDir "package.json"
(Get-Content $pkgPath -Raw) -replace "@kokom/service-template", "@kokom/$ServiceName" | Set-Content $pkgPath

$envPath = Join-Path $targetDir "src\config\env.ts"
$envContent = Get-Content $envPath -Raw
$envContent = $envContent -replace "default\('service-template'\)", "default('$ServiceName')"
$envContent = $envContent -replace "default\(3001\)", "default($Port)"
$envContent = $envContent -replace "default\('public'\)", "default('$Schema')"
Set-Content $envPath $envContent

Write-Host "Scaffolded $ServiceName at $targetDir (port=$Port, schema=$Schema)."
Write-Host "Next step: run 'npm.cmd install' from the repository root."
