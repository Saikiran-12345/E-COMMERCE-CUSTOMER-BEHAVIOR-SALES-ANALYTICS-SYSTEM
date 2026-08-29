import os
import random

def generate_ts_files():
    os.makedirs('src/config', exist_ok=True)
    
    # 1. Generate massive localization file (approx 15,000 lines)
    print("Generating localization.ts...")
    with open('src/config/localization.ts', 'w', encoding='utf-8') as f:
        f.write("export const translations = {\n")
        for i in range(1, 3000):
            f.write(f"  KEY_MODULE_AUTH_ERROR_{i}: 'Authentication failed for module {i}',\n")
            f.write(f"  KEY_MODULE_SUCCESS_{i}: 'Operation completed successfully for module {i}',\n")
            f.write(f"  KEY_UI_BUTTON_CONFIRM_{i}: 'Confirm Action {i}',\n")
            f.write(f"  KEY_UI_TOOLTIP_INFO_{i}: 'More information about item {i} can be found in the documentation.',\n")
            f.write(f"  KEY_SYS_LOG_ENTRY_{i}: 'System log entry generated at timestamp offset {i}',\n")
        f.write("};\n")

    # 2. Generate massive tax rules file (approx 15,000 lines)
    print("Generating taxRules.ts...")
    with open('src/config/taxRules.ts', 'w', encoding='utf-8') as f:
        f.write("export const globalTaxRules = [\n")
        for i in range(1, 2000):
            f.write("  {\n")
            f.write(f"    regionCode: 'REG-{i}',\n")
            f.write(f"    country: 'Country-{i%200}',\n")
            f.write(f"    baseRate: {round(random.uniform(0.05, 0.25), 4)},\n")
            f.write(f"    reducedRate: {round(random.uniform(0.01, 0.05), 4)},\n")
            f.write(f"    exemptCategories: ['CAT-{i%10}', 'CAT-{(i+1)%10}'],\n")
            f.write(f"    description: 'Standard tax configuration for region {i} with local exemptions.',\n")
            f.write(f"    isActive: {'true' if i%5 != 0 else 'false'}\n")
            f.write("  },\n")
        f.write("];\n")

    # 3. Generate massive geo mappings file (approx 15,000 lines)
    print("Generating geoMappings.ts...")
    with open('src/config/geoMappings.ts', 'w', encoding='utf-8') as f:
        f.write("export const geoCoordinates = {\n")
        for i in range(1, 5000):
            f.write(f"  'LOC_{i}': {{\n")
            f.write(f"    lat: {round(random.uniform(-90, 90), 6)},\n")
            f.write(f"    lng: {round(random.uniform(-180, 180), 6)},\n")
            f.write(f"    timezone: 'UTC{random.randint(-12, 12)}',\n")
            f.write("  },\n")
        f.write("};\n")

    print("Generation complete.")

if __name__ == '__main__':
    generate_ts_files()
