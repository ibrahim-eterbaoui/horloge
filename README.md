# Horloge

Une horloge numérique plein écran, faite pour rester ouverte sur un écran : l'heure en grand, la date, et rien d'autre.

## Ce qu'il y a dedans

- Heures, minutes et secondes, avec une transition douce d'un chiffre à l'autre plutôt qu'un simple remplacement
- La date complète en français et le fuseau horaire de la machine
- Fond sombre, halos lents en arrière-plan, carte en verre dépoli et léger halo sur les chiffres
- Une ligne de progression qui montre où on en est dans la minute
- Deux boutons : passage en 12 h ou 24 h, et affichage des secondes. Les choix sont gardés d'une visite à l'autre
- Raccourcis clavier : `F` pour le format, `S` pour les secondes
- Trois fichiers, aucune dépendance, aucun build

## Lancer le projet

Rien à installer. Ouvrez `index.html` dans un navigateur.

Pour le servir en local :

```bash
python3 -m http.server 8000
```

puis ouvrez http://localhost:8000

Le site est publié avec GitHub Pages : https://ibrahim-eterbaoui.github.io/horloge/

## Quelques détails

L'heure est relue à chaque image depuis `Date.now()`, jamais additionnée image par image : l'affichage ne dérive pas, même après une mise en veille de l'onglet.

Chaque chiffre est fait de deux couches : celui qui s'en va remonte et s'efface pendant que le nouveau monte à sa place. Ça évite le saut sec du remplacement de texte, sans transformer l'horloge en machine à sous.

Tout est lisible au clavier : les boutons sont de vrais `<button>` avec `aria-pressed`, et la zone de l'heure est annoncée proprement aux lecteurs d'écran.

`prefers-reduced-motion` coupe les animations d'arrière-plan et les transitions des chiffres.
