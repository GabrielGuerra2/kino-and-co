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
- `script.js` : textes FR/DE (`T`), données de départ, affiches, pages (dont l'admin), routeur, actions et formulaires ;
- `favicon.svg` : l'icône de l'onglet (un siège).
Les trois fichiers doivent rester dans le même dossier.

Pages (navigation par le hash de l'URL, ex. `#/programme`) :
- `#/` accueil : affiches qui défilent (pause au survol + bouton), séances du jour, ciné franco-allemand, prochainement, tarifs
- `#/programme` : onglets des 7 prochains jours, filtres genre et version (VF/VO), vue « grille horaire » ou « liste »
- `#/film/<id>` : fiche film (résumé, réalisateur, séances par jour, bande-annonce en fenêtre)
- `#/reserver/<id-seance>` : plan de salle (8 rangs A–H × 12 places, 8 places max), tarifs, total
- `#/paiement` : formulaire vérifié (paiement fictif, carte de test 4242 4242 4242 4242)
- `#/billet/<code>` : billet avec code de réservation, imprimable
- **Pas de comptes clients** (supprimés : trop compliqué à gérer avec la base). On réserve avec juste un nom et un e-mail ;
  seule l'admin voit et annule les réservations. `#/compte` donne « page introuvable ».
- `#/prochainement`, `#/tarifs`, `#/infos` (avec formulaire de contact ; `#/infos/contact` et `#/infos/acces` vont directement à la bonne partie)
- `#/mentions` : mentions légales / Impressum (site fictif, auteurs, données, crédits, bouton pour effacer ses données)
- `#/admin` (lien « Administration » dans le pied de page, pas encore protégé) : `#/admin/films` (liste, ajout, modification, suppression),
  `#/admin/film/<id>` ou `nouveau` (titre, réalisation, acteurs, année, durée, genre, âge, pays, salle, horaires + VF/VO, jours, résumés FR/DE, couleurs de l'affiche),
  `#/admin/bientot` + `#/admin/prochain/<id>` (films à venir, bouton « Mettre à l'affiche »), `#/admin/site` (tarifs, films du ciné franco-allemand,
  noms des classes dans le générique, remise à zéro), `#/admin/reservations` (toutes, annulables), `#/admin/messages` (formulaire de contact).
  L'admin refuse : champs vides, résumé manquant dans une langue, heure avant 10:00 ou trop tardive, **salle déjà occupée** (conflit d'horaires).

Réservation : 2 emplacements fauteuil roulant par salle (`PMR` = H1 et H12) ; les places sont gardées **10 minutes**
à partir de la première place choisie (minuteur), puis libérées.

Adresse (inventée) : Kino & Co, 27 rue des Deux-Rives, 67100 Strasbourg — tram D, arrêt Port du Rhin.

Fonctionnement simulé pour l'instant :
- **Vrais films** (Amélie, Im Westen nichts Neues, Intouchables, Anatomie d'une chute, Good Bye Lenin!, Ma vie de Courgette,
  Das Leben der Anderen, Lola rennt ; à venir : Les Parapluies de Cherbourg, Der Himmel über Berlin, Metropolis).
  **Pas de TMDB** : infos saisies à la main, résumés écrits par nous (FR + DE). Âges et durées à vérifier.
- Données de départ dans `donneesExemple()` ; `chargerDonnees()` remplit `FILMS`, `BIENTOT`, `PRIX`, `SITE` (ciné franco-allemand `SITE.fa`,
  noms des classes `SITE.credits`) depuis `localStorage` (`kino:donnees`, modifié par l'admin) ou les données de départ ; `sauverDonnees()` enregistre.
- Film à l'affiche : `{id, titre, annee, genre, duree, age, pays, salle, real, avec, bg, fg, seances:[["14:00","VF"],…], jours, syn:{fr,de}}`
  (`jours` = jours de la semaine 0=dimanche…6=samedi, ou `null` = tous les jours). Film à venir : même chose sans salle/séances, avec `sortie` = `AAAAMMJJ`.
- Les affiches sont **typographiques** (fonction `affiche()`, SVG dessiné par le site) : titre, réalisateur, année, couleurs `bg`/`fg`, 3 mises en page.
  Aucune affiche officielle (droits d'auteur).
- Les places déjà prises sont générées au hasard (graine = id de la séance) **+ les vraies réservations** enregistrées dans le `localStorage` du navigateur.
- Réservations et messages de contact stockés dans `localStorage` (clés préfixées `kino:` : `reservations`, `messages`, `donnees`, `brouillon`, `lang`…).
  Une réservation : `{code, seance, places, tarifs, total, nom, email, creee}`.
  « Effacer mes données » (mentions légales) garde `kino:donnees` (le programme).
- Identifiant de séance : `<idFilm>_<AAAAMMJJ>_<HHMM>`, ex. `amelie_20261207_1900` (id de film : lettres minuscules seulement).

## Design (à respecter)
Thème « salle obscure », sobre, pas de look « généré par IA » (pas de dégradés décoratifs, pas de cartes identiques partout, pas d'emoji).
- Couleurs : noir `#000`, salle `#100E13`, surface `#1B1820`, trait `#2E2A33`, texte `#EEE9F0`, texte doux `#A9A0AC`,
  lumière (actions) `#F3C77B`, velours (VO, sièges libres) `#8C1A2B`, velours clair (places fauteuil) `#C4475C`, sous-titres allemands `#F7DC6F`, papier des billets `#EFE6D6`.
- Polices : **Bodoni Moda** (titres) et **Schibsted Grotesk** (texte), via Google Fonts.
- Éléments signature : horaires sur une pellicule, grille horaire avec ligne « maintenant », sièges dessinés, billet en papier avec perforation et code-barres, générique de fin (« Fin / Ende ») en pied de page.
- Accessibilité : boutons et liens réels, cibles ≥ 44 px, focus visible, `prefers-reduced-motion` respecté, contrastes suffisants.

## Base de données prévue (partie allemande)
Tables envisagées : `films`, `genres`, `films_genres`, `salles`, `seances`, `tarifs`, `reservations` (avec nom et e-mail du client, pas de table de comptes), `places_reservees`
(`places_reservees` : id, id_seance, rang, numero, id_reservation, avec une contrainte **UNIQUE (id_seance, rang, numero)**
pour empêcher deux personnes de réserver la même place).
Au chargement de la page de réservation, le site devra demander à la base les places déjà prises pour la séance.

## Prochaines étapes souhaitées
1. ~~Réorganiser le code en `index.html`, `style.css` et `script.js`~~ (fait).
2. Préparer le branchement à la base de données (probablement un petit serveur PHP + MySQL) : remplacer les données d'exemple par des appels au serveur.
3. ~~Passer à de vrais films~~ (fait, sans TMDB : saisie à la main + affiches typographiques).
4. ~~Page admin~~ (fait, en localStorage). Avec la base : la protéger par un mot de passe et enregistrer côté serveur.
5. ~~Comptes clients~~ (abandonné). Seul l'accès admin aura un mot de passe (haché côté serveur).

## Règles de travail
- Toujours tester le site après une modification (navigation, réservation de bout en bout, version allemande, affichage mobile).
- Garder les deux langues à jour : chaque nouveau texte doit exister en français **et** en allemand (objet `T`).
- Ne pas mettre d'images protégées par le droit d'auteur trouvées sur Internet.
