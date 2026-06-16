#!/usr/bin/env python3
import os
import re
import sys

# Chemins cibles à analyser
TARGET_DIRS = ["src/app", "src/components", "src/actions"]

# Règles de détection (Regex)
RULES = {
    "center_mobile_text": {
        "pattern": r'className=["\'][^"\']*\btext-center\b[^"\']*["\']',
        "exclude_pattern": r'className=["\'][^"\']*\b(md|lg|sm|xl|2xl):text-center\b[^"\']*["\']',
        "label": "Texte centré sur mobile par défaut (Devrait être aligné à gauche 'text-left md:text-center')",
        "severity": "WARNING"
    },
    "cta_wrapping": {
        "pattern": r'<(button|Button|Link|a)\b[^>]*className=["\'][^"\']*\b(bg-nuellia-primary|bg-nuellia-secondary|bg-primary|bg-secondary)\b[^"\']*["\']',
        "negative_pattern": r'\bwhitespace-nowrap\b',
        "label": "Bouton principal/CTA manquant de 'whitespace-nowrap' (Risque de retour à la ligne sur mobile)",
        "severity": "CRITICAL"
    },
    "client_firestore_write": {
        "pattern": r'(addDoc|setDoc|updateDoc|deleteDoc|writeBatch)\b',
        "required_directive": r'"use client"|\'use client\'',
        "label": "Écriture Firestore détectée dans un composant client (Devrait passer par une Server Action)",
        "severity": "CRITICAL"
    },
    "missing_image_priority": {
        "pattern": r'<Image\b[^>]*\b(src=.*Hero|src=.*Banner|src=.*hero|src=.*banner)[^>]*>',
        "negative_pattern": r'\bpriority\b',
        "label": "Image de Hero/Bannière suspecte de manquer d'optimisation LCP (Attribut 'priority' conseillé)",
        "severity": "WARNING"
    },
    "hardcoded_pixels": {
        "pattern": r'\b(text-(lg|xl|2xl|3xl|4xl|5xl|6xl)|px-12|py-5)\b',
        "exclude_pattern": r'\b(clamp\(|md:|lg:)\b',
        "label": "Taille de police ou padding fixe important sur mobile (Préférer clamp() ou typographie fluide)",
        "severity": "WARNING"
    }
}

def analyze_file(filepath):
    errors = []
    try:
        with open(filepath, "r", encoding="utf-8") as f:
            content = f.read()
            lines = content.splitlines()

            # Vérification ligne par ligne ou globale
            for rule_id, rule in RULES.items():
                # Cas spécial : écriture Firestore client-side
                if rule_id == "client_firestore_write":
                    if re.search(rule["required_directive"], content) and re.search(rule["pattern"], content):
                        # Trouver la ligne exacte
                        for idx, line in enumerate(lines):
                            if re.search(rule["pattern"], line):
                                errors.append({
                                    "file": filepath,
                                    "line": idx + 1,
                                    "content": line.strip(),
                                    "label": rule["label"],
                                    "severity": rule["severity"]
                                })
                    continue

                # Cas général
                for idx, line in enumerate(lines):
                    if re.search(rule["pattern"], line):
                        # Validation des filtres d'exclusion
                        if "exclude_pattern" in rule and re.search(rule["exclude_pattern"], line):
                            continue
                        if "negative_pattern" in rule and re.search(rule["negative_pattern"], line):
                            continue
                        
                        errors.append({
                            "file": filepath,
                            "line": idx + 1,
                            "content": line.strip(),
                            "label": rule["label"],
                            "severity": rule["severity"]
                        })

    except Exception as e:
        print(f"Erreur lors de la lecture de {filepath}: {e}", file=sys.stderr)
    return errors

def main():
    workspace_root = os.getcwd()
    all_errors = []

    print("🔍 Démarrage de l'analyse statique du code (Règles E-Commerce Premium)...")
    
    for target in TARGET_DIRS:
        target_path = os.path.join(workspace_root, target)
        if not os.path.exists(target_path):
            continue

        for root, _, files in os.walk(target_path):
            for file in files:
                if file.endswith((".tsx", ".ts", ".js", ".jsx")):
                    filepath = os.path.join(root, file)
                    all_errors.extend(analyze_file(filepath))

    # Affichage du rapport
    if not all_errors:
        print("✅ Aucun problème détecté par l'analyseur statique ! Les standards de qualité sont respectés.")
        sys.exit(0)

    print(f"\n⚠️ {len(all_errors)} anomalies détectées :\n")
    critical_count = 0
    warning_count = 0

    for err in all_errors:
        rel_path = os.path.relpath(err['file'], workspace_root)
        color_prefix = "🔴 CRITICAL" if err['severity'] == "CRITICAL" else "🟡 WARNING"
        if err['severity'] == "CRITICAL":
            critical_count += 1
        else:
            warning_count += 1

        print(f"[{color_prefix}] {err['label']}")
        print(f"  Fichier : {rel_path} (Ligne {err['line']})")
        print(f"  Code    : {err['content']}")
        print("-" * 60)

    print(f"\n📊 Bilan : {critical_count} Critiques, {warning_count} Avertissements.")
    if critical_count > 0:
        sys.exit(1)
    sys.exit(0)

if __name__ == "__main__":
    main()
