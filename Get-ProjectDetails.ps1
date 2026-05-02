param(
    [string]$ProjectPath = "."
)

Write-Host "`nProject Summary for: $ProjectPath`n"

# 🔹 Recursive folder & file listing
function List-Files($Path, $Prefix = "") {
    Get-ChildItem -Path $Path | ForEach-Object {
        if ($_.PSIsContainer) {
            Write-Host "$Prefix[DIR]  $($_.Name)"
            List-Files $_.FullName ("$Prefix  ")
        } else {
            Write-Host "$Prefix[FILE] $($_.Name)"
        }
    }
}

List-Files $ProjectPath

# 🔹 Show package.json dependencies & scripts
$PackageJsonPath = Join-Path $ProjectPath "package.json"
if (Test-Path $PackageJsonPath) {
    $PackageJson = Get-Content $PackageJsonPath -Raw | ConvertFrom-Json

    Write-Host "`nDependencies:"
    if ($PackageJson.dependencies) {
        foreach ($dep in $PackageJson.dependencies.psobject.Properties) {
            Write-Host "  $($dep.Name): $($dep.Value)"
        }
    } else { Write-Host "  (None)" }

    Write-Host "`nScripts:"
    if ($PackageJson.scripts) {
        foreach ($script in $PackageJson.scripts.psobject.Properties) {
            Write-Host "  $($script.Name): $($script.Value)"
        }
    } else { Write-Host "  (None)" }

} else {
    Write-Host "`n⚠ package.json not found!"
}

# 🔹 Check if /login page exists
$loginPath1 = Join-Path $ProjectPath "app\login\page.js"
$loginPath2 = Join-Path $ProjectPath "pages\login.js"

Write-Host "`nRoute Check:"
if (Test-Path $loginPath1) {
    Write-Host "  ✅ /login route exists (app/login/page.js)"
} elseif (Test-Path $loginPath2) {
    Write-Host "  ✅ /login route exists (pages/login.js)"
} else {
    Write-Host "  ❌ /login route NOT found"
}
