$features = @(
    "dashboard-v2",
    "payment-gateway",
    "user-profile",
    "notification-system",
    "api-optimization"
)

git checkout main
git pull origin main

foreach ($feature in $features) {
    $branch = "feature/$feature"
    git checkout -b $branch
    
    # Create a small dummy file to commit
    $fileContent = "export const FEATURE_$( $feature.Replace('-', '_').ToUpper() ) = true;"
    Set-Content -Path "src/config/pending_$feature.ts" -Value $fileContent
    
    git add .
    git commit -m "feat: add $feature module"
    
    # Push branch to remote
    git push -u origin $branch
    
    # Create the Pull Request using GitHub CLI
    gh pr create --title "Feature: $feature" --body "This PR introduces the $feature module to enhance the system capabilities." --base main --head $branch
    
    git checkout main
}
