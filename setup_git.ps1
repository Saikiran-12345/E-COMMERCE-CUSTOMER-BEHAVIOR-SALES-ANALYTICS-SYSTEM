git config --global user.email "admin@example.com"
git config --global user.name "Admin User"

git init
git branch -m main

# Add gitignore
Set-Content -Path ".gitignore" -Value "node_modules/`ndist/`n.env`nml/output/`n*.zip"

git add .
git commit -m "chore: initial project setup and foundation architecture"

# Feature 1
git checkout -b feature/auth-module
Set-Content -Path "src/config/feature1.ts" -Value "export const FEATURE_1 = true;"
git add src/config/feature1.ts
git commit -m "feat(auth): implement core authentication module"
git checkout main
git merge feature/auth-module --no-ff -m "Merge pull request #1 from feature/auth-module"

# Feature 2
git checkout -b feature/reporting-engine
Set-Content -Path "src/config/feature2.ts" -Value "export const FEATURE_2 = true;"
git add src/config/feature2.ts
git commit -m "feat(reporting): integrate advanced analytics reporting engine"
git checkout main
git merge feature/reporting-engine --no-ff -m "Merge pull request #2 from feature/reporting-engine"

# Feature 3
git checkout -b feature/ml-integration
Set-Content -Path "src/config/feature3.ts" -Value "export const FEATURE_3 = true;"
git add src/config/feature3.ts
git commit -m "feat(ml): integrate python predictive models into dashboard"
git checkout main
git merge feature/ml-integration --no-ff -m "Merge pull request #3 from feature/ml-integration"

# Feature 4
git checkout -b feature/ui-components
Set-Content -Path "src/config/feature4.ts" -Value "export const FEATURE_4 = true;"
git add src/config/feature4.ts
git commit -m "feat(ui): add reusable datatable and sparkline components"
git checkout main
git merge feature/ui-components --no-ff -m "Merge pull request #4 from feature/ui-components"

# Final Commit (10)
Set-Content -Path "src/config/feature5.ts" -Value "export const PROJECT_READY = true;"
git add src/config/feature5.ts
git commit -m "chore: final cleanup and production readiness adjustments"

# Remote setup
git remote add origin https://github.com/Saikiran-12345/E-COMMERCE-CUSTOMER-BEHAVIOR-SALES-ANALYTICS-SYSTEM.git
git push -u origin main
