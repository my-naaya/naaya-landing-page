# NOM : Standards Typographiques Tailwind

## RÈGLE 1 : Ne jamais utiliser de styles 'inline'
`style={{...}}` est interdit pour la police ou les couleurs. Tout doit passer par les classes utilitaires.

## RÈGLE 2 : Utiliser exclusivement Tailwind CSS
Pas de CSS brut sauf dans `globals.css` pour les règles `@layer base`.

## RÈGLE 3 : Tailles de police des paragraphes
Forcer les balises `<p>` via la couche `@layer base` du fichier `globals.css` :
- **Mobile** : 16px (`text-base`)
- **Desktop** : 18px (`text-lg` ou valeur arbitraire si nécessaire, standard Tailwind `text-lg` est souvent 1.125rem = 18px)

## RÈGLE 4 : Titres H1 et H2 (Material Design 3)
Uniformiser tous les titres :
- **H1** : `text-4xl` (mobile) / `text-5xl` (desktop)
- **H2** : `text-3xl` (mobile) / `text-4xl` (desktop)
