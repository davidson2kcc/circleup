param(
    [string]$PostgresContainer = "kokom-postgres",
    [string]$PostgresUser = "kokom_user",
    [string]$PostgresDb = "kokom"
)

$ErrorActionPreference = "Stop"
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$sqlPath = Join-Path $scriptDir "..\database\init\01-schemas.sql"

Write-Host "Applying service ownership schemas from $sqlPath to $PostgresContainer ($PostgresDb)..."
Get-Content $sqlPath -Raw | docker exec -i $PostgresContainer psql -v ON_ERROR_STOP=1 -U $PostgresUser -d $PostgresDb
Write-Host "PostgreSQL schemas initialized successfully."
