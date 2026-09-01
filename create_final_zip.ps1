$sourceDir = "d:\company_projects\E-COMMERCE CUSTOMER BEHAVIOR & SALES ANALYTICS SYSTEM"
$tempDir = "$env:TEMP\ecom_temp_zip_folder"
$outZip = "$sourceDir\ECommerce-System-Final-Submission.zip"

Write-Host "Cleaning up old temp directories and zip..."
if (Test-Path $tempDir) { Remove-Item -Force -Recurse $tempDir }
if (Test-Path $outZip) { Remove-Item -Force $outZip }

New-Item -ItemType Directory -Path $tempDir | Out-Null

Write-Host "Copying files to temporary directory (including hidden files like .git)..."
# Use robocopy to safely mirror the directory excluding node_modules, dist, and zip files.
# robocopy handles hidden files perfectly.
robocopy "$sourceDir" "$tempDir" /MIR /XD node_modules dist .oxc_cache /XF *.zip *.log /NFL /NDL /NJH /NJS /nc /ns /np

Write-Host "Compressing using System.IO.Compression for perfect Windows compatibility..."
Add-Type -AssemblyName System.IO.Compression.FileSystem
[System.IO.Compression.ZipFile]::CreateFromDirectory($tempDir, $outZip)

Write-Host "Cleaning up..."
Remove-Item -Force -Recurse $tempDir

Write-Host "Done! Highly compatible ZIP created at: $outZip"
