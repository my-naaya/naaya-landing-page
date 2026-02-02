# Migration des Pages Légales & Blog

## Contexte
Les pages légales et le blog ont été migrés vers l'application principale `my-naaya.com` (React) pour améliorer le SEO et l'expérience utilisateur.

Le contenu des pages légales est désormais **statique** dans l'app React (dans `src/pages/legal/`).
Le contenu du blog est récupéré dynamiquement depuis l'API WordPress (`src/lib/wpApi.ts`).

## Redirections 301 (Crucial pour le SEO)

Ces redirections doivent être mises en place sur le serveur qui héberge **`blog.my-naaya.com`** (Hostinger).
Elles ne peuvent PAS être gérées par l'app React.

### Fichier `.htaccess` à placer à la racine de `blog.my-naaya.com`

Copiez-collez ce bloc dans le fichier `.htaccess` de votre sous-domaine `blog` via le File Manager Hostinger :

```apache
<IfModule mod_rewrite.c>
RewriteEngine On

# -------------------------------------------------------------------------
# 1. PROTECTION API & ADMIN (Ne pas toucher !)
# -------------------------------------------------------------------------
# Permet à l'app React de continuer à lire le contenu
RewriteRule ^wp-json/ - [L]
RewriteRule ^wp-admin/ - [L]
RewriteRule ^wp-login.php - [L]

# Permet l'accès aux images/fichiers existants
RewriteCond %{REQUEST_FILENAME} -f [OR]
RewriteCond %{REQUEST_FILENAME} -d
RewriteRule ^ - [L]

# -------------------------------------------------------------------------
# 2. REDIRECTIONS PAGES LÉGALES
# -------------------------------------------------------------------------

# Mentions Légales
RewriteRule ^mentions-legales/?$ https://my-naaya.com/mentions-legales [R=301,L]
RewriteRule ^les-mentions-legales/?$ https://my-naaya.com/mentions-legales [R=301,L]

# CGV
RewriteRule ^cgv/?$ https://my-naaya.com/cgu [R=301,L] # Redirige vers CGU par défaut si pas de page CGV distincte, sinon /cgv
RewriteRule ^conditions-generales-de-vente/?$ https://my-naaya.com/conditions-generales-utilisation [R=301,L]

# CGU
RewriteRule ^cgu/?$ https://my-naaya.com/conditions-generales-utilisation [R=301,L]
RewriteRule ^conditions-generales-utilisation/?$ https://my-naaya.com/conditions-generales-utilisation [R=301,L]

# Confidentialité
RewriteRule ^politique-confidentialite/?$ https://my-naaya.com/politique-de-confidentialite [R=301,L]
RewriteRule ^privacy/?$ https://my-naaya.com/politique-de-confidentialite [R=301,L]

# Cookies
RewriteRule ^gestion-des-cookies/?$ https://my-naaya.com/gestion-des-cookies [R=301,L]
RewriteRule ^cookies/?$ https://my-naaya.com/gestion-des-cookies [R=301,L]

# -------------------------------------------------------------------------
# 3. REDIRECTION BLOG
# -------------------------------------------------------------------------

# La home du blog -> /blog
RewriteRule ^$ https://my-naaya.com/blog [R=301,L]

# Tous les articles -> /blog/article
RewriteRule ^(.*)$ https://my-naaya.com/blog/$1 [R=301,L]

</IfModule>
```

## Vérification
Après déploiement :
1. Allez sur `https://blog.my-naaya.com/les-mentions-legales/`
2. Vous devez être redirigé automatiquement vers `https://my-naaya.com/mentions-legales`
3. Allez sur `https://my-naaya.com/blog` : Les articles doivent s'afficher correctement (preuve que l'API `blog.my-naaya.com/wp-json` n'est pas bloquée).
