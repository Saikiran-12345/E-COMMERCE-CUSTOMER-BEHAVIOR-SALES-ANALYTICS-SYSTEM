import os
import zipfile

source_dir = r"d:\company_projects\E-COMMERCE CUSTOMER BEHAVIOR & SALES ANALYTICS SYSTEM"
out_zip = os.path.join(source_dir, "ECommerce-System-Guaranteed.zip")

# Exclusions
exclude_dirs = {"node_modules", "dist", ".oxc_cache"}
exclude_exts = {".zip", ".log"}

if os.path.exists(out_zip):
    os.remove(out_zip)

with zipfile.ZipFile(out_zip, 'w', zipfile.ZIP_DEFLATED) as zipf:
    for root, dirs, files in os.walk(source_dir):
        # Modify dirs in-place to skip excluded directories
        dirs[:] = [d for d in dirs if d not in exclude_dirs]
        
        for file in files:
            if any(file.endswith(ext) for ext in exclude_exts):
                continue
            
            file_path = os.path.join(root, file)
            # Ensure the path inside the zip is relative to the source_dir
            arcname = os.path.relpath(file_path, source_dir)
            zipf.write(file_path, arcname)

print(f"Zip file created at: {out_zip}")

# Verify
with zipfile.ZipFile(out_zip, 'r') as zipf:
    git_files = [f for f in zipf.namelist() if f.startswith('.git/')]
    print(f"Verification: Found {len(git_files)} files in the .git directory inside the zip.")
