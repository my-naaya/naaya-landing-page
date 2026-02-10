# Walkthrough : Migration & Restructuration du Site

## Résumé

Restructuration complète du domaine `my-naaya.com` sur Hostinger :
1. **Racine (my-naaya.com)** : Nouvelle Landing Page (React) optimisée pour la conversion.
2. **Sous-domaine (blog.my-naaya.com)** : Plateforme WordPress dédiée aux articles, au contenu et au SEO.
3. **Backend** : API PHP (`api/subscribe.php`) et MySQL pour les inscriptions.

## Architecture Finale

```mermaid
graph TD
    User[Utilisateur] -->|Visite my-naaya.com| LP[Landing Page (React)]
    User -->|Visite blog.my-naaya.com| WP[WordPress (Ancien Site)]
    
    LP -->|Inscription| API[API PHP /api/subscribe.php]
    API -->|Stockage| DB[(MySQL - Table newsletter_subscribers)]
    API -->|Sync| Brevo[Brevo API]
```

## Ajouts Post-Migration

### Section Partenaires
- **Source** : Logos extraits de `blog.my-naaya.com`.
- **Intégration** : Composant `Partners.tsx` ajouté après le Héro.
- **Design** : Carrousel infini (CSS marquee), niveaux de gris par défaut, couleur au survol, gradients latéraux pour effet de fondu.

![Démo Carrousel Partenaires](/Users/swen/.gemini/antigravity/brain/76883946-1c40-4483-afe0-dee6882e1729/check_partners_section_blog_1769739780865.webp)

### Mise à jour Hero
- **Image** : Remplacement de l'image Unsplash par la photo officielle (enfant avec la boîte) extraite du blog.
- **Source** : `Naaya-Photo-produit-vertical.webp`.

![Nouvelle Image Header](/Users/swen/.gemini/antigravity/brain/76883946-1c40-4483-afe0-dee6882e1729/extract_header_image_blog_1769740386307.webp)

### Liens Footer
- **Mapping** : Les liens "Conditions d'utilisation", "Confidentialité", "Mentions Légales" et "Cookies" redirigent vers les pages correspondantes sur `blog.my-naaya.com`.

## Fichiers Landing Page (Racine)

| Fichier | Emplacement | Rôle |
|---------|-------------|------|
| `index.html` | `/public_html/index.html` | Point d'entrée Unique |
| `subscribe.php` | `/public_html/api/subscribe.php` | Backend Inscription |
| `.htaccess` | `/public_html/.htaccess` | Configuration Apache (Clean) |
| Assets JS/CSS | `/public_html/assets/` | Ressources compilées |

## Migration WordPress

- **Dossier** : Déplacé de `/public_html` vers `/public_html/blog`.
- **Base de données** : URLs mises à jour de `my-naaya.com` vers `blog.my-naaya.com` via WP-CLI.

## Vérification

### Landing Page
- Accédez à [https://my-naaya.com](https://my-naaya.com)
- Vérifiez la présence de la section "Partenaires".
- Testez le formulaire d'inscription.

### Blog (Ancien Site)
- Accédez à [https://blog.my-naaya.com](https://blog.my-naaya.com)
