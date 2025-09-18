# PowerShell script to clean up duplicate files after restructuring
# Run this from the frontend/src directory

Write-Host "🧹 Cleaning up duplicate files..." -ForegroundColor Yellow

# Files moved from components/ to various new locations
$componentsToRemove = @(
    "components\Header.js",
    "components\Login.js", 
    "components\Register.js",
    "components\About.js",
    "components\Contact.js",
    "components\RestaurantCard.js",
    "components\RestaurantMenu.js",
    "components\User.js",
    "components\UserProfile.js",
    "components\AdminDashboard.js"
)

# Files moved from utils/ to hooks/, services/, store/
$utilsToRemove = @(
    "utils\useRestaurantMenu.js",
    "utils\useOnlineStatus.js", 
    "utils\useRestaurants.js",
    "utils\apiService.js",
    "utils\restaurantService.js",
    "utils\cartSlice.js",
    "utils\appStore.js",
    "utils\UserContext.js"
)

Write-Host "Removing duplicate component files..." -ForegroundColor Green
foreach ($file in $componentsToRemove) {
    if (Test-Path $file) {
        Remove-Item $file -Force
        Write-Host "✅ Removed: $file" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Not found: $file" -ForegroundColor Yellow
    }
}

Write-Host "Removing duplicate utils files..." -ForegroundColor Green  
foreach ($file in $utilsToRemove) {
    if (Test-Path $file) {
        Remove-Item $file -Force
        Write-Host "✅ Removed: $file" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Not found: $file" -ForegroundColor Yellow
    }
}

Write-Host "🎉 Cleanup complete! Your project structure is now clean." -ForegroundColor Cyan