# Kino & Co – contexte du projet

## Le projet
Site web d'un cinéma fictif, **Kino & Co**, réalisé pour un **projet scolaire franco-allemand**.
- La classe française (dont Gabriel, propriétaire du dépôt) s'occupe du **site** : design, pages, code front.
- La classe allemande s'occupe de la **base de données**.
- Le site doit rester **bilingue français / allemand**.
- Gabriel est lycéen : explique tes changements simplement, en français, et commente le code en français.

## État actuel
Le site tient en **trois fichiers**, sans framework ni serveur (il s'ouvre directement dans un navigateur) :
- `index.html` : la structure fixe (en-tête, zone `<main id="app">`, pied de page, fenêtre bande-annonce) ;
- `style.css` : toute l'apparence (couleurs, polices, mise en page, mobile, impression) ;
- `script.js` : textes FR/DE (`T`), données d'exemple, pages, routeur, actions et formulaires.
Les trois fichiers doivent rester dans le même dossier.

Pages (navigation par le hash de l'URL, ex. `#/programme`) :
- `#/` accueil : affiches qui défilent (pause au survol + bouton), séances du jour, ciné franco-allemand, prochainement, tarifs
- `#/programme` : onglets des 7 prochains jours, filtres genre et version (VF/VO), vue « grille horaire » ou « liste »
- `#/film/<id>` : fiche film (résumé, réalisateur, séances par jour, bande-annonce en fenêtre)
- `#/reserver/<id-seance>` : plan de salle (8 rangs A–H × 12 places, 8 places max), tarifs, total
- `#/paiement` : formulaire vérifié (paiement fictif, carte de test 4242 4242 4242 4242)
- `#/billet/<code>` : billet avec code de réservation, imprimable
- `#/compte` : connexion / inscription simulées, liste des réservations, annulation
- `#/prochainement`, `#/tarifs`, `#/infos` (avec formulaire de contact)

Fonctionnement simulé pour l'instant :
- Films, séances et prix = **données d'exemple** regroupées en haut du script (`FILMS`, `BIENTOT`, `PRIX`).
- Les affiches sont des **dessins SVG temporaires** (objet `ART`) ; elles seront remplacées par les vraies affiches via l'**API TMDB** (gratuite en usage non commercial, attribution obligatoire dans le générique de fin).
- Les places déjà prises sont générées au hasard (graine = id de la séance) **+ les vraies réservations** enregistrées dans le `localStorage` du navigateur.
- Compte et réservations stockés dans `localStorage` (clés préfixées `kino:`).
- Identifiant de séance : `<idFilm>_<AAAAMMJJ>_<HHMM>`, ex. `nuits_20261207_2045`.

## Design (à respecter)
Thème « salle obscure », sobre, pas de look « généré par IA » (pas de dégradés décoratifs, pas de cartes identiques partout, pas d'emoji).
- Couleurs : noir `#000`, salle `#100E13`, surface `#1B1820`, trait `#2E2A33`, texte `#EEE9F0`, texte doux `#A9A0AC`,
  lumière (actions) `#F3C77B`, velours (VO, sièges libres) `#8C1A2B`, sous-titres allemands `#F7DC6F`, papier des billets `#EFE6D6`.
- Polices : **Bodoni Moda** (titres) et **Schibsted Grotesk** (texte), via Google Fonts.
- Éléments signature : horaires sur une pellicule, grille horaire avec ligne « maintenant », sièges dessinés, billet en papier avec perforation et code-barres, générique de fin (« Fin / Ende ») en pied de page.
- Accessibilité : boutons et liens réels, cibles ≥ 44 px, focus visible, `prefers-reduced-motion` respecté, contrastes suffisants.

## Base de données prévue (partie allemande)
Tables envisagées : `films`, `genres`, `films_genres`, `salles`, `seances`, `tarifs`, `clients`, `reservations`, `places_reservees`
(`places_reservees` : id, id_seance, rang, numero, id_reservation, avec une contrainte **UNIQUE (id_seance, rang, numero)**
pour empêcher deux personnes de réserver la même place).
Au chargement de la page de réservation, le site devra demander à la base les places déjà prises pour la séance.

## Prochaines étapes souhaitées
1. ~~Réorganiser le code en `index.html`, `style.css` et `script.js`~~ (fait).
2. Préparer le branchement à la base de données (probablement un petit serveur PHP + MySQL) : remplacer les données d'exemple par des appels au serveur.
3. Afficher les vraies affiches via TMDB et ajouter l'attribution dans le générique.
4. Ajouter une page admin (ajouter un film, une séance).
5. Vrais comptes avec mots de passe chiffrés côté serveur.

## Règles de travail
- Toujours tester le site après une modification (navigation, réservation de bout en bout, version allemande, affichage mobile).
- Garder les deux langues à jour : chaque nouveau texte doit exister en français **et** en allemand (objet `T`).
- Ne pas mettre d'images protégées par le droit d'auteur trouvées sur Internet.
