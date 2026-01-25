# Get Firebase access token
Write-Host "Getting Firebase access token..." -ForegroundColor Cyan
$token = (firebase login:ci --no-localhost 2>&1 | Out-String) -replace "`n", "" -replace "`r", ""

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to get access token. Trying alternative method..." -ForegroundColor Red
    $token = (gcloud auth print-access-token 2>&1)
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ gcloud is not installed either." -ForegroundColor Red
        Write-Host "" 
        Write-Host "📌 Manual Steps Required:" -ForegroundColor Yellow
        Write-Host "1. Go to: https://console.cloud.google.com/storage/browser?project=nalah-8156d"
        Write-Host "2. Click 'CREATE BUCKET'"
        Write-Host "3. Name: nalah-8156d.firebasestorage.app"
        Write-Host "4. Location: us (multi-region)"
        Write-Host "5. Storage class: Standard"
        Write-Host "6. Click 'CREATE'"
        Write-Host ""
        Write-Host "Then run: firebase deploy --only storage" -ForegroundColor Green
        exit 1
    }
}

Write-Host "✅ Got access token" -ForegroundColor Green

# Create bucket using Google Cloud Storage API
$projectId = "nalah-8156d"
$bucketName = "nalah-8156d.firebasestorage.app"
$projectNumber = "710227788721"

$body = @{
    name = $bucketName
    location = "US"
    storageClass = "STANDARD"
} | ConvertTo-Json

Write-Host "Creating storage bucket..." -ForegroundColor Cyan

$response = Invoke-RestMethod -Uri "https://storage.googleapis.com/storage/v1/b?project=$projectId" `
    -Method Post `
    -Headers @{
        "Authorization" = "Bearer $token"
        "Content-Type" = "application/json"
    } `
    -Body $body `
    -ErrorAction SilentlyContinue

if ($response) {
    Write-Host "✅ Storage bucket created successfully!" -ForegroundColor Green
    Write-Host "Deploying storage rules..." -ForegroundColor Cyan
    firebase deploy --only storage
} else {
    Write-Host "❌ Failed to create bucket via API" -ForegroundColor Red
    Write-Host "Error: $($Error[0].Exception.Message)"
}
