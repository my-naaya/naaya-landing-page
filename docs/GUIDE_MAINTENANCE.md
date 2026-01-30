# Guide de Maintenance : Site Web naaya

Ce document explique comment modifier et mettre à jour votre nouveau site web hébergé sur Hostinger.

## 1. Comprendre l'Architecture
Votre site est composé de deux parties distinctes :
1.  **La Landing Page (my-naaya.com)** : C'est le site moderne que nous avons construit (React), optimisé pour la présentation de naaya et la capture d'emails.
2.  **Le Blog (blog.my-naaya.com)** : C'est votre plateforme WordPress dédiée au contenu, aux articles et au SEO.

> **Note importante** : Les bugs rencontrés lors de la migration étaient dus au changement d'adresse (de `/landing/` à la racine `/`). Tout est maintenant configuré correctement.

---

## 2. Comment faire des modifications ?

Les modifications se font sur les fichiers de votre ordinateur (dans le dossier `naaya-landing-page-v2`), jamais directement sur le serveur (sauf urgence).

### Modifier du Texte
- **Où ?** Les textes sont dans le dossier `components/`.
- **Exemple** : Pour changer le titre principal, ouvrez `components/Hero.tsx`. Pour changer les témoignages, ouvrez `components/StoryDemo.tsx`.

### Changer une Image
1.  Mettez votre nouvelle image dans le dossier `assets/` (ex: `ma-nouvelle-image.jpg`).
2.  Dans le composant (ex: `Hero.tsx`), importez l'image en haut du fichier :
    ```typescript
    import maNouvelleImage from '../assets/ma-nouvelle-image.jpg';
    ```
3.  Utilisez-la dans la balise `<img>` : `src={maNouvelleImage}`.

### Modifier les Partenaires
- Ouvrez `components/Partners.tsx`.
- Ajoutez ou supprimez des lignes dans la liste `const partners = [...]`.
- Assurez-vous d'avoir téléchargé le logo dans `assets/logos/`.

---

## 3. Mettre en Ligne (Déploiement)

Une fois vos modifications terminées et testées, voici la procédure pour mettre à jour le site sur Hostinger :

### Étape 1 : Construire le site (Build)
Ouvrez votre terminal dans le dossier du projet et lancez :
```bash
npm run build
```
Cela va créer un dossier `dist/` contenant la version optimisée de votre site.

### Étape 2 : Préparer les fichiers
Pour aller plus vite, compresse le dossier `assets` généré :
```bash
cd dist
zip -r assets.zip assets
```

### Étape 3 : Envoyer sur Hostinger
Utilisez le `File Manager` de Hostinger ou un client FTP (comme FileZilla) :

1.  Connectez-vous à votre espace Hostinger > File Manager.
2.  Allez dans `domains/my-naaya.com/public_html`.
3.  **Uploadez** le fichier `dist/index.html` (écrasez l'ancien).
4.  **Uploadez** le fichier `dist/assets.zip`.
5.  Faites un clic droit sur `assets.zip` > **Extract** (ou Unzip).
6.  Supprimez `assets.zip`.

> **Astuce** : Contrairement à WordPress modifié en direct, ici nous "reconstruisons" le site à chaque fois. C'est ce qui garantit qu'il est impossible de "casser" le site en ligne par erreur, car si le `npm run build` échoue sur votre ordinateur, vous ne pourrez pas envoyer de version buggée !

---

## 4. En cas de problème d'affichage

Si vous ne voyez pas vos changements après avoir mis en ligne :
1.  **Videz votre cache** : C'est la cause n°1 (comme nous l'avons vu tout à l'heure). Faites `Cmd+Shift+R` (Mac) ou `Ctrl+F5` (PC).
2.  **Navigation Privée** : Testez en mode Incognito pour être sûr.

---

## 5. Le Blog WordPress
Pour gérer le blog (articles, etc.), connectez-vous simplement à :
`https://blog.my-naaya.com/wp-admin/`
C'est totalement indépendant de la Landing Page.
