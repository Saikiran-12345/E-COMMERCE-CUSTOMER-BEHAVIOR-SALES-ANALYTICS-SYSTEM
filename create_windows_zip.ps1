$sourceDir = "d:\company_projects\E-COMMERCE CUSTOMER BEHAVIOR & SALES ANALYTICS SYSTEM"
$tempDir = "$env:TEMP\ecom_temp_zip_folder"
$outZip = "$sourceDir\ECommerce-System-Windows.zip"

# Remove temp dir and old zip if they exist
if (Test-Path $tempDir) { Remove-Item -Force -Recurse $tempDir }
if (Test-Path $outZip) { Remove-Item -Force $outZip }

New-Item -ItemType Directory -Path $tempDir | Out-Null

# Copy everything except node_modules, dist, and zip files
Write-Host "Copying files to temporary directory..."
Get-ChildItem -Path $sourceDir -Exclude "node_modules", "dist", "*.zip" | Copy-Item -Destination $tempDir -Recurse -Force

Write-Host "Compressing..."
# Compress-Archive creates a highly compatible standard Windows zip
Compress-Archive -Path "$tempDir\*" -DestinationPath $outZip -Force

Write-Host "Cleaning up..."
Remove-Item -Force -Recurse $tempDir

Write-Host "Done! Windows-friendly ZIP created at: $outZip"
