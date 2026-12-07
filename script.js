/* ==========================================================
   Kino & Co – programme du site (script.js)
   Contient : outils, textes FR/DE, données d'exemple, dessins,
   pages, routeur (navigation), actions des boutons, formulaires.
   Le site fonctionne sans serveur : les données sont des exemples
   et les réservations sont gardées dans le navigateur (localStorage).
   ========================================================== */

/* Tout le code est enfermé dans une fonction qui se lance tout de suite :
   ainsi ses variables ne se mélangent pas avec celles d'autres scripts. */
(function(){
"use strict";


/* ---------- Petits outils ---------- */
/* Lecture / écriture dans le localStorage du navigateur.
   Toutes les clés commencent par « kino: ». Les valeurs sont stockées en JSON. */
const store = {
  get(k, d){ try{ const v = localStorage.getItem("kino:"+k); return v ? JSON.parse(v) : d; }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem("kino:"+k, JSON.stringify(v)); }catch(e){} }
};
/* Raccourcis pour trouver des éléments dans la page (un seul / tous) */
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
/* Protège le texte avant de l'insérer dans le HTML (évite les caractères < > & " ' ) */
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
/* hash() transforme un texte en nombre ; rng() donne des nombres « au hasard »
   mais toujours les mêmes pour une même graine (utile pour les places prises d'exemple). */
function hash(str){ let h = 2166136261; for (let i=0;i<str.length;i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h>>>0; }
function rng(seed){ return function(){ seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed>>>15, 1|seed); t = t + Math.imul(t ^ t>>>7, 61|t) ^ t; return ((t ^ t>>>14)>>>0)/4294967296; }; }
/* Outils de dates et d'heures. ymd() donne AAAAMMJJ ; toMin("20:45") donne 1245 minutes. */
const pad = n => String(n).padStart(2,"0");
const ymd = d => d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate());
function parseYmd(s){ return new Date(+s.slice(0,4), +s.slice(4,6)-1, +s.slice(6,8)); }
function addDays(d, n){ const x = new Date(d); x.setDate(x.getDate()+n); return x; }
const toMin = t => { const [h,m] = t.split(":").map(Number); return h*60+m; };
const fromMin = m => pad(Math.floor(m/60)%24)+":"+pad(m%60);
const today0 = () => { const d = new Date(); d.setHours(0,0,0,0); return d; };
const nowMin = () => { const d = new Date(); return d.getHours()*60+d.getMinutes(); };
/* Affiche un prix en euros au format de la langue choisie (11,50 €) */
function euros(n){ return new Intl.NumberFormat(lang==="de"?"de-DE":"fr-FR",{style:"currency",currency:"EUR"}).format(n); }

/* ---------- Langues ---------- */
/* Langue choisie (« fr » ou « de »), gardée d'une visite à l'autre.
   T contient tous les textes du site dans les deux langues.
   Règle : chaque nouvelle clé doit exister en français ET en allemand. */
let lang = store.get("lang","fr");
if (lang!=="fr" && lang!=="de") lang = "fr";
const T = {
fr:{
menu:"Menu",nav_prog:"Programme",nav_next:"Prochainement",nav_tarifs:"Tarifs",nav_infos:"Infos pratiques",nav_compte:"Mon compte",
aff1:"À l'affiche",aff2:"cette semaine",aff_sub:"Choisissez un film pour voir ses séances et réserver. Survolez la liste pour l'arrêter.",
pause:"Arrêter le défilement",reprendre:"Reprendre le défilement",tout_prog:"Tout le programme",
next_at:"Prochaine séance à {t}",next_tomorrow:"Prochaine séance demain",
auj_titre:"Les séances d'aujourd'hui",prog_sub:"Touchez une séance pour réserver vos places.",
genre:"Genre",tous_films:"Tous les films",version:"Version",v_toutes:"VF et VO",
vf:"VF",vo:"VO",vf_long:"Version française",vo_long:"Version originale sous-titrée",passe:"Séance déjà commencée",fin_a:"fin {t}",
auj:"Aujourd'hui",demain:"Demain",vue_grille:"Grille horaire",vue_liste:"Liste",aucun:"Aucun film ne correspond à ces filtres.",
fa_titre:"Ciné franco-allemand",fa_txt:"Chaque mois, nos deux classes choisissent un film français et un film allemand. Ils passent en version originale, avec des sous-titres dans l'autre langue.",
fa_lien:"Voir les séances",cote_fr:"Côté français",cote_de:"Côté allemand",
tarifs:"Tarifs",t_plein:"Plein tarif",t_reduit:"Étudiant ou moins de 18 ans",t_enfant:"Enfant de moins de 14 ans",prix_note:"Les mêmes prix pour toutes les séances, tous les jours de la semaine.",
prochainement:"Prochainement",sortie:"Au Kino & Co le {d}",prevenir:"Me prévenir de la sortie",prevenu:"Vous serez prévenu",prochain_sub:"Les films qui arrivent bientôt dans nos salles.",
par:"Un film de",avec:"Avec",bande:"Voir la bande-annonce",trailer_ph:"La bande-annonce s'affichera ici.",fermer:"Fermer",seances:"Séances",salle_n:"Salle {n}",
retour_prog:"Retour au programme",pas_seance:"Pas de séance ce jour-là.",film_inconnu:"Ce film n'existe pas.",
e_seance:"Séance",e_places:"Places",e_paiement:"Paiement",e_billet:"Billet",
choisir:"Choisissez vos places",places_aide:"Les meilleures places sont au centre, rangs D à F. 8 places maximum.",ecran:"Écran",
libre:"Libre",vos_places:"Vos places",reservee:"Déjà réservée",
s_libre:"Place {s}, libre",s_choisie:"Place {s}, choisie",s_prise:"Place {s}, déjà réservée",
votre_billet:"Votre billet",salle:"Salle",rang:"Rang",places:"Places",aucune_place:"Aucune place choisie",
total:"Total",repartir:"Répartissez vos {n} places entre les tarifs.",max:"8 places maximum par réservation.",
continuer:"Continuer vers le paiement",changer:"Changer de séance",justif:"justificatif à l'entrée",
retirer:"Retirer un billet",ajouter:"Ajouter un billet",seance_inconnue:"Cette séance n'existe pas ou est déjà passée.",
paiement:"Paiement",nom:"Nom et prénom",email:"Adresse e-mail",email_aide:"Votre billet sera envoyé à cette adresse.",carte:"Numéro de carte",exp:"Expiration (MM/AA)",cvc:"Code de sécurité",
demo_paiement:"Démonstration : aucun paiement réel n'est effectué. Tapez par exemple 4242 4242 4242 4242.",payer:"Payer {x}",
err_nom:"Indiquez votre nom.",err_email:"Indiquez une adresse e-mail valide.",err_carte:"Le numéro de carte doit contenir 16 chiffres.",err_exp:"Format attendu : MM/AA.",err_cvc:"Le code contient 3 chiffres.",
pas_resa:"Aucune réservation en cours.",retour_places:"Modifier mes places",recap:"Récapitulatif",
c_reserve:"C'est réservé !",c_txt:"Montrez ce billet à l'entrée de la salle. Une copie a été envoyée à {e}.",code:"Code de réservation",imprimer:"Imprimer le billet",mes_resa:"Voir mes réservations",billet_inconnu:"Billet introuvable.",
connexion:"Connexion",inscription:"Créer un compte",mdp:"Mot de passe",se_connecter:"Se connecter",creer:"Créer mon compte",bonjour:"Bonjour {n}",deconnexion:"Se déconnecter",
liste_resa:"Mes réservations",aucune_resa:"Vous n'avez pas encore de réservation.",annuler_resa:"Annuler la réservation",annulee:"Réservation annulée : les places sont de nouveau libres.",
demo_compte:"Démonstration : le compte et les réservations sont enregistrés seulement dans ce navigateur.",voir_billet:"Voir le billet",compte_sub:"Retrouvez vos billets et gérez vos réservations.",
infos:"Infos pratiques",adresse:"Adresse",horaires:"Horaires",horaires_txt:"La caisse ouvre 30 minutes avant la première séance et ferme après la dernière.",acces:"Accès",acces_txt:"Tram D, arrêt Port du Rhin, puis 5 minutes à pied. Depuis Kehl, même ligne en direction de Strasbourg.",
access:"Accessibilité",access_txt:"Chaque salle a deux emplacements pour fauteuil roulant, au dernier rang (H), à gauche et à droite. Vous pouvez les choisir directement sur le plan de salle au moment de réserver.",
ecrire:"Nous écrire",message:"Message",envoyer:"Envoyer le message",envoye:"Merci, votre message a bien été envoyé.",
credits_intro:"Un site imaginé et construit par",c_design:"Conception et design",c_db:"Base de données",c_trad:"Traduction",c_trad_v:"Les deux classes, ensemble",c_data:"Affiches",c_data_v:"Affiches typographiques créées pour le site",
contact:"Contact",acces_horaires:"Accès et horaires",mentions:"Mentions légales",introuvable:"Cette page n'existe pas.",accueil:"Retour à l'accueil",
g_drame:"Drame",g_sf:"Science-fiction",g_comdram:"Comédie dramatique",g_comedie:"Comédie",g_thriller:"Thriller",g_horreur:"Horreur",g_animation:"Animation",g_aventure:"Aventure",
a_tp:"Tous publics",a_16:"Interdit aux moins de 16 ans",a_6:"Dès 6 ans",a_12:"Déconseillé aux moins de 12 ans",film_fr:"Film français",film_de:"Film allemand",
aller_contenu:"Aller au contenu",nav_aria:"Navigation principale",next_day:"Prochaine séance le {d}",place_1:"{n} place",place_n:"{n} places",
repartir_1:"Choisissez un tarif pour votre place.",err_exp_passe:"Cette carte est expirée.",err_msg:"Écrivez votre message.",err_mdp:"Le mot de passe doit contenir au moins 6 caractères.",
conflit:"Certaines de vos places viennent d'être réservées par quelqu'un d'autre. Choisissez-en d'autres.",
garde_info:"Vos places seront gardées 10 minutes.",garde_reste:"Places gardées pour vous encore {t}",expire:"Le temps est écoulé : vos places ont été libérées. Choisissez-les à nouveau.",
pmr_libre:"Place {s} pour fauteuil roulant, libre",pmr_choisie:"Place {s} pour fauteuil roulant, choisie",pmr_prise:"Place {s} pour fauteuil roulant, déjà réservée",pmr_legende:"Place pour fauteuil roulant",
ml_fictif_t:"Un cinéma imaginaire",ml_fictif:"Kino & Co n'existe pas : ce site a été réalisé dans le cadre d'un projet scolaire franco-allemand. Les séances, les prix et l'adresse sont des exemples ; les films, eux, existent vraiment. Aucune place n'est vraiment vendue et aucun paiement n'est effectué.",
ml_editeur_t:"Qui a fait ce site ?",ml_editeur:"Le site a été conçu par une classe française (design, pages, programmation) et une classe allemande (base de données). Leurs noms figurent dans le générique, en bas de chaque page.",
ml_donnees_t:"Vos données",ml_donnees:"Ce site n'enregistre vos informations sur aucun serveur : votre compte, vos réservations et votre choix de langue restent uniquement dans ce navigateur. Seules les polices de caractères sont chargées depuis les serveurs de Google Fonts. Vous pouvez tout effacer à tout moment.",
ml_effacer:"Effacer mes données de ce navigateur",ml_efface:"Vos données ont été effacées de ce navigateur.",
ml_credits_t:"Crédits",ml_credits:"Polices Bodoni Moda et Schibsted Grotesk (Google Fonts, licence SIL Open Font License). Affiches : affiches typographiques créées pour le site à partir du titre, de la réalisation et de l'année, sans aucune image protégée. Résumés des films : écrits pour le site.",
ml_heberg_t:"Hébergement",ml_heberg:"Le site n'est pas encore publié sur Internet. L'hébergeur sera indiqué ici au moment de la mise en ligne.",
admin:"Administration",adm_sub:"Gérez les films, les séances, les prix et le contenu du site.",adm_demo:"Démonstration : les modifications sont enregistrées seulement dans ce navigateur. Avec la base de données, elles seront visibles par tout le monde et cette page sera protégée par un mot de passe.",
adm_films:"Films à l'affiche",adm_bientot:"Prochainement",adm_site:"Tarifs et site",adm_resa:"Réservations",adm_msg:"Messages",
adm_ajouter_film:"Ajouter un film",adm_ajouter_bientot:"Ajouter un film à venir",adm_modifier:"Modifier",adm_supprimer:"Supprimer",adm_enregistrer:"Enregistrer",adm_annuler:"Annuler",
adm_nouveau_film:"Nouveau film",adm_modif_film:"Modifier « {t} »",adm_aucun_film:"Aucun film pour l'instant.",
adm_titre:"Titre",adm_annee:"Année de sortie",adm_genre:"Genre",adm_duree:"Durée (minutes)",adm_age:"Âge conseillé",adm_pays:"Pays",adm_salle:"Salle",adm_real:"Réalisation",adm_avec:"Acteurs principaux",
adm_syn_fr:"Résumé en français",adm_syn_de:"Résumé en allemand",adm_couleurs:"Couleurs de l'affiche",adm_fond:"Fond",adm_texte:"Texte",adm_apercu:"Aperçu de l'affiche",
adm_horaires:"Horaires",adm_heure:"Heure",adm_ajout_horaire:"Ajouter un horaire",adm_suppr_horaire:"Supprimer cet horaire",adm_jours:"Jours de projection",adm_sortie:"Date de sortie",
pays_fr:"France",pays_de:"Allemagne",pays_autre:"Autre pays",
err_titre:"Indiquez le titre.",err_duree:"Indiquez une durée entre 1 et 400 minutes.",err_annee:"Indiquez une année entre 1890 et 2100.",err_real:"Indiquez qui a réalisé le film.",
err_syn:"Le résumé doit exister en français et en allemand.",err_horaires:"Ajoutez au moins un horaire.",err_heure:"Chaque séance doit commencer après 10:00 et finir avant 00:30.",
err_jours:"Cochez au moins un jour de projection.",err_sortie:"Indiquez la date de sortie.",err_prix:"Indiquez un prix entre 0 et 50 €.",
adm_conflit:"Conflit dans la salle {n} : « {a} » à {h1} et « {b} » à {h2} se chevauchent.",
adm_enregistre:"« {t} » a été enregistré.",adm_supprime:"« {t} » a été supprimé.",adm_confirm_suppr:"Supprimer « {t} » ?",adm_confirm_resa:"Les réservations de ce film seront aussi annulées.",
adm_a_laffiche:"Mettre à l'affiche",adm_mis_affiche:"« {t} » est maintenant à l'affiche. Choisissez sa salle et ses horaires.",
adm_tarifs:"Tarifs (en euros)",adm_fa:"Ciné franco-allemand",adm_fa_aide:"Les deux films mis en avant sur la page d'accueil.",adm_fa_fr:"Film français",adm_fa_de:"Film allemand",adm_aucun:"Aucun",
adm_generique:"Générique de fin",adm_cl_fr:"Classe française (classe, lycée, ville)",adm_cl_de:"Classe allemande (Klasse, Gymnasium, Stadt)",adm_site_ok:"Les réglages du site ont été enregistrés.",
adm_reset:"Remettre les données d'exemple",adm_reset_aide:"Remet les films, les prix et les réglages d'exemple. Les réservations et les messages ne sont pas touchés.",
adm_reset_confirm:"Remettre tous les films, prix et réglages d'exemple ? Vos modifications seront perdues.",adm_reset_ok:"Les données d'exemple ont été remises.",
adm_aucune_resa:"Aucune réservation pour l'instant.",adm_film_suppr:"(film supprimé)",adm_aucun_msg:"Aucun message pour l'instant.",adm_msg_suppr:"Supprimer ce message",
adm_seances_n:"{n} séances par jour",adm_seance_1:"1 séance par jour",adm_tous_jours:"tous les jours",g_musical:"Comédie musicale",film_autre:"Film étranger"
},
de:{
menu:"Menü",nav_prog:"Programm",nav_next:"Demnächst",nav_tarifs:"Preise",nav_infos:"Praktische Infos",nav_compte:"Mein Konto",
aff1:"Jetzt im Kino",aff2:"diese Woche",aff_sub:"Wählen Sie einen Film, um die Vorstellungen zu sehen und zu reservieren. Fahren Sie mit der Maus darüber, um die Liste anzuhalten.",
pause:"Laufband anhalten",reprendre:"Laufband fortsetzen",tout_prog:"Ganzes Programm",
next_at:"Nächste Vorstellung um {t}",next_tomorrow:"Nächste Vorstellung morgen",
auj_titre:"Die Vorstellungen von heute",prog_sub:"Tippen Sie auf eine Vorstellung, um Plätze zu reservieren.",
genre:"Genre",tous_films:"Alle Filme",version:"Fassung",v_toutes:"Alle Fassungen",
vf:"Frz.",vo:"OmU",vf_long:"Französische Fassung",vo_long:"Originalfassung mit Untertiteln (OmU)",passe:"Vorstellung hat schon begonnen",fin_a:"Ende {t}",
auj:"Heute",demain:"Morgen",vue_grille:"Zeitplan",vue_liste:"Liste",aucun:"Kein Film entspricht diesen Filtern.",
fa_titre:"Deutsch-französisches Kino",fa_txt:"Jeden Monat wählen unsere beiden Klassen einen französischen und einen deutschen Film aus. Sie laufen in der Originalfassung mit Untertiteln in der anderen Sprache.",
fa_lien:"Zu den Vorstellungen",cote_fr:"Französische Seite",cote_de:"Deutsche Seite",
tarifs:"Preise",t_plein:"Normalpreis",t_reduit:"Studierende und unter 18",t_enfant:"Kinder unter 14",prix_note:"Gleiche Preise für alle Vorstellungen, an jedem Tag der Woche.",
prochainement:"Demnächst",sortie:"Ab {d} im Kino & Co",prevenir:"Zum Kinostart benachrichtigen",prevenu:"Sie werden benachrichtigt",prochain_sub:"Filme, die bald in unseren Sälen laufen.",
par:"Ein Film von",avec:"Mit",bande:"Trailer ansehen",trailer_ph:"Hier erscheint der Trailer.",fermer:"Schließen",seances:"Vorstellungen",salle_n:"Saal {n}",
retour_prog:"Zurück zum Programm",pas_seance:"An diesem Tag keine Vorstellung.",film_inconnu:"Diesen Film gibt es nicht.",
e_seance:"Vorstellung",e_places:"Plätze",e_paiement:"Bezahlung",e_billet:"Ticket",
choisir:"Wählen Sie Ihre Plätze",places_aide:"Die besten Plätze sind in der Mitte, Reihen D bis F. Höchstens 8 Plätze.",ecran:"Leinwand",
libre:"Frei",vos_places:"Ihre Plätze",reservee:"Bereits reserviert",
s_libre:"Platz {s}, frei",s_choisie:"Platz {s}, gewählt",s_prise:"Platz {s}, bereits reserviert",
votre_billet:"Ihr Ticket",salle:"Saal",rang:"Reihe",places:"Plätze",aucune_place:"Noch keine Plätze gewählt",
total:"Gesamt",repartir:"Verteilen Sie Ihre {n} Plätze auf die Tarife.",max:"Höchstens 8 Plätze pro Reservierung.",
continuer:"Weiter zur Bezahlung",changer:"Vorstellung ändern",justif:"Nachweis am Eingang",
retirer:"Ein Ticket entfernen",ajouter:"Ein Ticket hinzufügen",seance_inconnue:"Diese Vorstellung gibt es nicht oder sie ist schon vorbei.",
paiement:"Bezahlung",nom:"Vor- und Nachname",email:"E-Mail-Adresse",email_aide:"Ihr Ticket wird an diese Adresse geschickt.",carte:"Kartennummer",exp:"Ablaufdatum (MM/JJ)",cvc:"Sicherheitscode",
demo_paiement:"Demo: Es wird keine echte Zahlung durchgeführt. Geben Sie zum Beispiel 4242 4242 4242 4242 ein.",payer:"{x} bezahlen",
err_nom:"Bitte geben Sie Ihren Namen an.",err_email:"Bitte geben Sie eine gültige E-Mail-Adresse an.",err_carte:"Die Kartennummer muss 16 Ziffern haben.",err_exp:"Erwartetes Format: MM/JJ.",err_cvc:"Der Code hat 3 Ziffern.",
pas_resa:"Keine laufende Reservierung.",retour_places:"Plätze ändern",recap:"Übersicht",
c_reserve:"Reserviert!",c_txt:"Zeigen Sie dieses Ticket am Eingang des Saals. Eine Kopie wurde an {e} geschickt.",code:"Reservierungscode",imprimer:"Ticket drucken",mes_resa:"Meine Reservierungen",billet_inconnu:"Ticket nicht gefunden.",
connexion:"Anmelden",inscription:"Konto erstellen",mdp:"Passwort",se_connecter:"Anmelden",creer:"Konto erstellen",bonjour:"Hallo {n}",deconnexion:"Abmelden",
liste_resa:"Meine Reservierungen",aucune_resa:"Sie haben noch keine Reservierung.",annuler_resa:"Reservierung stornieren",annulee:"Reservierung storniert: Die Plätze sind wieder frei.",
demo_compte:"Demo: Konto und Reservierungen werden nur in diesem Browser gespeichert.",voir_billet:"Ticket ansehen",compte_sub:"Hier finden Sie Ihre Tickets und verwalten Ihre Reservierungen.",
infos:"Praktische Infos",adresse:"Adresse",horaires:"Öffnungszeiten",horaires_txt:"Die Kasse öffnet 30 Minuten vor der ersten Vorstellung und schließt nach der letzten.",acces:"Anfahrt",acces_txt:"Straßenbahn D, Haltestelle Port du Rhin, dann 5 Minuten zu Fuß. Von Kehl aus mit derselben Linie Richtung Straßburg.",
access:"Barrierefreiheit",access_txt:"Jeder Saal hat zwei Rollstuhlplätze in der letzten Reihe (H), links und rechts. Sie können sie bei der Reservierung direkt im Saalplan auswählen.",
ecrire:"Schreiben Sie uns",message:"Nachricht",envoyer:"Nachricht senden",envoye:"Danke, Ihre Nachricht wurde gesendet.",
credits_intro:"Eine Website, entworfen und gebaut von",c_design:"Konzept und Design",c_db:"Datenbank",c_trad:"Übersetzung",c_trad_v:"Beide Klassen gemeinsam",c_data:"Plakate",c_data_v:"Typografische Plakate, für die Website gestaltet",
contact:"Kontakt",acces_horaires:"Anfahrt und Öffnungszeiten",mentions:"Impressum",introuvable:"Diese Seite gibt es nicht.",accueil:"Zur Startseite",
g_drame:"Drama",g_sf:"Science-Fiction",g_comdram:"Tragikomödie",g_comedie:"Komödie",g_thriller:"Thriller",g_horreur:"Horror",g_animation:"Animation",g_aventure:"Abenteuer",
a_tp:"Ohne Altersbeschränkung",a_16:"Ab 16 Jahren",a_6:"Ab 6 Jahren",a_12:"Ab 12 Jahren",film_fr:"Französischer Film",film_de:"Deutscher Film",
aller_contenu:"Zum Inhalt springen",nav_aria:"Hauptnavigation",next_day:"Nächste Vorstellung am {d}",place_1:"{n} Platz",place_n:"{n} Plätze",
repartir_1:"Wählen Sie einen Tarif für Ihren Platz.",err_exp_passe:"Diese Karte ist abgelaufen.",err_msg:"Bitte schreiben Sie Ihre Nachricht.",err_mdp:"Das Passwort muss mindestens 6 Zeichen haben.",
conflit:"Einige Ihrer Plätze wurden gerade von jemand anderem reserviert. Bitte wählen Sie andere.",
garde_info:"Ihre Plätze werden 10 Minuten für Sie reserviert.",garde_reste:"Ihre Plätze sind noch {t} für Sie reserviert",expire:"Die Zeit ist abgelaufen: Ihre Plätze wurden freigegeben. Bitte wählen Sie sie erneut.",
pmr_libre:"Rollstuhlplatz {s}, frei",pmr_choisie:"Rollstuhlplatz {s}, gewählt",pmr_prise:"Rollstuhlplatz {s}, bereits reserviert",pmr_legende:"Rollstuhlplatz",
ml_fictif_t:"Ein erfundenes Kino",ml_fictif:"Kino & Co gibt es nicht wirklich: Diese Website ist im Rahmen eines deutsch-französischen Schulprojekts entstanden. Vorstellungen, Preise und Adresse sind Beispiele; die Filme gibt es wirklich. Es werden keine echten Plätze verkauft und keine Zahlungen ausgeführt.",
ml_editeur_t:"Wer hat diese Website gemacht?",ml_editeur:"Die Website wurde von einer französischen Klasse (Design, Seiten, Programmierung) und einer deutschen Klasse (Datenbank) entwickelt. Ihre Namen stehen im Abspann unten auf jeder Seite.",
ml_donnees_t:"Ihre Daten",ml_donnees:"Diese Website speichert Ihre Angaben auf keinem Server: Ihr Konto, Ihre Reservierungen und Ihre Sprachwahl bleiben nur in diesem Browser. Nur die Schriftarten werden von den Servern von Google Fonts geladen. Sie können alles jederzeit löschen.",
ml_effacer:"Meine Daten in diesem Browser löschen",ml_efface:"Ihre Daten wurden aus diesem Browser gelöscht.",
ml_credits_t:"Quellen",ml_credits:"Schriften Bodoni Moda und Schibsted Grotesk (Google Fonts, Lizenz SIL Open Font License). Plakate: typografische Plakate, für die Website aus Titel, Regie und Jahr gestaltet, ohne geschützte Bilder. Filmbeschreibungen: für die Website geschrieben.",
ml_heberg_t:"Hosting",ml_heberg:"Die Website ist noch nicht im Internet veröffentlicht. Der Hosting-Anbieter wird hier angegeben, sobald sie online ist.",
admin:"Verwaltung",adm_sub:"Filme, Vorstellungen, Preise und Inhalte der Website verwalten.",adm_demo:"Demo: Änderungen werden nur in diesem Browser gespeichert. Mit der Datenbank werden sie für alle sichtbar, und diese Seite wird durch ein Passwort geschützt.",
adm_films:"Aktuelle Filme",adm_bientot:"Demnächst",adm_site:"Preise und Website",adm_resa:"Reservierungen",adm_msg:"Nachrichten",
adm_ajouter_film:"Film hinzufügen",adm_ajouter_bientot:"Kommenden Film hinzufügen",adm_modifier:"Bearbeiten",adm_supprimer:"Löschen",adm_enregistrer:"Speichern",adm_annuler:"Abbrechen",
adm_nouveau_film:"Neuer Film",adm_modif_film:"„{t}“ bearbeiten",adm_aucun_film:"Noch keine Filme.",
adm_titre:"Titel",adm_annee:"Erscheinungsjahr",adm_genre:"Genre",adm_duree:"Länge (Minuten)",adm_age:"Altersempfehlung",adm_pays:"Land",adm_salle:"Saal",adm_real:"Regie",adm_avec:"Hauptdarsteller",
adm_syn_fr:"Inhalt auf Französisch",adm_syn_de:"Inhalt auf Deutsch",adm_couleurs:"Farben des Plakats",adm_fond:"Hintergrund",adm_texte:"Schrift",adm_apercu:"Vorschau des Plakats",
adm_horaires:"Uhrzeiten",adm_heure:"Uhrzeit",adm_ajout_horaire:"Uhrzeit hinzufügen",adm_suppr_horaire:"Diese Uhrzeit löschen",adm_jours:"Spieltage",adm_sortie:"Kinostart",
pays_fr:"Frankreich",pays_de:"Deutschland",pays_autre:"Anderes Land",
err_titre:"Bitte geben Sie den Titel an.",err_duree:"Bitte geben Sie eine Länge zwischen 1 und 400 Minuten an.",err_annee:"Bitte geben Sie ein Jahr zwischen 1890 und 2100 an.",err_real:"Bitte geben Sie die Regie an.",
err_syn:"Der Inhalt muss auf Französisch und auf Deutsch vorhanden sein.",err_horaires:"Bitte fügen Sie mindestens eine Uhrzeit hinzu.",err_heure:"Jede Vorstellung muss nach 10:00 Uhr beginnen und vor 0:30 Uhr enden.",
err_jours:"Bitte wählen Sie mindestens einen Spieltag.",err_sortie:"Bitte geben Sie den Kinostart an.",err_prix:"Bitte geben Sie einen Preis zwischen 0 und 50 € an.",
adm_conflit:"Überschneidung in Saal {n}: „{a}“ um {h1} und „{b}“ um {h2} überschneiden sich.",
adm_enregistre:"„{t}“ wurde gespeichert.",adm_supprime:"„{t}“ wurde gelöscht.",adm_confirm_suppr:"„{t}“ löschen?",adm_confirm_resa:"Die Reservierungen für diesen Film werden ebenfalls storniert.",
adm_a_laffiche:"Ins Programm nehmen",adm_mis_affiche:"„{t}“ läuft jetzt. Wählen Sie Saal und Uhrzeiten.",
adm_tarifs:"Preise (in Euro)",adm_fa:"Deutsch-französisches Kino",adm_fa_aide:"Die beiden Filme, die auf der Startseite vorgestellt werden.",adm_fa_fr:"Französischer Film",adm_fa_de:"Deutscher Film",adm_aucun:"Keiner",
adm_generique:"Abspann",adm_cl_fr:"Französische Klasse (classe, lycée, ville)",adm_cl_de:"Deutsche Klasse (Klasse, Gymnasium, Stadt)",adm_site_ok:"Die Einstellungen wurden gespeichert.",
adm_reset:"Beispieldaten wiederherstellen",adm_reset_aide:"Stellt die Beispielfilme, Preise und Einstellungen wieder her. Reservierungen und Nachrichten bleiben erhalten.",
adm_reset_confirm:"Alle Beispielfilme, Preise und Einstellungen wiederherstellen? Ihre Änderungen gehen verloren.",adm_reset_ok:"Die Beispieldaten wurden wiederhergestellt.",
adm_aucune_resa:"Noch keine Reservierungen.",adm_film_suppr:"(gelöschter Film)",adm_aucun_msg:"Noch keine Nachrichten.",adm_msg_suppr:"Nachricht löschen",
adm_seances_n:"{n} Vorstellungen pro Tag",adm_seance_1:"1 Vorstellung pro Tag",adm_tous_jours:"jeden Tag",g_musical:"Musical",film_autre:"Ausländischer Film"
}};
/* t("cle") renvoie le texte dans la langue actuelle (le français si la traduction manque).
   Les {variables} sont remplacées : t("salle_n", {n:3}) donne « Salle 3 ». */
function t(k, vars){ let s = (T[lang] && T[lang][k]) || T.fr[k] || k; if (vars) for (const v in vars) s = s.split("{"+v+"}").join(vars[v]); return s; }
/* Met en minuscule seulement en français (en allemand les noms gardent leur majuscule : « Saal 3 ») */
const minus = s => lang==="de" ? s : s.toLowerCase();
/* « 1 place » / « 3 places » (et « 1 Platz » / « 3 Plätze » en allemand) */
const nbPlaces = n => t(n===1 ? "place_1" : "place_n", {n});

/* ---------- Données (exemples, à remplacer par la base de données) ---------- */
/* Genres possibles (le texte de chaque genre est dans T : g_drame, g_comedie...) */
const GENRES = ["drame","comedie","comdram","thriller","sf","horreur","animation","aventure","musical"];

/* Données d'exemple : de vrais films. Les résumés sont écrits pour le site (les résumés officiels sont protégés).
   Pour chaque film : titre, année, genre, durée (minutes), âge (tp = tous publics, 6, 12, 16), pays (fr, de ou autre),
   salle (1 à 4), couleurs de l'affiche (bg = fond, fg = texte), réalisation, acteurs, horaires [heure, version],
   jours de projection (0 = dimanche, 1 = lundi... 6 = samedi ; null = tous les jours) et résumé (syn) en FR et DE.
   Tout cela peut être modifié dans la page admin (#/admin). */
function donneesExemple(){
  return {
    prix: { plein: 11.5, reduit: 8.5, enfant: 6 },
    films: [
      {id:"amelie",titre:"Le Fabuleux Destin d'Amélie Poulain",annee:2001,genre:"comedie",duree:122,age:"tp",pays:"fr",salle:3,bg:"#7A1E22",fg:"#F3D9A4",
       real:"Jean-Pierre Jeunet",avec:"Audrey Tautou, Mathieu Kassovitz, Rufus",seances:[["14:00","VF"],["19:00","VO"]],jours:null,
       syn:{fr:"À Montmartre, une jeune serveuse timide décide d'arranger en secret la vie des gens qui l'entourent, au risque d'oublier la sienne.",
            de:"In Montmartre beschließt eine schüchterne junge Kellnerin, heimlich das Leben der Menschen um sie herum zu verbessern, und vergisst dabei fast ihr eigenes."}},
      {id:"westen",titre:"Im Westen nichts Neues",annee:2022,genre:"drame",duree:148,age:"16",pays:"de",salle:3,bg:"#3B3F33",fg:"#E8E2D0",
       real:"Edward Berger",avec:"Felix Kammerer, Albrecht Schuch, Daniel Brühl",seances:[["16:20","VO"],["21:15","VO"]],jours:[0,1,2,4,5,6],
       syn:{fr:"1917. Paul, dix-sept ans, s'engage avec enthousiasme dans l'armée allemande et découvre l'horreur des tranchées du front de l'Ouest.",
            de:"1917. Der siebzehnjährige Paul meldet sich begeistert zur deutschen Armee und erlebt an der Westfront den Schrecken der Schützengräben."}},
      {id:"intouchables",titre:"Intouchables",annee:2011,genre:"comdram",duree:112,age:"tp",pays:"fr",salle:1,bg:"#1D2A3A",fg:"#F1EDE4",
       real:"Olivier Nakache, Éric Toledano",avec:"François Cluzet, Omar Sy, Anne Le Ny",seances:[["14:00","VF"],["18:45","VF"]],jours:null,
       syn:{fr:"Un riche aristocrate devenu tétraplégique engage comme aide à domicile un jeune homme de banlieue que rien ne préparait à ce travail.",
            de:"Ein reicher Aristokrat, der vom Hals abwärts gelähmt ist, stellt einen jungen Mann aus der Vorstadt als Pfleger ein, der für diese Arbeit eigentlich gar nicht vorgesehen war."}},
      {id:"anatomie",titre:"Anatomie d'une chute",annee:2023,genre:"thriller",duree:151,age:"12",pays:"fr",salle:1,bg:"#D9D2C5",fg:"#1A1714",
       real:"Justine Triet",avec:"Sandra Hüller, Swann Arlaud, Milo Machado Graner",seances:[["16:05","VO"],["20:50","VF"]],jours:[1,2,3,4,5,6],
       syn:{fr:"Un homme est retrouvé mort au pied de son chalet. Sa femme, une écrivaine allemande, est accusée. Leur fils malvoyant est le seul témoin.",
            de:"Ein Mann liegt tot vor seinem Chalet. Seine Frau, eine deutsche Schriftstellerin, wird angeklagt. Ihr sehbehinderter Sohn ist der einzige Zeuge."}},
      {id:"lenin",titre:"Good Bye, Lenin!",annee:2003,genre:"comdram",duree:121,age:"tp",pays:"de",salle:2,bg:"#B23A2E",fg:"#F6EAD7",
       real:"Wolfgang Becker",avec:"Daniel Brühl, Katrin Saß, Chulpan Khamatova",seances:[["16:10","VO"],["19:30","VF"]],jours:null,
       syn:{fr:"Berlin-Est, 1990. Pour protéger sa mère qui sort du coma, Alex lui cache la chute du Mur et recrée dans leur appartement une RDA qui n'existe plus.",
            de:"Ost-Berlin, 1990. Um seine Mutter nach dem Koma zu schonen, verheimlicht Alex ihr den Mauerfall und lässt in ihrer Wohnung die DDR weiterleben."}},
      {id:"courgette",titre:"Ma vie de Courgette",annee:2016,genre:"animation",duree:66,age:"6",pays:"fr",salle:2,bg:"#2F6B8F",fg:"#FCE7B2",
       real:"Claude Barras",avec:"Les voix de Gaspard Schlatter et Sixtine Murat",seances:[["10:30","VF"],["13:45","VF"]],jours:[0,3,6],
       syn:{fr:"Après la mort de sa mère, un garçon de neuf ans surnommé Courgette arrive dans un foyer, où il se fait des amis pour la première fois.",
            de:"Nach dem Tod seiner Mutter kommt ein neunjähriger Junge, den alle Zucchini nennen, in ein Kinderheim und findet dort zum ersten Mal Freunde."}},
      {id:"autres",titre:"Das Leben der Anderen",annee:2006,genre:"drame",duree:137,age:"12",pays:"de",salle:4,bg:"#2B2F36",fg:"#E6E1D6",
       real:"Florian Henckel von Donnersmarck",avec:"Ulrich Mühe, Martina Gedeck, Sebastian Koch",seances:[["14:15","VO"],["19:00","VO"]],jours:null,
       syn:{fr:"Berlin-Est, 1984. Un officier de la Stasi chargé d'espionner un couple d'artistes finit par être touché par la vie qu'il surveille.",
            de:"Ost-Berlin, 1984. Ein Stasi-Offizier soll ein Künstlerpaar bespitzeln und wird von dem Leben, das er überwacht, immer mehr berührt."}},
      {id:"lola",titre:"Lola rennt",annee:1998,genre:"thriller",duree:81,age:"12",pays:"de",salle:4,bg:"#D4322C",fg:"#141212",
       real:"Tom Tykwer",avec:"Franka Potente, Moritz Bleibtreu",seances:[["17:00","VO"],["21:45","VO"]],jours:[3,5,6],
       syn:{fr:"Lola a vingt minutes pour trouver 100 000 marks et sauver son petit ami. Le film rejoue trois fois la même course à travers Berlin.",
            de:"Lola hat zwanzig Minuten, um 100.000 Mark aufzutreiben und ihren Freund zu retten. Der Film erzählt denselben Lauf durch Berlin dreimal."}}
    ],
    /* Prochainement : ressorties de classiques. « dans » = nombre de jours avant la sortie (transformé en date AAAAMMJJ) */
    bientot: [
      {id:"parapluies",titre:"Les Parapluies de Cherbourg",annee:1964,genre:"musical",duree:91,age:"tp",pays:"fr",bg:"#F0B7C0",fg:"#1E2A5A",
       real:"Jacques Demy",avec:"Catherine Deneuve, Nino Castelnuovo",dans:5,
       syn:{fr:"À Cherbourg, Geneviève et Guy s'aiment, mais la guerre d'Algérie les sépare. Un film entièrement chanté, aux couleurs éclatantes.",
            de:"In Cherbourg lieben sich Geneviève und Guy, doch der Algerienkrieg trennt sie. Ein Film, in dem jedes Wort gesungen wird, in leuchtenden Farben."}},
      {id:"himmel",titre:"Der Himmel über Berlin",annee:1987,genre:"drame",duree:128,age:"tp",pays:"de",bg:"#C9C6BF",fg:"#18181A",
       real:"Wim Wenders",avec:"Bruno Ganz, Solveig Dommartin, Otto Sander",dans:12,
       syn:{fr:"Deux anges veillent sur Berlin et écoutent les pensées des habitants. L'un d'eux tombe amoureux d'une trapéziste et rêve de devenir humain.",
            de:"Zwei Engel wachen über Berlin und hören die Gedanken der Menschen. Einer verliebt sich in eine Trapezkünstlerin und möchte Mensch werden."}},
      {id:"metropolis",titre:"Metropolis",annee:1927,genre:"sf",duree:148,age:"tp",pays:"de",bg:"#1B1B1B",fg:"#D9B45A",
       real:"Fritz Lang",avec:"Brigitte Helm, Gustav Fröhlich, Alfred Abel",dans:19,
       syn:{fr:"Dans une ville du futur, les riches vivent dans les tours et les ouvriers sous terre. Le fils du maître de la ville découvre ce monde caché.",
            de:"In einer Stadt der Zukunft leben die Reichen in Türmen und die Arbeiter unter der Erde. Der Sohn des Herrschers entdeckt diese verborgene Welt."}}
    ].map(f => { const x = Object.assign({}, f, { sortie: ymd(addDays(today0(), f.dans)) }); delete x.dans; return x; }),
    /* Les deux films mis en avant dans « Ciné franco-allemand » (identifiants) */
    fa: { fr: "amelie", de: "lenin" },
    /* Noms des classes dans le générique de fin (à remplir dans la page admin) */
    credits: { fr: "[Classe], [Lycée], [Ville]", de: "[Klasse], [Gymnasium], [Stadt]" }
  };
}

/* Les données utilisées par le site. Ce sont toujours les mêmes tableaux et objets : on change leur contenu
   (au chargement, ou depuis la page admin) sans les remplacer, pour que tout le code continue de les voir. */
const FILMS = [], BIENTOT = [], PRIX = {}, SITE = {};
/* Charge les données enregistrées par la page admin (clé « kino:donnees »), sinon les données d'exemple */
function chargerDonnees(){
  const d = store.get("donnees", null);
  const src = (d && Array.isArray(d.films) && Array.isArray(d.bientot) && d.prix) ? d : donneesExemple();
  FILMS.splice(0, FILMS.length, ...src.films);
  BIENTOT.splice(0, BIENTOT.length, ...src.bientot);
  Object.assign(PRIX, src.prix);
  SITE.fa = src.fa || { fr:"", de:"" };
  SITE.credits = src.credits || { fr:"", de:"" };
}
/* Enregistre toutes les données dans le navigateur (plus tard : envoi au serveur) */
function sauverDonnees(){ store.set("donnees", { films:FILMS, bientot:BIENTOT, prix:PRIX, fa:SITE.fa, credits:SITE.credits }); }
chargerDonnees();
/* Petites fonctions pour retrouver un film et afficher genre, âge, durée, version */
const film = id => FILMS.find(f => f.id === id);
const genreTxt = g => t("g_"+g);
const ageTxt = a => t("a_"+a);
const dureeTxt = d => Math.floor(d/60)+" h "+pad(d%60);
const verTxt = v => v==="VO" ? t("vo") : t("vf");

/* Un film passe les jours choisis dans l'admin (f.jours : 0 = dimanche... 6 = samedi), ou tous les jours */
function projete(f, jour){ return !f.jours || !f.jours.length || f.jours.includes(jour.getDay()); }
/* Liste des séances d'un film pour un jour donné.
   Identifiant d'une séance : <idFilm>_<AAAAMMJJ>_<HHMM>, ex. amelie_20261207_1900 */
function seancesDu(f, jour){
  if (!projete(f, jour)) return [];
  return f.seances.map(([h,v]) => ({ id: f.id+"_"+ymd(jour)+"_"+h.replace(":",""), film:f, jour, heure:h, version:v }));
}
/* Vrai si la séance a déjà commencé */
function estPassee(s){ const d = new Date(s.jour); d.setHours(...s.heure.split(":").map(Number)); return d < new Date(); }
/* Retrouve une séance à partir de son identifiant (lu dans l'adresse de la page) */
function seanceParId(id){
  const m = /^([a-z]+)_(\d{8})_(\d{4})$/.exec(id||""); if (!m) return null;
  const f = film(m[1]); if (!f) return null;
  const heure = m[3].slice(0,2)+":"+m[3].slice(2);
  const jour = parseYmd(m[2]);
  return seancesDu(f, jour).find(s => s.heure === heure) || null;
}
/* Texte « Prochaine séance à 20:45 » ou « Prochaine séance demain » */
function prochaineSeance(f){
  /* On regarde aujourd'hui, puis les jours suivants, jusqu'à trouver une séance pas encore commencée */
  for (let i=0;i<7;i++){
    const j = addDays(today0(), i), s = seancesDu(f, j).find(x => !estPassee(x));
    if (!s) continue;
    if (i===0) return t("next_at",{t:s.heure});
    if (i===1) return t("next_tomorrow");
    return t("next_day",{d:dateLongue(j)});
  }
  return "";
}
/* Les 7 prochains jours (aujourd'hui compris) et leur nom pour les onglets */
function jours(){ const j = today0(); return Array.from({length:7}, (_, i) => addDays(j, i)); }
function jourTxt(d, i){
  if (i===0) return t("auj"); if (i===1) return t("demain");
  return new Intl.DateTimeFormat(lang==="de"?"de-DE":"fr-FR",{weekday:"short",day:"numeric"}).format(d);
}
function dateLongue(d){ return new Intl.DateTimeFormat(lang==="de"?"de-DE":"fr-FR",{weekday:"long",day:"numeric",month:"long"}).format(d); }

/* Places déjà prises : exemple aléatoire + vraies réservations du navigateur */
/* Salle : 8 rangs (A à H) de 12 places */
const RANGS = "ABCDEFGH".split(""); const NUM = 12;
/* Emplacements pour fauteuil roulant : dernier rang, aux deux bouts */
const PMR = ["H1","H12"];
function reservations(){ const r = store.get("reservations", []); return Array.isArray(r) ? r : []; }
/* Places occupées d'une séance. Plus tard, cette fonction demandera la liste à la base de données. */
function placesPrises(seanceId){
  const r = rng(hash(seanceId)); const pris = new Set();
  RANGS.forEach(l => { for (let n=1;n<=NUM;n++){ if (r() < 0.22) pris.add(l+n); } });
  reservations().filter(x => x.seance === seanceId).forEach(x => x.places.forEach(p => pris.add(p)));
  return pris;
}


/* ---------- Dessins ---------- */
/* Coupe un titre en lignes d'environ « max » caractères, sans couper les mots */
function couperTitre(titre, max){
  const l = []; let cur = "";
  for (const m of String(titre).split(/\s+/).filter(Boolean)){
    if (cur && (cur+" "+m).length > max){ l.push(cur); cur = m; } else cur = cur ? cur+" "+m : m;
  }
  if (cur) l.push(cur);
  return l.length ? l : [""];
}
/* Titre de page : première moitié droite, seconde moitié en italique (« Das Leben <i>der Anderen</i> ») */
function titreHtml(f){
  const m = String(f.titre).split(/\s+/), n = Math.max(1, Math.floor(m.length/2));
  return m.length < 2 ? esc(f.titre) : esc(m.slice(0,n).join(" "))+' <span class="italique">'+esc(m.slice(n).join(" "))+'</span>';
}
/* Affiche typographique d'un film, dessinée en SVG : aucune image, seulement le titre, la réalisation et l'année,
   dans les couleurs choisies pour le film (bg = fond, fg = texte). Trois mises en page selon le film,
   pour que les affiches ne se ressemblent pas toutes.
   w = largeur (ex. "210px") ; avecTitre = false pour les petites vignettes (seulement l'initiale) ;
   label = description pour les lecteurs d'écran. */
function affiche(f, w, avecTitre=true, label=true){
  const fg = esc(f.fg), serif = 'font-family="Bodoni Moda, serif"', sans = 'font-family="Schibsted Grotesk, sans-serif"';
  const aria = label ? 'role="img" aria-label="'+esc((lang==="de"?"Plakat: ":"Affiche : ")+f.titre)+'"' : 'aria-hidden="true"';
  const initiale = esc((String(f.titre).trim()[0] || "").toUpperCase());
  /* Un texte qui risque de dépasser (largeur estimée) est resserré pour tenir dans la largeur max */
  const serre = (texte, taille, facteur, max) => texte.length*taille*facteur > max ? ' textLength="'+max+'" lengthAdjust="spacingAndGlyphs"' : '';
  let corps;
  if (!avecTitre){
    corps = '<text x="100" y="205" text-anchor="middle" '+serif+' font-weight="800" font-size="170" fill="'+fg+'">'+initiale+'</text>';
  } else {
    const l = couperTitre(f.titre, 11), long = Math.max(1, ...l.map(x => x.length));
    const fs = Math.max(18, Math.min(44, Math.floor(168/(long*0.58)))), lh = Math.round(fs*1.02);
    const real = esc(String(f.real || "").toUpperCase()), annee = f.annee ? esc(String(f.annee)) : "";
    /* Ligne du haut : réalisation (et l'année à droite si demandé) */
    const haut = avecAnnee => '<text x="16" y="28" '+sans+' font-size="8.5" font-weight="600" letter-spacing="1.2" fill="'+fg+'" opacity=".85"'+serre(real, 8.5, 0.78, avecAnnee && annee ? 130 : 168)+'>'+real+'</text>'+
      (avecAnnee && annee ? '<text x="184" y="28" text-anchor="end" '+sans+' font-size="8.5" font-weight="600" fill="'+fg+'" opacity=".85">'+annee+'</text>' : '');
    const lignes = (x, y0, ancre) => l.map((s, i) => '<text x="'+x+'" y="'+(y0+i*lh)+'"'+(ancre ? ' text-anchor="'+ancre+'"' : '')+' '+serif+' font-weight="700" font-size="'+fs+'" fill="'+fg+'" letter-spacing="-.5"'+serre(s, fs, 0.58, 168)+'>'+esc(s)+'</text>').join("");
    const v = hash(String(f.id)) % 3;
    if (v === 0){
      /* Mise en page 1 : titre en bas, grande initiale pâle en haut à droite */
      corps = '<text x="196" y="190" text-anchor="end" '+serif+' font-weight="800" font-style="italic" font-size="210" fill="'+fg+'" opacity=".12">'+initiale+'</text>'+
        haut(true)+lignes(16, 300-26-(l.length-1)*lh);
    } else if (v === 1){
      /* Mise en page 2 : titre en haut sous un filet, bandeau en bas avec l'année en grand */
      corps = haut(false)+'<rect x="16" y="40" width="168" height="1.2" fill="'+fg+'" opacity=".5"/>'+lignes(16, 52+fs)+
        '<rect y="226" width="200" height="74" fill="'+fg+'" opacity=".14"/>'+
        (annee ? '<text x="16" y="284" '+serif+' font-style="italic" font-weight="500" font-size="46" fill="'+fg+'">'+annee+'</text>' : '');
    } else {
      /* Mise en page 3 : titre centré entre deux filets */
      const hTot = (l.length-1)*lh, y0 = Math.round(158 - hTot/2 + fs*0.32);
      corps = haut(true)+'<rect x="40" y="'+(y0-fs-14)+'" width="120" height="1.2" fill="'+fg+'" opacity=".6"/>'+lignes(100, y0, "middle")+
        '<rect x="40" y="'+(y0+hTot+16)+'" width="120" height="1.2" fill="'+fg+'" opacity=".6"/>';
    }
  }
  return '<svg '+aria+' viewBox="0 0 200 300" style="width:'+w+';height:auto;border-radius:3px"><rect width="200" height="300" fill="'+esc(f.bg)+'"/>'+corps+'<rect width="200" height="300" filter="url(#grain)" opacity=".12"/></svg>';
}
/* Dessin d'un siège de cinéma et icônes pause / lecture */
/* genre = "libre" (avec un contour clair), "pris" (avec une petite croix) ou rien (siège choisi) */
function siegeSvg(size, genre){
  const h = Math.round(size*28/30);
  const croix = genre==="pris" ? '<path d="M11.5 14.5l7 6M18.5 14.5l-7 6" stroke="#8A8290" stroke-width="2" stroke-linecap="round"/>' : '';
  return '<svg aria-hidden="true" width="'+size+'" height="'+h+'" viewBox="0 0 30 28" fill="currentColor"><g'+(genre==="libre"?' class="contour"':'')+'><path d="M5 13V7a6 6 0 0 1 6-6h8a6 6 0 0 1 6 6v6"/><rect x="1" y="12" width="28" height="11" rx="4"/><rect x="1" y="12" width="5" height="14" rx="2"/><rect x="24" y="12" width="5" height="14" rx="2"/></g>'+croix+'</svg>';
}
/* Symbole d'un fauteuil roulant, pour les emplacements adaptés */
function fauteuilSvg(size){ const h = Math.round(size*28/30); return '<svg aria-hidden="true" width="'+size+'" height="'+h+'" viewBox="0 0 30 28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="13" cy="3.5" r="2.6" fill="currentColor" stroke="none"/><path d="M13 8.5v8h7l3 7h3"/><path d="M13 12.5h6"/><path d="M9.5 12.5a7.5 7.5 0 1 0 10.5 9.5"/></svg>'; }
const ICONE_PAUSE = '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="4" width="5" height="16" rx="1"/><rect x="14" y="4" width="5" height="16" rx="1"/></svg>';
const ICONE_PLAY = '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>';


/* ---------- Morceaux réutilisés ---------- */
/* État de l'affichage : jour choisi, filtres, vue grille ou liste (liste par défaut sur mobile),
   défilement en pause ou non, onglet de la page compte. */
const etat = { jourProg:0, genre:"tous", version:"toutes", vue:(window.matchMedia&&matchMedia("(max-width: 900px)").matches)?"liste":"grille", jourFilm:0, pause:false, onglet:"connexion" };

/* Bandeau de l'accueil avec les affiches qui défilent */
function defile(){
  const carte = (f, cache) => '<a href="#/film/'+f.id+'" class="carte-film"'+(cache?' tabindex="-1"':'')+'>'+affiche(f,"210px",true,!cache)+'<span class="t">'+esc(f.titre)+'</span><span class="m">'+genreTxt(f.genre)+', '+dureeTxt(f.duree)+'</span><span class="p">'+prochaineSeance(f)+'</span></a>';
  return '<section class="zone-defile'+(etat.pause?' en-pause':'')+'" aria-labelledby="titre-affiche">'+
  '<div class="wrap" style="margin-bottom:32px;display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px 32px">'+
   '<div><h1 class="titre-page" id="titre-affiche" tabindex="-1">'+t("aff1")+' <span class="italique">'+t("aff2")+'</span></h1><p class="sous">'+t("aff_sub")+'</p></div>'+
   '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:16px 24px"><button type="button" class="pilule" data-action="pause" aria-pressed="'+etat.pause+'">'+(etat.pause?ICONE_PLAY+t("reprendre"):ICONE_PAUSE+t("pause"))+'</button><a href="#/programme" class="lien-fort">'+t("tout_prog")+'</a></div>'+
  '</div>'+
  '<div class="defile" role="region" aria-label="'+t("aff1")+'"><div class="piste"><div>'+FILMS.map(f=>carte(f,false)).join("")+'</div><div aria-hidden="true">'+FILMS.map(f=>carte(f,true)).join("")+'</div></div></div>'+
  '</section>';
}

/* Grille horaire : l'axe commence à 10 h (600 min) et dure 14 h (840 min), donc jusqu'à minuit */
const DEBUT = 600, DUREE_AXE = 840;
function filtres(f){ return etat.genre==="tous" || f.genre===etat.genre; }
/* Vue « grille horaire » : une ligne par film, chaque séance est un bloc placé selon son heure.
   Les séances passées sont grisées et non cliquables. */
function grille(jour, estAujourdhui){
  let lignes = FILMS.filter(filtres).map(f => {
    let s = seancesDu(f, jour); if (etat.version!=="toutes") s = s.filter(x => x.version===etat.version);
    return { f, s };
  }).filter(x => x.s.length);
  if (!lignes.length) return '<p class="sous" style="padding:24px 0">'+t("aucun")+'</p>';
  const heures = []; for (let h=10; h<=24; h+=2) heures.push('<span style="left:'+((h*60-DEBUT)/DUREE_AXE*100)+'%">'+h+' h</span>');
  const rows = lignes.map(({f,s}) => {
    const blocs = s.map(x => {
      const deb = toMin(x.heure), fin = deb + f.duree, passe = estPassee(x);
      const left = (deb-DEBUT)/DUREE_AXE*100, w = f.duree/DUREE_AXE*100;
      const lab = f.titre+", "+x.heure+", "+(x.version==="VO"?t("vo_long"):t("vf_long"))+(passe?", "+t("passe"):"");
      const attrs = 'class="bloc'+(x.version==="VO"?" vo":"")+(passe?" passe":"")+'" style="left:'+left+'%;width:calc('+w+'% - 4px)" aria-label="'+esc(lab)+'"';
      return passe ? '<span '+attrs+' aria-disabled="true"><b>'+x.heure+'</b><span>'+verTxt(x.version)+' · '+t("fin_a",{t:fromMin(fin)})+'</span></span>'
                   : '<a href="#/reserver/'+x.id+'" '+attrs+'><b>'+x.heure+'</b><span>'+verTxt(x.version)+' · '+t("fin_a",{t:fromMin(fin)})+'</span></a>';
    }).join("");
    const tag = f.pays==="de" ? '<span class="tag">'+t("film_de")+'</span>' : (f.age==="16" ? '<span class="tag">'+t("a_16")+'</span>' : (f.age==="6" ? '<span class="tag">'+t("a_6")+'</span>' : ''));
    return '<div class="ligne-film"><div class="film-info"><div style="width:44px;flex:none">'+affiche(f,"44px",false,false)+'</div><div style="min-width:0"><a href="#/film/'+f.id+'">'+esc(f.titre)+'</a><small>'+genreTxt(f.genre)+', '+dureeTxt(f.duree)+'</small>'+tag+'</div></div><div class="piste-h">'+blocs+'</div></div>';
  }).join("");
  let ligneNow = "";
  if (estAujourdhui){ const n = nowMin(); if (n>=DEBUT && n<=DEBUT+DUREE_AXE){ const p = (n-DEBUT)/DUREE_AXE; ligneNow = '<div class="maintenant" aria-hidden="true" style="left:calc(260px + (100% - 260px) * '+p.toFixed(4)+')"><span>'+fromMin(n)+'</span></div>'; } }
  return '<div class="grille-scroll"><div class="grille"><div class="heures"><i></i><div>'+heures.join("")+'</div></div>'+rows+ligneNow+'</div></div>'+
   '<div class="legende" style="margin-top:20px"><span><i class="carre" style="background:var(--vf)"></i>'+t("vf_long")+'</span><span><i class="carre" style="background:var(--velours)"></i>'+t("vo_long")+'</span><span><i class="carre" style="background:var(--vf);opacity:.38"></i>'+t("passe")+'</span></div>';
}
/* Bouton d'une séance (heure + version) qui mène à la réservation */
function lienSeance(x, f){
  const passe = estPassee(x);
  const lab = x.heure+", "+(x.version==="VO"?t("vo_long"):t("vf_long"))+(passe?", "+t("passe"):"");
  const cls = 'class="seance'+(x.version==="VO"?" vo":"")+(passe?" passe":"")+'" aria-label="'+esc(lab)+'"';
  const inner = '<b>'+x.heure+'</b><span>'+verTxt(x.version)+'</span>';
  return passe ? '<span '+cls+' aria-disabled="true">'+inner+'</span>' : '<a href="#/reserver/'+x.id+'" '+cls+'>'+inner+'</a>';
}
/* Vue « liste » : un film par ligne avec ses séances */
/* h = niveau du titre de chaque film (h3 sous un titre h2, h2 sous le titre h1 de la page) */
function liste(jour, h){
  h = h || "h3";
  const lignes = FILMS.filter(filtres).map(f => { let s = seancesDu(f, jour); if (etat.version!=="toutes") s = s.filter(x=>x.version===etat.version); return {f,s}; }).filter(x=>x.s.length);
  if (!lignes.length) return '<p class="sous" style="padding:24px 0">'+t("aucun")+'</p>';
  return lignes.map(({f,s}) => '<article class="liste-film"><div style="width:88px;flex:none">'+affiche(f,"88px",false,false)+'</div><div style="flex:1 1 260px;min-width:0"><'+h+' style="margin:0"><a href="#/film/'+f.id+'" style="color:var(--texte);text-decoration:none;font:600 26px var(--serif)">'+esc(f.titre)+'</a></'+h+'><p style="margin:4px 0 0;color:var(--doux);font-size:15px">'+genreTxt(f.genre)+', '+dureeTxt(f.duree)+', '+ageTxt(f.age)+'</p></div><div class="seances">'+s.map(x=>lienSeance(x,f)).join("")+'</div></article>').join("");
}
/* Onglets des 7 jours ; cle = "jourProg" (programme) ou "jourFilm" (fiche film) ; panneau = id de la zone qu'ils commandent.
   Seul l'onglet choisi est atteignable avec Tab ; les flèches gauche/droite passent d'un jour à l'autre. */
function ongletsJours(cle, panneau){
  return '<div class="onglets" role="tablist" aria-label="'+(lang==="de"?"Tag wählen":"Choisir un jour")+'">'+jours().map((d,i)=>'<button type="button" role="tab" class="onglet" id="onglet-'+cle+'-'+i+'" aria-controls="'+panneau+'" tabindex="'+(etat[cle]===i?0:-1)+'" data-action="jour" data-cle="'+cle+'" data-i="'+i+'" aria-selected="'+(etat[cle]===i)+'">'+jourTxt(d,i)+'</button>').join("")+'</div>';
}
/* Séances d'un film pour un jour (fiche film) */
function seancesFilm(f, jour){ const s = seancesDu(f, jour); return s.length ? s.map(x=>lienSeance(x,f)).join("") : '<p class="sous" style="margin:0">'+t("pas_seance")+'</p>'; }
/* Menus déroulants pour filtrer par genre et par version */
function selectGenre(){
  /* Seulement les genres des films à l'affiche */
  const gs = ["tous", ...GENRES.filter(g => FILMS.some(f => f.genre === g))];
  return '<label style="display:flex;align-items:center;gap:10px;font-weight:500;font-size:15px">'+t("genre")+'<select class="select" data-action="genre" style="width:auto">'+gs.map(g=>'<option value="'+g+'"'+(etat.genre===g?" selected":"")+'>'+(g==="tous"?t("tous_films"):genreTxt(g))+'</option>').join("")+'</select></label>';
}
function selectVersion(){
  return '<label style="display:flex;align-items:center;gap:10px;font-weight:500;font-size:15px">'+t("version")+'<select class="select" data-action="version" style="width:auto"><option value="toutes"'+(etat.version==="toutes"?" selected":"")+'>'+t("v_toutes")+'</option><option value="VF"'+(etat.version==="VF"?" selected":"")+'>'+t("vf_long")+'</option><option value="VO"'+(etat.version==="VO"?" selected":"")+'>'+t("vo_long")+'</option></select></label>';
}
/* Section « Ciné franco-allemand » : texte avec sa traduction en jaune, deux affiches séparées par le Rhin */
function blocFrancoAllemand(){
  const fr = film(SITE.fa.fr), de = film(SITE.fa.de);
  if (!fr || !de) return "";  /* rien à montrer si un des deux films manque */
  return '<section class="section"><div class="wrap fa"><div><h2 class="titre-section">'+t("fa_titre")+'</h2><p style="margin:20px 0 0;font-size:18px;line-height:1.6;max-width:46ch;color:var(--clair)">'+t("fa_txt")+'</p>'+
  (lang==="fr" ? '<p lang="de" style="margin:14px 0 0;font-style:italic;font-size:17px;line-height:1.6;max-width:46ch;color:var(--sous-titre)">'+T.de.fa_txt+'</p>' : '<p lang="fr" style="margin:14px 0 0;font-style:italic;font-size:17px;line-height:1.6;max-width:46ch;color:var(--sous-titre)">'+T.fr.fa_txt+'</p>')+
  '</div><div style="display:flex;align-items:stretch"><figure style="padding-right:24px"><a href="#/film/'+fr.id+'">'+affiche(fr,"100%")+'</a><figcaption>'+t("cote_fr")+' : <a href="#/film/'+fr.id+'">'+esc(fr.titre)+'</a>, '+dureeTxt(fr.duree)+'</figcaption></figure><div class="rhin" aria-hidden="true"></div><figure style="padding-left:24px"><a href="#/film/'+de.id+'">'+affiche(de,"100%")+'</a><figcaption>'+t("cote_de")+' : <a href="#/film/'+de.id+'">'+esc(de.titre)+'</a>, '+dureeTxt(de.duree)+'</figcaption></figure></div></div></section>';
}
/* Résumé des tarifs en bas de l'accueil */
function blocTarifs(){
  return '<section style="border-top:1px solid var(--trait)"><div class="wrap" style="padding-top:56px;padding-bottom:56px;display:flex;flex-wrap:wrap;align-items:baseline;gap:24px 64px"><h2 class="serif" style="margin:0;font-weight:700;font-size:36px">'+t("tarifs")+'</h2><div class="tarifs" style="flex:1">'+
  [["t_plein","plein"],["t_reduit","reduit"],["t_enfant","enfant"]].map(([k,p])=>'<p><span class="n">'+t(k)+'</span><span class="v">'+euros(PRIX[p])+'</span></p>').join("")+'</div><a href="#/tarifs" class="lien-fort">'+(lang==="de"?"Alle Preise":"Tous les tarifs")+'</a></div></section>';
}


/* Chaque page est une fonction qui renvoie son HTML.
   Le routeur (plus bas) appelle la bonne fonction selon l'adresse (#/programme, #/film/amelie...). */
/* ---------- Pages ---------- */
const pages = {};
/* Page d'accueil : défilé, séances du jour, franco-allemand, prochainement, tarifs */
pages.accueil = () => {
  return defile()+
  '<section class="section"><div class="wrap"><div style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:20px 40px;margin-bottom:24px"><div><h2 class="titre-section">'+t("auj_titre")+'</h2><p class="sous">'+dateLongue(today0())+'. '+t("prog_sub")+'</p></div><a href="#/programme" class="lien-fort">'+t("tout_prog")+'</a></div>'+
  '<div id="seances-jour" data-i="0" data-h="h3">'+(etat.vue==="liste" ? liste(today0(), "h3") : grille(today0(), true))+'</div></div></section>'+
  blocFrancoAllemand()+
  '<section class="section" style="border-top:1px solid var(--trait)"><div class="wrap"><div style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:20px;margin-bottom:32px"><h2 class="titre-section">'+t("prochainement")+'</h2><a href="#/prochainement" class="lien-fort">'+t("prochainement")+'</a></div><div class="grille-affiches">'+bientotTries().map(carteProchain).join("")+'</div></div></section>'+
  blocTarifs();
};
/* Programme : filtres, onglets des jours, choix grille / liste */
pages.programme = () => {
  const j = jours()[etat.jourProg];
  return '<section class="section"><div class="wrap">'+
  '<div style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:20px 40px;margin-bottom:24px"><div><h1 class="titre-page" tabindex="-1">'+t("nav_prog")+'</h1><p class="sous">'+dateLongue(j)+'. '+t("prog_sub")+'</p></div>'+
  '<div style="display:flex;flex-wrap:wrap;gap:16px">'+selectGenre()+selectVersion()+'</div></div>'+
  ongletsJours("jourProg", "seances-jour")+
  '<div style="display:flex;gap:8px;margin:20px 0" role="group" aria-label="'+(lang==="de"?"Ansicht":"Affichage")+'"><button type="button" class="pilule" data-action="vue" data-v="grille" aria-pressed="'+(etat.vue==="grille")+'" style="'+(etat.vue==="grille"?"border-color:var(--texte)":"color:var(--doux)")+'">'+t("vue_grille")+'</button><button type="button" class="pilule" data-action="vue" data-v="liste" aria-pressed="'+(etat.vue==="liste")+'" style="'+(etat.vue==="liste"?"border-color:var(--texte)":"color:var(--doux)")+'">'+t("vue_liste")+'</button></div>'+
  '<div id="seances-jour" role="tabpanel" aria-labelledby="onglet-jourProg-'+etat.jourProg+'" data-i="'+etat.jourProg+'" data-h="h2">'+(etat.vue==="grille" ? grille(j, etat.jourProg===0) : liste(j, "h2"))+'</div>'+
  '</div></section>';
};
/* Fiche d'un film : affiche, infos, résumé, séances par jour, bande-annonce */
pages.film = (id) => {
  const f = film(id);
  if (!f) return pageMessage(t("film_inconnu"));
  const j = jours()[etat.jourFilm];
  return '<section class="section"><div class="wrap"><a href="#/programme" class="lien-fort" style="color:var(--doux);margin-bottom:24px">← '+t("retour_prog")+'</a>'+
  '<div class="fiche"><div class="affiche-grande">'+affiche(f,"100%")+'</div><div>'+
   '<h1 class="titre-page" tabindex="-1">'+titreHtml(f)+'</h1>'+
   '<div class="puces"><span class="puce">'+genreTxt(f.genre)+'</span><span class="puce">'+dureeTxt(f.duree)+'</span><span class="puce">'+ageTxt(f.age)+'</span>'+(f.annee ? '<span class="puce">'+esc(f.annee)+'</span>' : '')+'<span class="puce">'+(f.pays==="de"?t("film_de"):f.pays==="fr"?t("film_fr"):t("film_autre"))+'</span><span class="puce">'+t("salle_n",{n:f.salle})+'</span></div>'+
   '<p style="margin:24px 0 0;font-size:19px;line-height:1.6;max-width:56ch;color:var(--clair)">'+esc(f.syn[lang])+'</p>'+
   '<p style="margin:18px 0 0;color:var(--doux)">'+t("par")+' <span style="color:var(--texte)">'+esc(f.real)+'</span>. '+t("avec")+' <span style="color:var(--texte)">'+esc(f.avec)+'</span>.</p>'+
   '<h2 style="margin:40px 0 14px;font:600 20px var(--sans)">'+t("seances")+'</h2>'+ongletsJours("jourFilm", "seances-film")+
   '<div class="seances" id="seances-film" role="tabpanel" aria-labelledby="onglet-jourFilm-'+etat.jourFilm+'" data-film="'+f.id+'" style="margin-top:20px">'+seancesFilm(f, j)+'</div>'+
   '<h2 style="margin:40px 0 14px;font:600 20px var(--sans)">'+t("bande")+'</h2>'+
   '<button type="button" class="bande" data-action="bande" data-titre="'+esc(f.titre)+'"><span class="rond">'+ICONE_PLAY.replace('width="14" height="14"','width="26" height="26"')+'</span>'+t("bande")+'</button>'+
  '</div></div></div></section>';
};


/* Réservation : brouillon gardé en mémoire */
/* Le brouillon = la réservation en cours (séance, places choisies, nombre de billets par tarif).
   Il est enregistré pour ne pas être perdu si on recharge la page. */
let brouillon = store.get("brouillon", null);
/* Barre des étapes 1. Séance  2. Places  3. Paiement  4. Billet (n = étape actuelle, à partir de 0) */
/* Les places sont gardées 10 minutes à partir du choix de la première place */
const GARDE = 10*60*1000;
const mmss = ms => { const s = Math.max(0, Math.ceil(ms/1000)); return Math.floor(s/60)+":"+pad(s%60); };
/* Si les 10 minutes sont passées : on libère les places du brouillon et on le signale. Renvoie vrai si c'est le cas. */
function expirerSiBesoin(){
  const b = brouillon;
  if (!b || !b.debut || Date.now() - b.debut < GARDE) return false;
  b.places = []; b.tarifs = {plein:0,reduit:0,enfant:0}; b.debut = null; b.expire = true;
  store.set("brouillon", b); return true;
}
/* Texte « Places gardées pour vous encore 9:42 » (le nombre est mis à jour chaque seconde) */
function minuteurHtml(b){ return t("garde_reste",{t:'<b id="minuteur">'+mmss(b.debut + GARDE - Date.now())+'</b>'}); }
function etapes(n){ return '<ol class="etapes" aria-label="'+(lang==="de"?"Schritte":"Étapes")+'">'+["e_seance","e_places","e_paiement","e_billet"].map((k,i)=>'<li'+(i===n?' aria-current="step"':'')+'><b>'+(i+1)+'.</b>'+t(k)+'</li>').join("")+'</ol>'; }
/* Prix total selon le nombre de billets de chaque tarif */
/* S'il y a plus de billets que de places (une place a été retirée), on enlève des billets : plein tarif d'abord */
function ajusterTarifs(b){ const tf = b.tarifs; while (tf.plein+tf.reduit+tf.enfant > b.places.length){ if (tf.plein) tf.plein--; else if (tf.reduit) tf.reduit--; else tf.enfant--; } }
function totalDe(tf){ return tf.plein*PRIX.plein + tf.reduit*PRIX.reduit + tf.enfant*PRIX.enfant; }
/* Trie les places dans l'ordre : A1, A2, A10, B3... */
function triPlaces(p){ return p.slice().sort((a,b)=> a[0]===b[0] ? (+a.slice(1))-(+b.slice(1)) : a.localeCompare(b)); }

/* Page de réservation : plan de salle à gauche, billet avec tarifs et total à droite.
   On ne peut continuer que si chaque place choisie a un tarif. */
pages.reserver = (id) => {
  const s = seanceParId(id);
  if (!s || estPassee(s)) return pageMessage(t("seance_inconnue"));
  if (!brouillon || brouillon.seance !== id) { brouillon = { seance:id, places:[], tarifs:{plein:0,reduit:0,enfant:0} }; store.set("brouillon", brouillon); }
  expirerSiBesoin();
  const f = s.film, pris = placesPrises(id), b = brouillon;
  /* Brouillon d'une ancienne version du site, sans heure de départ : le minuteur démarre maintenant */
  if (b.places.length && !b.debut){ b.debut = Date.now(); store.set("brouillon", b); }
  /* Si une place choisie a été réservée entre-temps (par exemple dans un autre onglet), on la retire du brouillon */
  const avant = b.places.length; b.places = b.places.filter(p => !pris.has(p));
  if (b.places.length !== avant){ b.conflit = true; ajusterTarifs(b); store.set("brouillon", b); }
  const rangs = RANGS.map(l => {
    let h = '<div class="rang"><span class="l" aria-hidden="true">'+l+'</span>';
    for (let n=1;n<=NUM;n++){
      const p = l+n, choisi = b.places.includes(p), occ = pris.has(p) && !choisi, pmr = PMR.includes(p);
      /* Emplacement fauteuil : autre dessin et autre description pour les lecteurs d'écran */
      const dessin = pmr ? fauteuilSvg(30) : siegeSvg(30, occ ? "pris" : (choisi ? "" : "libre"));
      const cls = 'class="siege'+(pmr?' pmr':'')+'"';
      h += occ ? '<button type="button" '+cls+' disabled aria-label="'+t(pmr?"pmr_prise":"s_prise",{s:p})+'">'+dessin+'</button>'
               : '<button type="button" '+cls+' data-action="siege" data-p="'+p+'" aria-pressed="'+choisi+'" aria-label="'+t(pmr?(choisi?"pmr_choisie":"pmr_libre"):(choisi?"s_choisie":"s_libre"),{s:p})+'">'+dessin+'</button>';
      if (n===3 || n===9) h += '<span class="allee" aria-hidden="true"></span>';
    }
    return h + '<span class="l" aria-hidden="true">'+l+'</span></div>';
  }).join("");
  const nb = b.places.length, tf = b.tarifs, somme = tf.plein+tf.reduit+tf.enfant;
  const ok = nb>0 && somme===nb;
  const groupes = {}; triPlaces(b.places).forEach(p => { (groupes[p[0]] = groupes[p[0]] || []).push(p.slice(1)); });
  const rangTxt = Object.keys(groupes).join(", ") || "–";
  const placesTxt = nb ? Object.entries(groupes).map(([r,ns]) => (Object.keys(groupes).length>1?r:"")+ns.join(Object.keys(groupes).length>1?", "+r:", ")).join(", ") : "–";
  const compteur = (k, label, sous) => '<div class="compteur"><div><p style="font-weight:600">'+label+'</p><p class="petit" style="font-size:14px">'+sous+'</p></div><div style="display:flex;align-items:center;gap:10px"><button type="button" class="moins" data-action="tarif" data-k="'+k+'" data-d="-1" aria-label="'+t("retirer")+' : '+label+'"'+(tf[k]===0?" disabled":"")+'>−</button><span style="min-width:16px;text-align:center;font:700 20px var(--serif)" aria-live="polite">'+tf[k]+'</span><button type="button" class="plus" data-action="tarif" data-k="'+k+'" data-d="1" aria-label="'+t("ajouter")+' : '+label+'"'+(somme>=nb?" disabled":"")+'>+</button></div></div>';
  return '<section class="section" style="padding-top:32px"><div class="wrap">'+etapes(1)+
  '<div class="resa"><div class="resa-salle">'+
   '<div style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px;margin-bottom:32px"><div><h1 class="serif" tabindex="-1" style="margin:0;font-weight:800;font-size:clamp(38px,4.5vw,56px);line-height:.95;letter-spacing:-1px">'+titreHtml(f)+'</h1><p style="margin:12px 0 0;font-size:17px;color:var(--clair)">'+dateLongue(s.jour)+', '+s.heure+', '+minus(t("salle_n",{n:f.salle}))+', '+minus(s.version==="VO"?t("vo_long"):t("vf_long"))+'</p></div><a href="#/film/'+f.id+'" class="lien-fort">'+t("changer")+'</a></div>'+
   '<h2 style="margin:0 0 8px;font:600 18px var(--sans)">'+t("choisir")+'</h2><p style="margin:0 0 28px;font-size:15px;color:var(--doux)">'+t("places_aide")+'</p>'+
   '<div class="plan-scroll"><div class="plan"><div class="ecran"><div class="barre" aria-hidden="true"></div><div class="halo" aria-hidden="true"></div><p>'+t("ecran")+'</p></div>'+rangs+'</div></div>'+
   '<div class="legende" style="justify-content:center;margin-top:24px;color:var(--clair)"><span style="color:var(--velours)">'+siegeSvg(20,"libre")+'<span style="color:var(--clair)">'+t("libre")+'</span></span><span style="color:var(--lumiere)">'+siegeSvg(20)+'<span style="color:var(--clair)">'+t("vos_places")+'</span></span><span style="color:var(--occupe)">'+siegeSvg(20,"pris")+'<span style="color:var(--clair)">'+t("reservee")+'</span></span><span style="color:var(--velours-clair)">'+fauteuilSvg(20)+'<span style="color:var(--clair)">'+t("pmr_legende")+'</span></span></div>'+
  '</div>'+
  '<aside class="resa-billet" aria-labelledby="titre-billet"><div class="billet-haut"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px"><h2 id="titre-billet" style="margin:0;font:700 26px var(--serif)">'+t("votre_billet")+'</h2><span style="font:italic 400 16px var(--serif)">Kino &amp; Co</span></div>'+
   '<p style="margin:14px 0 0;font:600 italic 22px var(--serif);line-height:1.15">'+esc(f.titre)+'</p><p class="petit" style="font-size:14px;margin-top:4px">'+dateLongue(s.jour)+', '+s.heure+', '+verTxt(s.version)+'</p>'+
   '<div style="display:flex;flex-wrap:wrap;gap:12px 28px;margin-top:18px"><div><p class="petit">'+t("salle")+'</p><p class="grand">'+f.salle+'</p></div><div><p class="petit">'+t("rang")+'</p><p class="grand">'+rangTxt+'</p></div><div style="min-width:0"><p class="petit">'+t("places")+'</p><p class="grand" style="'+(nb>3?"font-size:24px;line-height:1.4":"")+'">'+placesTxt+'</p></div></div></div>'+
   '<div class="perfo" aria-hidden="true"></div><div class="billet-bas">'+
   (nb===0 ? '<p style="margin:14px 0;color:var(--encre-doux)">'+t("aucune_place")+'</p>' :
     compteur("plein", t("t_plein"), euros(PRIX.plein)) + compteur("reduit", t("t_reduit"), euros(PRIX.reduit)+", "+t("justif")) + compteur("enfant", t("t_enfant"), euros(PRIX.enfant)))+
   '<div style="display:flex;align-items:baseline;justify-content:space-between;padding:18px 0 20px"><span style="font-weight:600">'+t("total")+(nb?", "+nbPlaces(nb):"")+'</span><span style="font:800 36px var(--serif)">'+euros(totalDe(tf))+'</span></div>'+
   '<button type="button" class="btn" data-action="vers-paiement"'+(ok?"":" disabled")+'>'+t("continuer")+'</button>'+
   '<p class="avertissement" aria-live="polite">'+(b.conflit ? t("conflit") : b.expire ? t("expire") : nb>0 && somme!==nb ? (nb===1 ? t("repartir_1") : t("repartir",{n:nb})) : (b.max ? t("max") : ""))+'</p>'+
   '<div class="code-barres" aria-hidden="true"></div><p class="petit" style="margin-top:10px;text-align:center">'+(nb && b.debut ? minuteurHtml(b) : t("garde_info"))+'</p>'+
  '</div></aside></div></div></section>';
};

/* Page de paiement (fictif) : formulaire + récapitulatif */
pages.paiement = () => {
  expirerSiBesoin();
  const b = brouillon; const s = b && seanceParId(b.seance);
  /* Les 10 minutes sont passées : message, avec un bouton pour rechoisir des places */
  if (b && b.expire && !b.places.length) return '<section class="section"><div class="wrap"><h1 class="titre-section" tabindex="-1">'+t("expire")+'</h1><p style="margin-top:24px"><a href="#/reserver/'+esc(b.seance)+'" class="btn">'+t("choisir")+'</a></p></div></section>';
  if (!b || !s || !b.places.length) return pageMessage(t("pas_resa"));
  if (estPassee(s)) return pageMessage(t("seance_inconnue"));
  const f = s.film, total = totalDe(b.tarifs);
  const ch = (id, label, type, extra, aide, err) => '<div class="champ" id="c-'+id+'"><label for="'+id+'">'+label+'</label><input id="'+id+'" name="'+id+'" type="'+type+'" '+extra+' aria-describedby="e-'+id+(aide?' a-'+id:'')+'">'+(aide?'<span class="aide" id="a-'+id+'">'+aide+'</span>':'')+'<span class="erreur" id="e-'+id+'">'+err+'</span></div>';
  const u = store.get("utilisateur", null);
  return '<section class="section" style="padding-top:32px"><div class="wrap">'+etapes(2)+
  '<div class="resa"><div class="resa-salle"><h1 class="titre-section" tabindex="-1" style="margin-bottom:28px">'+t("paiement")+'</h1>'+
   '<form id="form-paiement" class="panneau" novalidate style="display:flex;flex-direction:column;gap:20px">'+
   '<div class="form-grille">'+ch("nom",t("nom"),"text",'autocomplete="name" value="'+esc(u?u.nom:"")+'"',"",t("err_nom"))+ch("email",t("email"),"email",'autocomplete="email" value="'+esc(u?u.email:"")+'"',t("email_aide"),t("err_email"))+'</div>'+
   ch("carte",t("carte"),"text",'inputmode="numeric" autocomplete="cc-number" placeholder="4242 4242 4242 4242"',"",t("err_carte"))+
   '<div class="form-grille">'+ch("exp",t("exp"),"text",'inputmode="numeric" autocomplete="cc-exp" placeholder="12/28"',"",t("err_exp"))+ch("cvc",t("cvc"),"text",'inputmode="numeric" autocomplete="cc-csc" placeholder="123"',"",t("err_cvc"))+'</div>'+
   '<p class="note-demo"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="flex:none;margin-top:2px"><circle cx="12" cy="12" r="10"/><path d="M12 8v5M12 16h.01"/></svg>'+t("demo_paiement")+'</p>'+
   '<div style="display:flex;flex-wrap:wrap;gap:12px"><button type="submit" class="btn">'+t("payer",{x:euros(total)})+'</button><a href="#/reserver/'+b.seance+'" class="btn btn-contour">'+t("retour_places")+'</a></div>'+
   '</form></div>'+
   '<aside class="resa-billet"><div class="billet-haut" style="border-radius:8px"><h2 style="margin:0;font:700 26px var(--serif)">'+t("recap")+'</h2><p style="margin:14px 0 0;font:600 italic 22px var(--serif)">'+esc(f.titre)+'</p><p class="petit" style="font-size:14px;margin-top:4px">'+dateLongue(s.jour)+', '+s.heure+', '+t("salle_n",{n:f.salle})+'</p>'+
   '<p style="margin:16px 0 0">'+t("places")+' : <b>'+triPlaces(b.places).join(", ")+'</b></p>'+
   ["plein","reduit","enfant"].filter(k=>b.tarifs[k]).map(k=>'<p style="margin:6px 0 0;display:flex;justify-content:space-between"><span>'+b.tarifs[k]+' × '+t("t_"+k)+'</span><span>'+euros(b.tarifs[k]*PRIX[k])+'</span></p>').join("")+
   '<p style="margin:16px 0 0;padding-top:14px;border-top:1px solid #DDD3C3;display:flex;justify-content:space-between;align-items:baseline"><b>'+t("total")+'</b><span style="font:800 32px var(--serif)">'+euros(total)+'</span></p>'+
   (b.debut ? '<p class="petit" style="margin-top:14px">'+minuteurHtml(b)+'</p>' : '')+'</div></aside>'+
  '</div></div></section>';
};

/* Billet final avec le code de réservation (imprimable) */
pages.billet = (code) => {
  const r = reservations().find(x => x.code === code);
  if (!r) return pageMessage(t("billet_inconnu"));
  const s = seanceParId(r.seance) || { jour: parseYmd(r.seance.split("_")[1]), heure: r.seance.split("_")[2].replace(/(\d\d)(\d\d)/,"$1:$2"), version:"VF", film: film(r.seance.split("_")[0]) };
  const f = s.film;
  if (!f) return pageMessage(t("billet_inconnu"));
  return '<section class="section" style="padding-top:32px"><div class="wrap"><div class="no-print">'+etapes(3)+'</div>'+
  '<div style="display:flex;flex-wrap:wrap;gap:48px;align-items:flex-start"><div style="flex:1 1 360px"><h1 class="titre-page" tabindex="-1">'+t("c_reserve")+'</h1><p class="sous" style="font-size:19px;color:var(--clair)">'+t("c_txt",{e:esc(r.email)})+'</p>'+
  '<div class="no-print" style="display:flex;flex-wrap:wrap;gap:12px;margin-top:28px"><button type="button" class="btn" data-action="imprimer">'+t("imprimer")+'</button><a href="#/compte" class="btn btn-contour">'+t("mes_resa")+'</a><a href="#/programme" class="btn btn-contour">'+t("retour_prog")+'</a></div></div>'+
  '<div style="flex:0 1 400px;color:var(--encre)"><div class="billet-haut"><div style="display:flex;justify-content:space-between;align-items:baseline"><span style="font:700 26px var(--serif)">Kino <em style="font-weight:400">&amp;</em> Co</span><span class="petit">'+t("e_billet")+'</span></div>'+
   '<p style="margin:18px 0 0;font:700 italic 28px var(--serif);line-height:1.1">'+esc(f.titre)+'</p><p class="petit" style="font-size:15px;margin-top:6px">'+dateLongue(s.jour)+', '+s.heure+'</p>'+
   '<div style="display:flex;flex-wrap:wrap;gap:12px 28px;margin-top:20px"><div><p class="petit">'+t("salle")+'</p><p class="grand">'+f.salle+'</p></div><div><p class="petit">'+t("places")+'</p><p class="grand" style="font-size:'+(r.places.length>3?"22px":"34px")+'">'+triPlaces(r.places).join(", ")+'</p></div></div></div>'+
   '<div class="perfo" aria-hidden="true"></div><div class="billet-bas" style="padding-top:14px"><p class="petit">'+t("code")+'</p><p style="margin:2px 0 0;font:700 28px var(--sans);letter-spacing:3px">'+r.code+'</p><p style="margin:10px 0 0;font-size:15px">'+esc(r.nom)+' · '+euros(r.total)+'</p><div class="code-barres" aria-hidden="true"></div></div></div>'+
  '</div></div></section>';
};

/* Carte d'un film à venir, avec le bouton « Me prévenir » (mémorisé dans le navigateur) */
function carteProchain(f){
  const d = parseYmd(f.sortie), suivis = store.get("prevenir", []), on = suivis.includes(f.id);
  const dTxt = new Intl.DateTimeFormat(lang==="de"?"de-DE":"fr-FR",{day:"numeric",month:"long"}).format(d);
  return '<article class="prochain">'+affiche(f,"100%")+'<h3>'+esc(f.titre)+'</h3><p style="color:var(--lumiere);font-weight:500">'+t("sortie",{d:dTxt})+'</p><p style="color:var(--doux);font-size:15px">'+genreTxt(f.genre)+', '+dureeTxt(f.duree)+(f.real ? ' · '+esc(f.real) : '')+(f.annee ? ', '+esc(f.annee) : '')+'</p><p style="color:var(--clair);font-size:15px;line-height:1.55">'+esc(f.syn[lang])+'</p>'+
  '<button type="button" class="pilule" data-action="prevenir" data-id="'+f.id+'" aria-pressed="'+on+'" style="align-self:flex-start;margin-top:6px;'+(on?"border-color:var(--lumiere);color:var(--lumiere)":"")+'">'+(on?"✓ "+t("prevenu"):t("prevenir"))+'</button></article>';
}
/* Pages simples : prochainement, tarifs, infos pratiques (avec formulaire de contact) */
pages.prochainement = () => '<section class="section"><div class="wrap"><h1 class="titre-page" tabindex="-1">'+t("prochainement")+'</h1><p class="sous" style="margin-bottom:40px">'+t("prochain_sub")+'</p><div class="grille-affiches">'+bientotTries().map(carteProchain).join("")+'</div></div></section>';

pages.tarifs = () => '<section class="section"><div class="wrap"><h1 class="titre-page" tabindex="-1">'+t("tarifs")+'</h1><p class="sous" style="margin-bottom:40px">'+t("prix_note")+'</p>'+
  '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:24px;color:var(--encre)">'+
  [["t_plein","plein",""],["t_reduit","reduit",t("justif")],["t_enfant","enfant",""]].map(([k,p,n])=>'<div><div class="billet-haut" style="padding-bottom:22px"><p class="petit" style="font-size:15px">'+t(k)+'</p><p style="margin:6px 0 0;font:800 52px var(--serif);line-height:1">'+euros(PRIX[p])+'</p></div><div class="perfo" aria-hidden="true"></div><div class="billet-bas" style="padding-top:12px"><p class="petit" style="font-size:14px;min-height:21px">'+n+'</p></div></div>').join("")+
  '</div><p style="margin:40px 0 0"><a href="#/programme" class="btn">'+t("tout_prog")+'</a></p></div></section>';

pages.infos = () => '<section class="section"><div class="wrap"><h1 class="titre-page" tabindex="-1" style="margin-bottom:40px">'+t("infos")+'</h1>'+
  '<div id="acces" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:40px 48px">'+
  [["adresse","Kino &amp; Co<br>27 rue des Deux-Rives<br>67100 Strasbourg"],["horaires",t("horaires_txt")],["acces",t("acces_txt")],["access",t("access_txt")]].map(([k,v])=>'<div><h2 style="margin:0 0 10px;font:700 26px var(--serif)">'+t(k)+'</h2><p style="margin:0;color:var(--clair);font-size:17px;line-height:1.6">'+v+'</p></div>').join("")+
  '</div><div id="contact" style="margin-top:72px;max-width:720px"><h2 class="titre-section" style="font-size:40px;margin-bottom:24px">'+t("ecrire")+'</h2><form id="form-contact" class="panneau" novalidate style="display:flex;flex-direction:column;gap:20px">'+
  '<div class="form-grille"><div class="champ" id="c-cnom"><label for="cnom">'+t("nom")+'</label><input id="cnom" autocomplete="name" aria-describedby="e-cnom"><span class="erreur" id="e-cnom">'+t("err_nom")+'</span></div><div class="champ" id="c-cmail"><label for="cmail">'+t("email")+'</label><input id="cmail" type="email" autocomplete="email" aria-describedby="e-cmail"><span class="erreur" id="e-cmail">'+t("err_email")+'</span></div></div>'+
  '<div class="champ" id="c-cmsg"><label for="cmsg">'+t("message")+'</label><textarea id="cmsg" rows="5" aria-describedby="e-cmsg"></textarea><span class="erreur" id="e-cmsg">'+t("err_msg")+'</span></div><div id="contact-ok" aria-live="polite"></div><div><button type="submit" class="btn">'+t("envoyer")+'</button></div></form></div></div></section>';

/* Compte : sans utilisateur connecté = formulaire de connexion / inscription,
   sinon = liste de ses réservations avec bouton d'annulation. (Simulé : rien n'est vérifié.) */
pages.compte = () => {
  const u = store.get("utilisateur", null);
  if (!u){
    const conn = etat.onglet==="connexion";
    return '<section class="section"><div class="wrap" style="max-width:640px"><h1 class="titre-page" tabindex="-1">'+t("nav_compte")+'</h1><p class="sous" style="margin-bottom:32px">'+t("compte_sub")+'</p>'+
    '<div class="onglets" role="tablist" style="margin-bottom:24px"><button type="button" role="tab" class="onglet" id="onglet-connexion" aria-controls="form-compte" tabindex="'+(conn?0:-1)+'" data-action="onglet-compte" data-v="connexion" aria-selected="'+conn+'">'+t("connexion")+'</button><button type="button" role="tab" class="onglet" id="onglet-inscription" aria-controls="form-compte" tabindex="'+(conn?-1:0)+'" data-action="onglet-compte" data-v="inscription" aria-selected="'+(!conn)+'">'+t("inscription")+'</button></div>'+
    '<form id="form-compte" role="tabpanel" aria-labelledby="onglet-'+(conn?"connexion":"inscription")+'" class="panneau" novalidate style="display:flex;flex-direction:column;gap:20px">'+
    (conn?'':'<div class="champ" id="c-unom"><label for="unom">'+t("nom")+'</label><input id="unom" autocomplete="name" aria-describedby="e-unom"><span class="erreur" id="e-unom">'+t("err_nom")+'</span></div>')+
    '<div class="champ" id="c-umail"><label for="umail">'+t("email")+'</label><input id="umail" type="email" autocomplete="email" aria-describedby="e-umail"><span class="erreur" id="e-umail">'+t("err_email")+'</span></div>'+
    '<div class="champ" id="c-umdp"><label for="umdp">'+t("mdp")+'</label><input id="umdp" type="password" autocomplete="'+(conn?"current-password":"new-password")+'" aria-describedby="e-umdp"><span class="erreur" id="e-umdp">'+t("err_mdp")+'</span></div>'+
    '<p class="note-demo">'+t("demo_compte")+'</p><div><button type="submit" class="btn">'+(conn?t("se_connecter"):t("creer"))+'</button></div></form></div></section>';
  }
  /* Seulement les réservations de la personne connectée (avant, on voyait celles de tous les comptes du navigateur) */
  const moi = u.email.toLowerCase();
  const rs = reservations().filter(r => String(r.client || r.email).toLowerCase() === moi && film(r.seance.split("_")[0])).reverse();
  return '<section class="section"><div class="wrap"><div style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px"><div><h1 class="titre-page" tabindex="-1">'+t("bonjour",{n:esc(u.nom.split(" ")[0])})+'</h1><p class="sous">'+esc(u.email)+'</p></div><button type="button" class="btn btn-contour" data-action="deconnexion">'+t("deconnexion")+'</button></div>'+
  '<h2 class="titre-section" style="font-size:36px;margin:56px 0 8px">'+t("liste_resa")+'</h2><div id="compte-msg" aria-live="polite"></div>'+
  (rs.length ? rs.map(r => {
    const f = film(r.seance.split("_")[0]); const jr = parseYmd(r.seance.split("_")[1]); const h = r.seance.split("_")[2].replace(/(\d\d)(\d\d)/,"$1:$2");
    const passee = new Date(jr.getFullYear(), jr.getMonth(), jr.getDate(), +h.slice(0,2), +h.slice(3)) < new Date();
    return '<article class="liste-film"><div style="width:64px;flex:none">'+affiche(f,"64px",false,false)+'</div><div style="flex:1 1 280px"><h3 style="margin:0;font:600 24px var(--serif)">'+esc(f.titre)+'</h3><p style="margin:4px 0 0;color:var(--clair)">'+dateLongue(jr)+', '+h+', '+minus(t("salle_n",{n:f.salle}))+'</p><p style="margin:2px 0 0;color:var(--doux);font-size:15px">'+t("places")+' '+triPlaces(r.places).join(", ")+' · '+euros(r.total)+' · '+esc(r.code)+'</p></div><div style="display:flex;flex-wrap:wrap;gap:10px"><a href="#/billet/'+esc(r.code)+'" class="btn">'+t("voir_billet")+'</a>'+
     /* On ne peut plus annuler une séance déjà commencée */
     (passee ? '' : '<button type="button" class="btn btn-contour" data-action="annuler" data-code="'+esc(r.code)+'">'+t("annuler_resa")+'</button>')+'</div></article>';
  }).join("") : '<p class="sous">'+t("aucune_resa")+' <a href="#/programme">'+t("tout_prog")+'</a></p>')+
  '<p class="note-demo" style="margin-top:32px">'+t("demo_compte")+'</p></div></section>';
};

/* Page avec un simple message (film introuvable, page inconnue...) */
/* Mentions légales / Impressum : site fictif, auteurs, données personnelles (avec bouton pour tout effacer), crédits */
pages.mentions = () => {
  const bloc = (titre, texte) => '<h2 style="margin:44px 0 10px;font:700 28px var(--serif)">'+t(titre)+'</h2><p style="margin:0;color:var(--clair);font-size:17px;line-height:1.6;max-width:65ch">'+esc(t(texte))+'</p>';
  return '<section class="section"><div class="wrap" style="max-width:820px"><h1 class="titre-page" tabindex="-1">'+t("mentions")+'</h1>'+
  bloc("ml_fictif_t","ml_fictif")+bloc("ml_editeur_t","ml_editeur")+bloc("ml_donnees_t","ml_donnees")+
  '<p style="margin:20px 0 0"><button type="button" class="btn btn-contour" data-action="effacer">'+t("ml_effacer")+'</button></p><div id="ml-msg" aria-live="polite"></div>'+
  bloc("ml_credits_t","ml_credits")+bloc("ml_heberg_t","ml_heberg")+
  '</div></section>';
};

/* ---------- Administration (#/admin) ---------- */
/* Pour l'instant, la page admin modifie les données enregistrées dans ce navigateur (sauverDonnees).
   Avec la base de données, chaque « Enregistrer » enverra les informations au serveur. */

/* Message affiché une seule fois en haut de l'admin après une action (« Film enregistré »...) */
let flash = "";
/* Jours de la semaine, du lundi au dimanche (0 = dimanche, comme Date.getDay()) */
const SEMAINE = [1,2,3,4,5,6,0];
/* Nom d'un jour : le 4 janvier 2026 est un dimanche, donc 4 + n tombe sur le jour n */
function nomJour(n){ return new Intl.DateTimeFormat(lang==="de"?"de-DE":"fr-FR",{weekday:"long"}).format(new Date(2026, 0, 4+n)); }
/* Les jours où un film passe (tous si rien n'est précisé) */
function joursDe(f){ return f.jours && f.jours.length ? f.jours : [0,1,2,3,4,5,6]; }
/* Films à venir, du plus proche au plus lointain */
function bientotTries(){ return BIENTOT.slice().sort((a,b) => a.sortie < b.sortie ? -1 : 1); }

/* Identifiant d'un nouveau film, fabriqué à partir du titre : « Lola rennt » donne « lolarennt ».
   Seulement des lettres a-z (c'est ce qu'attend l'identifiant de séance), et jamais deux fois le même. */
function nouvelId(titre){
  const base = String(titre).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z]/g,"").slice(0,16) || "film";
  let id = base, n = 0;
  while (film(id) || BIENTOT.some(b => b.id === id)) id = base + "abcdefghijklmnopqrstuvwxyz"[n++ % 26].repeat(Math.ceil(n/26));
  return id;
}

/* Vérifie qu'une salle n'a pas deux séances en même temps (les mêmes jours).
   Renvoie le message d'erreur, ou "" si tout va bien. La base de données fera la même vérification. */
function conflitSalle(f){
  const chevauche = (h1, d1, h2, d2) => { const a = toMin(h1), b = toMin(h2); return a < b + d2 && b < a + d1; };
  for (const g of FILMS){
    if (g.id === f.id || g.salle !== f.salle) continue;
    if (!joursDe(f).some(j => joursDe(g).includes(j))) continue;
    for (const [h1] of f.seances) for (const [h2] of g.seances)
      if (chevauche(h1, f.duree, h2, g.duree)) return t("adm_conflit",{n:f.salle, a:f.titre, h1, b:g.titre, h2});
  }
  /* Deux horaires du même film qui se chevauchent */
  for (let i=0;i<f.seances.length;i++) for (let j=i+1;j<f.seances.length;j++)
    if (chevauche(f.seances[i][0], f.duree, f.seances[j][0], f.duree)) return t("adm_conflit",{n:f.salle, a:f.titre, h1:f.seances[i][0], b:f.titre, h2:f.seances[j][0]});
  return "";
}

/* Cadre commun à toutes les pages admin : titre, sous-menu, message, avertissement « démonstration » */
function cadreAdmin(actif, contenu){
  const msg = flash; flash = "";
  const liens = [["films","adm_films"],["bientot","adm_bientot"],["site","adm_site"],["reservations","adm_resa"],["messages","adm_msg"]];
  return '<section class="section admin"><div class="wrap"><h1 class="titre-page" tabindex="-1">'+t("admin")+'</h1><p class="sous">'+t("adm_sub")+'</p>'+
  '<nav class="onglets" aria-label="'+t("admin")+'" style="margin:28px 0 32px">'+liens.map(([k,l]) => '<a class="onglet" href="#/admin/'+k+'"'+(actif===k?' aria-current="page"':'')+'>'+t(l)+'</a>').join("")+'</nav>'+
  '<div id="adm-msg" role="status">'+(msg ? '<p class="message-ok" style="margin:0 0 24px">'+msg+'</p>' : '')+'</div>'+
  contenu+'<p class="note-demo" style="margin-top:48px">'+t("adm_demo")+'</p></div></section>';
}

/* Résumé des horaires d'un film : « 2 séances par jour (14:00 VF, 19:00 VO), lundi, mardi... » */
function resumeHoraires(f){
  const n = f.seances.length;
  return (n===1 ? t("adm_seance_1") : t("adm_seances_n",{n}))+' ('+f.seances.map(([h,v]) => h+' '+verTxt(v)).join(", ")+'), '+
    (joursDe(f).length < 7 ? SEMAINE.filter(j => joursDe(f).includes(j)).map(nomJour).join(", ") : t("adm_tous_jours"));
}
/* Une ligne de la liste des films (à l'affiche ou à venir) avec ses boutons */
function ligneAdmin(f, type){
  const info = type==="film" ? t("salle_n",{n:f.salle})+' · '+resumeHoraires(f) : t("sortie",{d:dateLongue(parseYmd(f.sortie))});
  return '<article class="liste-film"><div style="width:64px;flex:none">'+affiche(f,"64px",false,false)+'</div>'+
  '<div style="flex:1 1 280px;min-width:0"><h2 style="margin:0;font:600 24px var(--serif)">'+esc(f.titre)+'</h2>'+
  '<p style="margin:4px 0 0;color:var(--doux);font-size:15px">'+genreTxt(f.genre)+', '+dureeTxt(f.duree)+(f.annee ? ', '+esc(f.annee) : '')+'</p>'+
  '<p style="margin:2px 0 0;color:var(--clair);font-size:15px">'+info+'</p></div>'+
  '<div style="display:flex;flex-wrap:wrap;gap:10px">'+
   (type==="bientot" ? '<button type="button" class="btn btn-contour" data-action="adm-affiche" data-id="'+f.id+'">'+t("adm_a_laffiche")+'</button>' : '')+
   '<a href="#/admin/'+(type==="film"?"film":"prochain")+'/'+f.id+'" class="btn" aria-label="'+esc(t("adm_modifier")+' : '+f.titre)+'">'+t("adm_modifier")+'</a>'+
   '<button type="button" class="btn btn-contour" data-action="adm-suppr" data-type="'+type+'" data-id="'+f.id+'" aria-label="'+esc(t("adm_supprimer")+' : '+f.titre)+'">'+t("adm_supprimer")+'</button>'+
  '</div></article>';
}

/* Une ligne « horaire » du formulaire : heure + version + bouton pour la supprimer */
function ligneHoraire(h, v){
  return '<div class="ligne-horaire"><label>'+t("adm_heure")+' <input type="time" class="h-heure" value="'+esc(h||"")+'" min="10:00" max="23:59"></label>'+
  '<label>'+t("version")+' <select class="h-version"><option value="VF"'+(v==="VF"?" selected":"")+'>'+t("vf_long")+'</option><option value="VO"'+(v==="VO"?" selected":"")+'>'+t("vo_long")+'</option></select></label>'+
  '<button type="button" class="btn btn-contour" data-action="adm-suppr-horaire">'+t("adm_suppr_horaire")+'</button></div>';
}

/* Formulaire d'un film. type = "film" (à l'affiche) ou "bientot" (à venir) ; id = identifiant ou "nouveau" */
function formFilm(type, id){
  const estFilm = type==="film", liste = estFilm ? FILMS : BIENTOT, onglet = estFilm ? "films" : "bientot";
  const f = id==="nouveau" ? null : liste.find(x => x.id === id);
  if (id!=="nouveau" && !f) return cadreAdmin(onglet, '<p class="sous">'+t("film_inconnu")+'</p>');
  /* Valeurs de départ d'un nouveau film */
  const v = f || { titre:"", annee:"", genre:"drame", duree:"", age:"tp", pays:"fr", salle:1, real:"", avec:"", bg:"#2B2F36", fg:"#F1EDE4",
                   seances:[["20:30","VO"]], jours:null, syn:{fr:"",de:""}, sortie: ymd(addDays(today0(), 14)) };
  const champ = (cle, label, type, val, err, extra) => '<div class="champ" id="c-'+cle+'"><label for="'+cle+'">'+label+'</label><input id="'+cle+'" type="'+type+'" value="'+esc(val==null?"":val)+'"'+(err?' aria-describedby="e-'+cle+'"':'')+' '+(extra||'')+'>'+(err?'<span class="erreur" id="e-'+cle+'">'+err+'</span>':'')+'</div>';
  const choix = (cle, label, vals, cur, txt) => '<div class="champ"><label for="'+cle+'">'+label+'</label><select id="'+cle+'">'+vals.map(x => '<option value="'+x+'"'+(String(cur)===String(x)?" selected":"")+'>'+txt(x)+'</option>').join("")+'</select></div>';
  const texte = (cle, label, val) => '<div class="champ" id="c-'+cle+'"><label for="'+cle+'">'+label+'</label><textarea id="'+cle+'" rows="4">'+esc(val||"")+'</textarea></div>';
  const sortieIso = v.sortie ? v.sortie.slice(0,4)+"-"+v.sortie.slice(4,6)+"-"+v.sortie.slice(6,8) : "";
  const titre = f ? t("adm_modif_film",{t:esc(f.titre)}) : (estFilm ? t("adm_nouveau_film") : t("adm_ajouter_bientot"));
  return cadreAdmin(onglet,
  '<h2 class="titre-section" style="font-size:40px;margin-bottom:24px">'+titre+'</h2>'+
  '<div class="resa"><form id="form-film" class="panneau resa-salle" novalidate data-type="'+type+'" data-id="'+esc(id)+'" style="display:flex;flex-direction:column;gap:20px">'+
   '<div id="adm-erreur" role="alert"></div>'+
   champ("ftitre", t("adm_titre"), "text", v.titre, t("err_titre"))+
   '<div class="form-grille">'+champ("freal", t("adm_real"), "text", v.real, t("err_real"))+champ("favec", t("adm_avec"), "text", v.avec)+'</div>'+
   '<div class="form-grille">'+champ("fannee", t("adm_annee"), "number", v.annee, t("err_annee"), 'min="1890" max="2100" inputmode="numeric"')+
     champ("fduree", t("adm_duree"), "number", v.duree, t("err_duree"), 'min="1" max="400" inputmode="numeric"')+'</div>'+
   '<div class="form-grille">'+choix("fgenre", t("adm_genre"), GENRES, v.genre, genreTxt)+choix("fage", t("adm_age"), ["tp","6","12","16"], v.age, ageTxt)+
     choix("fpays", t("adm_pays"), ["fr","de","autre"], v.pays, p => t("pays_"+p))+
     (estFilm ? choix("fsalle", t("adm_salle"), [1,2,3,4], v.salle, n => t("salle_n",{n})) : champ("fsortie", t("adm_sortie"), "date", sortieIso, t("err_sortie")))+'</div>'+
   (estFilm ?
     '<fieldset><legend>'+t("adm_horaires")+'</legend><div id="horaires" style="display:flex;flex-direction:column;gap:12px">'+v.seances.map(([h,ver]) => ligneHoraire(h, ver)).join("")+'</div>'+
     '<p style="margin:12px 0 0"><button type="button" class="pilule" data-action="adm-ajout-horaire">'+t("adm_ajout_horaire")+'</button></p></fieldset>'+
     '<fieldset><legend>'+t("adm_jours")+'</legend><div class="cases-jours">'+SEMAINE.map(j => '<label class="case"><input type="checkbox" class="f-jour" value="'+j+'"'+(joursDe(v).includes(j)?" checked":"")+'>'+nomJour(j)+'</label>').join("")+'</div></fieldset>' : '')+
   texte("fsynfr", t("adm_syn_fr"), v.syn.fr)+texte("fsynde", t("adm_syn_de"), v.syn.de)+
   '<fieldset><legend>'+t("adm_couleurs")+'</legend><div style="display:flex;flex-wrap:wrap;gap:20px">'+champ("fbg", t("adm_fond"), "color", v.bg)+champ("ffg", t("adm_texte"), "color", v.fg)+'</div></fieldset>'+
   '<div style="display:flex;flex-wrap:wrap;gap:12px"><button type="submit" class="btn">'+t("adm_enregistrer")+'</button><a href="#/admin/'+onglet+'" class="btn btn-contour">'+t("adm_annuler")+'</a></div>'+
  '</form>'+
  '<aside style="flex:0 1 240px"><h3 style="margin:0 0 12px;font:600 18px var(--sans)">'+t("adm_apercu")+'</h3><div id="apercu">'+affiche(Object.assign({}, v, {id: f ? f.id : "apercu", titre: v.titre || "…"}), "100%", true, false)+'</div></aside></div>');
}

/* Les pages de l'admin */
const admin = {};
admin.films = () => cadreAdmin("films", '<p style="margin:0 0 8px"><a href="#/admin/film/nouveau" class="btn">'+t("adm_ajouter_film")+'</a></p>'+
  (FILMS.length ? FILMS.map(f => ligneAdmin(f, "film")).join("") : '<p class="sous">'+t("adm_aucun_film")+'</p>'));
admin.bientot = () => cadreAdmin("bientot", '<p style="margin:0 0 8px"><a href="#/admin/prochain/nouveau" class="btn">'+t("adm_ajouter_bientot")+'</a></p>'+
  (BIENTOT.length ? bientotTries().map(f => ligneAdmin(f, "bientot")).join("") : '<p class="sous">'+t("adm_aucun_film")+'</p>'));
/* Tarifs, films du « Ciné franco-allemand », noms du générique, remise à zéro */
admin.site = () => {
  const films = (pays, cur) => '<option value="">'+t("adm_aucun")+'</option>'+FILMS.filter(f => pays==="de" ? f.pays==="de" : f.pays!=="de").map(f => '<option value="'+f.id+'"'+(cur===f.id?" selected":"")+'>'+esc(f.titre)+'</option>').join("");
  const prix = k => '<div class="champ" id="c-p'+k+'"><label for="p'+k+'">'+t("t_"+k)+'</label><input id="p'+k+'" type="number" min="0" max="50" step="0.5" inputmode="decimal" value="'+PRIX[k]+'" aria-describedby="e-p'+k+'"><span class="erreur" id="e-p'+k+'">'+t("err_prix")+'</span></div>';
  return cadreAdmin("site",
  '<form id="form-site" class="panneau" novalidate style="display:flex;flex-direction:column;gap:28px;max-width:820px">'+
   '<fieldset><legend>'+t("adm_tarifs")+'</legend><div class="form-grille">'+prix("plein")+prix("reduit")+prix("enfant")+'</div></fieldset>'+
   '<fieldset><legend>'+t("adm_fa")+'</legend><p style="margin:0 0 12px;color:var(--doux);font-size:15px">'+t("adm_fa_aide")+'</p><div class="form-grille">'+
     '<div class="champ"><label for="fafr">'+t("adm_fa_fr")+'</label><select id="fafr">'+films("fr", SITE.fa.fr)+'</select></div>'+
     '<div class="champ"><label for="fade">'+t("adm_fa_de")+'</label><select id="fade">'+films("de", SITE.fa.de)+'</select></div></div></fieldset>'+
   '<fieldset><legend>'+t("adm_generique")+'</legend><div class="form-grille">'+
     '<div class="champ"><label for="crfr">'+t("adm_cl_fr")+'</label><input id="crfr" value="'+esc(SITE.credits.fr)+'"></div>'+
     '<div class="champ"><label for="crde">'+t("adm_cl_de")+'</label><input id="crde" value="'+esc(SITE.credits.de)+'"></div></div></fieldset>'+
   '<div><button type="submit" class="btn">'+t("adm_enregistrer")+'</button></div></form>'+
  '<div class="panneau" style="margin-top:32px;max-width:820px"><h2 style="margin:0 0 8px;font:700 24px var(--serif)">'+t("adm_reset")+'</h2><p style="margin:0 0 16px;color:var(--doux)">'+t("adm_reset_aide")+'</p>'+
  '<button type="button" class="btn btn-contour" data-action="adm-reset">'+t("adm_reset")+'</button></div>');
};
/* Toutes les réservations, triées par date de séance */
admin.reservations = () => {
  const cle = r => r.seance.split("_").slice(1).join("");
  const rs = reservations().slice().sort((a,b) => cle(a) < cle(b) ? -1 : 1);
  return cadreAdmin("reservations", rs.length ? rs.map(r => {
    const [fid, d, h] = r.seance.split("_"), f = film(fid);
    return '<article class="liste-film"><div style="flex:1 1 320px;min-width:0"><h2 style="margin:0;font:600 22px var(--serif)">'+(f ? esc(f.titre) : t("adm_film_suppr"))+'</h2>'+
    '<p style="margin:4px 0 0;color:var(--clair)">'+dateLongue(parseYmd(d))+', '+h.slice(0,2)+':'+h.slice(2)+(f ? ', '+minus(t("salle_n",{n:f.salle})) : '')+'</p>'+
    '<p style="margin:2px 0 0;color:var(--doux);font-size:15px">'+esc(r.code)+' · '+esc(r.nom)+' ('+esc(r.email)+') · '+t("places")+' '+esc(triPlaces(r.places).join(", "))+' · '+euros(r.total)+'</p></div>'+
    '<button type="button" class="btn btn-contour" data-action="annuler" data-code="'+esc(r.code)+'">'+t("annuler_resa")+'</button></article>';
  }).join("") : '<p class="sous">'+t("adm_aucune_resa")+'</p>');
};
/* Messages envoyés avec le formulaire de contact (du plus récent au plus ancien) */
admin.messages = () => {
  const ms = store.get("messages", []), l = Array.isArray(ms) ? ms.slice().reverse() : [];
  const quand = d => new Intl.DateTimeFormat(lang==="de"?"de-DE":"fr-FR",{dateStyle:"long",timeStyle:"short"}).format(new Date(d));
  return cadreAdmin("messages", l.length ? l.map(m => '<article class="liste-film" style="align-items:flex-start"><div style="flex:1 1 320px;min-width:0">'+
    '<h2 style="margin:0;font:600 20px var(--sans)">'+esc(m.nom)+' <span style="font-weight:400;color:var(--doux);font-size:15px">'+esc(m.email)+'</span></h2>'+
    '<p style="margin:2px 0 0;color:var(--doux);font-size:14px">'+esc(quand(m.date))+'</p><p style="margin:10px 0 0;color:var(--clair);white-space:pre-line">'+esc(m.message)+'</p></div>'+
    '<button type="button" class="btn btn-contour" data-action="adm-suppr-msg" data-date="'+esc(m.date)+'">'+t("adm_msg_suppr")+'</button></article>').join("")
    : '<p class="sous">'+t("adm_aucun_msg")+'</p>');
};
/* #/admin, #/admin/films, #/admin/film/<id>, #/admin/prochain/<id>, #/admin/site... */
pages.admin = (arg, arg2) => {
  if (arg==="film" || arg==="prochain") return formFilm(arg==="film" ? "film" : "bientot", arg2 || "nouveau");
  const nom = arg || "films";
  return Object.prototype.hasOwnProperty.call(admin, nom) ? admin[nom]() : pageMessage(t("introuvable"));
};

function pageMessage(msg){ return '<section class="section"><div class="wrap"><h1 class="titre-section" tabindex="-1">'+msg+'</h1><p style="margin-top:24px"><a href="#/" class="btn">'+t("accueil")+'</a></p></div></section>'; }


/* ---------- Routeur ---------- */
/* Lit l'adresse : « #/film/amelie » donne { nom: "film", arg: "amelie" } */
function route(){
  const parts = (location.hash.replace(/^#\/?/,"") || "").split("/");
  return { nom: parts[0] || "accueil", arg: parts[1], arg2: parts[2] };
}
let derniereRoute = "";
/* Affiche la page correspondant à l'adresse dans <main id="app">,
   met à jour le menu, le titre de l'onglet, et place le focus sur le titre (accessibilité). */
function afficher(garderFocus){
  const r = route(); const app = $("#app");
  const fn = Object.prototype.hasOwnProperty.call(pages, r.nom) ? pages[r.nom] : null;
  if (r.nom==="film" && derniereRoute!==location.hash) etat.jourFilm = 0;
  app.innerHTML = fn ? fn(r.arg, r.arg2) : pageMessage(t("introuvable"));
  /* Noms des classes dans le générique (modifiables dans l'admin) */
  $("#credit-fr").textContent = SITE.credits.fr; $("#credit-de").textContent = SITE.credits.de;
  $$(".nav a, .compte").forEach(a => a.toggleAttribute("aria-current", a.dataset.nav===r.nom || (r.nom==="film"&&a.dataset.nav==="programme")));
  $$("[data-nav]").forEach(a => { if (a.hasAttribute("aria-current")) a.setAttribute("aria-current","page"); });
  const titres = {accueil:"",programme:t("nav_prog"),prochainement:t("prochainement"),tarifs:t("tarifs"),infos:t("infos"),compte:t("nav_compte"),reserver:t("e_places"),paiement:t("paiement"),billet:t("e_billet"),mentions:t("mentions"),admin:t("admin")};
  const f = r.nom==="film" && film(r.arg);
  document.title = (f ? f.titre+" – " : (Object.prototype.hasOwnProperty.call(titres, r.nom) && titres[r.nom] ? titres[r.nom]+" – " : "")) + "Kino & Co";
  if (!garderFocus){
    if (derniereRoute !== location.hash){
      window.scrollTo({top:0, left:0, behavior:"instant"}); const h = $("h1", app); if (h && derniereRoute) h.focus({preventScroll:true});
      /* #/infos/contact ou #/infos/acces (liens du pied de page) : on va directement à la bonne partie */
      const cible = r.nom==="infos" && (r.arg==="contact" || r.arg==="acces") && $("#"+r.arg);
      if (cible){ cible.scrollIntoView({behavior:"instant"}); const h2 = $("h2", cible); if (h2){ h2.setAttribute("tabindex","-1"); h2.focus({preventScroll:true}); } }
    }
  }
  derniereRoute = location.hash;
  $("#entete").classList.remove("ouvert"); $("#burger").setAttribute("aria-expanded","false");
  lierFormulaires();
}
/* Redessine la page actuelle sans remonter en haut, et remet le focus sur le bouton cliqué */
function rerendre(selecteurFocus){
  const y = window.scrollY; afficher(true); window.scrollTo({top:y, left:0, behavior:"instant"});
  if (selecteurFocus){ const el = $(selecteurFocus); if (el) el.focus({preventScroll:true}); }
}
/* Traduit les textes fixes (en-tête, pied de page) qui ont un attribut data-t */
function appliquerLangue(){
  document.documentElement.lang = lang;
  $$("[data-t]").forEach(el => { el.textContent = t(el.dataset.t); });
  $$("[data-t-aria]").forEach(el => el.setAttribute("aria-label", t(el.dataset.tAria)));
  $$("[data-lang]").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang===lang));
}


/* Un seul écouteur pour tous les clics : on regarde l'attribut data-action
   de l'élément cliqué pour savoir quoi faire. */
/* ---------- Actions ---------- */
document.addEventListener("click", e => {
  /* Clic sur le fond sombre autour de la bande-annonce : on ferme la fenêtre */
  if (e.target.id==="dlg-bande"){ e.target.close(); return; }
  const el = e.target.closest("[data-action],[data-lang],#burger,#dlg-fermer"); if (!el) return;
  if (el.id==="burger"){ const o = $("#entete").classList.toggle("ouvert"); el.setAttribute("aria-expanded", o); return; }
  if (el.id==="dlg-fermer"){ $("#dlg-bande").close(); return; }
  if (el.dataset.lang){ lang = el.dataset.lang; store.set("lang", lang); appliquerLangue(); rerendre('[data-lang="'+lang+'"]'); return; }
  const a = el.dataset.action;
  if (a==="pause"){ etat.pause = !etat.pause; rerendre('[data-action="pause"]'); }
  else if (a==="jour"){ etat[el.dataset.cle] = +el.dataset.i; rerendre('[data-action="jour"][data-i="'+el.dataset.i+'"]'); }
  else if (a==="vue"){ etat.vue = el.dataset.v; rerendre('[data-action="vue"][data-v="'+el.dataset.v+'"]'); }
  else if (a==="onglet-compte"){ etat.onglet = el.dataset.v; rerendre('[data-action="onglet-compte"][data-v="'+el.dataset.v+'"]'); }
  else if (a==="bande"){ $("#dlg-titre").textContent = el.dataset.titre; $("#dlg-bande").showModal(); }
  else if (a==="siege"){
    const p = el.dataset.p, b = brouillon, i = b.places.indexOf(p);
    b.max = false; b.conflit = false; b.expire = false;
    if (i>=0){ b.places.splice(i,1); ajusterTarifs(b); if (!b.places.length) b.debut = null; }
    else if (b.places.length>=8){ b.max = true; }
    /* Première place choisie : le minuteur de 10 minutes démarre */
    else { if (!b.places.length) b.debut = Date.now(); b.places.push(p); b.tarifs.plein++; }
    store.set("brouillon", b); rerendre('[data-p="'+p+'"]');
  }
  else if (a==="tarif"){
    const b = brouillon, k = el.dataset.k, d = +el.dataset.d, tf = b.tarifs, somme = tf.plein+tf.reduit+tf.enfant;
    if (d<0 && tf[k]>0) tf[k]--; if (d>0 && somme<b.places.length) tf[k]++;
    store.set("brouillon", b); rerendre('[data-action="tarif"][data-k="'+k+'"][data-d="'+d+'"]:not([disabled])');
  }
  else if (a==="vers-paiement"){ location.hash = "#/paiement"; }
  else if (a==="imprimer"){ window.print(); }
  else if (a==="prevenir"){ const s = store.get("prevenir", []), id = el.dataset.id, i = s.indexOf(id); if (i>=0) s.splice(i,1); else s.push(id); store.set("prevenir", s); rerendre('[data-action="prevenir"][data-id="'+id+'"]'); }
  else if (a==="deconnexion"){ store.set("utilisateur", null); rerendre(); }
  /* --- Admin --- */
  else if (a==="adm-ajout-horaire"){ const z = $("#horaires"); z.insertAdjacentHTML("beforeend", ligneHoraire("20:30","VO")); const hs = $$(".h-heure", z); hs[hs.length-1].focus(); }
  else if (a==="adm-suppr-horaire"){ el.closest(".ligne-horaire").remove(); $('[data-action="adm-ajout-horaire"]').focus(); }
  else if (a==="adm-suppr"){
    const estFilm = el.dataset.type==="film", liste = estFilm ? FILMS : BIENTOT, i = liste.findIndex(x => x.id===el.dataset.id); if (i<0) return;
    const f = liste[i];
    if (!window.confirm(t("adm_confirm_suppr",{t:f.titre}) + (estFilm ? " "+t("adm_confirm_resa") : ""))) return;
    liste.splice(i, 1);
    /* Film supprimé : on annule aussi ses réservations et la réservation en cours */
    if (estFilm){ store.set("reservations", reservations().filter(r => r.seance.split("_")[0] !== f.id)); if (brouillon && brouillon.seance.split("_")[0]===f.id){ brouillon = null; store.set("brouillon", null); } }
    sauverDonnees(); flash = t("adm_supprime",{t:esc(f.titre)}); rerendre("h1");
  }
  else if (a==="adm-affiche"){
    /* Film à venir -> à l'affiche : salle 1, une séance à 20:30, puis on ouvre son formulaire pour choisir */
    const i = BIENTOT.findIndex(x => x.id===el.dataset.id); if (i<0) return;
    const b = BIENTOT.splice(i, 1)[0];
    const f = { id:b.id, titre:b.titre, annee:b.annee, genre:b.genre, duree:b.duree, age:b.age, pays:b.pays||"fr", salle:1, bg:b.bg, fg:b.fg, real:b.real, avec:b.avec, seances:[["20:30","VO"]], jours:null, syn:b.syn };
    FILMS.push(f); sauverDonnees(); flash = t("adm_mis_affiche",{t:esc(f.titre)}); location.hash = "#/admin/film/"+f.id;
  }
  else if (a==="adm-reset"){
    if (!window.confirm(t("adm_reset_confirm"))) return;
    try { localStorage.removeItem("kino:donnees"); } catch(err){}
    chargerDonnees(); flash = t("adm_reset_ok"); rerendre("h1");
  }
  else if (a==="adm-suppr-msg"){ const ms = store.get("messages", []); store.set("messages", (Array.isArray(ms) ? ms : []).filter(m => m.date !== el.dataset.date)); rerendre("h1"); }
  else if (a==="effacer"){
    /* Efface toutes les données du site (clés « kino: ») de ce navigateur, sauf le choix de langue */
    try { Object.keys(localStorage).filter(k => k.startsWith("kino:") && k !== "kino:donnees").forEach(k => localStorage.removeItem(k)); } catch(err){}
    store.set("lang", lang); brouillon = null;
    rerendre('[data-action="effacer"]'); const m = $("#ml-msg"); if (m) m.innerHTML = '<p class="message-ok" style="margin:16px 0 0">'+t("ml_efface")+'</p>';
  }
  else if (a==="annuler" && route().nom==="admin"){ store.set("reservations", reservations().filter(r => r.code!==el.dataset.code)); flash = t("annulee"); rerendre("h1"); }
  else if (a==="annuler"){ store.set("reservations", reservations().filter(r => r.code!==el.dataset.code)); rerendre(); const m = $("#compte-msg"); if (m) m.innerHTML = '<p class="message-ok" style="margin:16px 0">'+t("annulee")+'</p>'; }
});
/* Admin : l'aperçu de l'affiche change pendant qu'on tape le titre ou qu'on choisit les couleurs */
document.addEventListener("input", e => {
  const ff = e.target.closest && e.target.closest("#form-film"); if (!ff) return;
  const id = ff.dataset.id==="nouveau" ? "apercu" : ff.dataset.id;
  $("#apercu").innerHTML = affiche({ id, titre: $("#ftitre").value.trim() || "…", real: $("#freal").value.trim(), annee: $("#fannee").value.trim(), bg: $("#fbg").value, fg: $("#ffg").value }, "100%", true, false);
});
/* Onglets au clavier : flèches gauche/droite, Début et Fin pour changer d'onglet */
document.addEventListener("keydown", e => {
  const tab = e.target.closest && e.target.closest('[role="tab"]'); if (!tab) return;
  const tous = $$('[role="tab"]', tab.parentElement), i = tous.indexOf(tab);
  let j = null;
  if (e.key==="ArrowRight") j = (i+1) % tous.length;
  else if (e.key==="ArrowLeft") j = (i-1+tous.length) % tous.length;
  else if (e.key==="Home") j = 0;
  else if (e.key==="End") j = tous.length-1;
  if (j===null) return;
  e.preventDefault(); tous[j].click();
});
/* Changement des menus déroulants (filtres genre et version) */
document.addEventListener("change", e => {
  const el = e.target;
  if (el.dataset.action==="genre"){ etat.genre = el.value; rerendre('[data-action="genre"]'); }
  if (el.dataset.action==="version"){ etat.version = el.value; rerendre('[data-action="version"]'); }
});


/* ---------- Formulaires ---------- */
/* marquer() affiche ou cache l'erreur d'un champ ; emailOk() vérifie une adresse e-mail */
function marquer(id, ok){ const c = $("#c-"+id); if (c) c.classList.toggle("en-erreur", !ok); const i = $("#"+id); if (i) i.setAttribute("aria-invalid", !ok); return ok; }
const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
/* Branche les formulaires de la page affichée (paiement, contact, compte).
   Appelée à chaque affichage car le HTML des pages est recréé. */
function lierFormulaires(){
  const fp = $("#form-paiement");
  if (fp) fp.addEventListener("submit", e => {
    e.preventDefault();
    const v = id => $("#"+id).value.trim();
    /* Date d'expiration : bon format, et pas déjà passée (une carte « 12/26 » marche jusqu'à fin décembre 2026) */
    const expFormat = /^(0[1-9]|1[0-2])\/\d{2}$/.test(v("exp"));
    const expPassee = expFormat && (() => { const [m,a] = v("exp").split("/").map(Number); return new Date(2000+a, m, 1) <= new Date(); })();
    $("#e-exp").textContent = expPassee ? t("err_exp_passe") : t("err_exp");
    const ok = [marquer("nom", v("nom").length>1), marquer("email", emailOk(v("email"))), marquer("carte", /^\d{16}$/.test(v("carte").replace(/\s/g,""))), marquer("exp", expFormat && !expPassee), marquer("cvc", /^\d{3}$/.test(v("cvc")))];
    if (ok.includes(false)){ const premier = $(".en-erreur input"); if (premier) premier.focus(); return; }
    const b = brouillon, lettres = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    /* Les 10 minutes sont passées pendant qu'on remplissait le formulaire */
    if (expirerSiBesoin()){ rerendre(); return; }
    /* La séance a commencé pendant qu'on remplissait le formulaire : on réaffiche la page (message d'erreur) */
    const sc = seanceParId(b.seance); if (!sc || estPassee(sc)){ rerendre(); return; }
    /* Une place a été prise entre-temps : retour au plan de salle, qui l'enlève et prévient la personne */
    const pris = placesPrises(b.seance); if (b.places.some(p => pris.has(p))){ location.hash = "#/reserver/"+b.seance; return; }
    /* Code de réservation au hasard, en vérifiant qu'il n'existe pas déjà */
    let code; do { code = "KC-"; for (let i=0;i<6;i++) code += lettres[Math.floor(Math.random()*lettres.length)]; } while (reservations().some(x => x.code === code));
    const u = store.get("utilisateur", null);
    /* client = e-mail du compte connecté : la réservation apparaîtra dans « Mes réservations » */
    const r = { code, seance:b.seance, places:triPlaces(b.places), tarifs:b.tarifs, total:totalDe(b.tarifs), nom:v("nom"), email:v("email"), client: u ? u.email : v("email"), creee:new Date().toISOString() };
    const all = reservations(); all.push(r); store.set("reservations", all);
    if (!u) store.set("utilisateur", { nom:r.nom, email:r.email });
    brouillon = null; store.set("brouillon", null);
    location.hash = "#/billet/"+code;
  });
  const fc = $("#form-contact");
  if (fc) fc.addEventListener("submit", e => {
    e.preventDefault();
    const ok = [marquer("cnom", $("#cnom").value.trim().length>1), marquer("cmail", emailOk($("#cmail").value.trim())), marquer("cmsg", $("#cmsg").value.trim().length>0)];
    if (ok.includes(false)){ $("#contact-ok").innerHTML = ""; const premier = $(".en-erreur input, .en-erreur textarea"); if (premier) premier.focus(); return; }
    /* Le message est gardé pour la page admin (plus tard : envoyé au serveur) */
    const ms = store.get("messages", []), liste = Array.isArray(ms) ? ms : [];
    liste.push({ nom:$("#cnom").value.trim(), email:$("#cmail").value.trim(), message:$("#cmsg").value.trim(), date:new Date().toISOString() });
    store.set("messages", liste);
    fc.reset(); $("#contact-ok").innerHTML = '<p class="message-ok">'+t("envoye")+'</p>';
  });
  /* Admin : enregistrer un film (à l'affiche ou à venir) */
  const ff = $("#form-film");
  if (ff) ff.addEventListener("submit", e => {
    e.preventDefault();
    const estFilm = ff.dataset.type==="film", id = ff.dataset.id, v = c => $("#"+c).value.trim();
    const annee = v("fannee"), duree = Number(v("fduree"));
    /* Champs simples : marqués en rouge s'ils sont mal remplis */
    const ok = [marquer("ftitre", v("ftitre").length>0), marquer("freal", v("freal").length>0),
      marquer("fannee", annee==="" || (/^\d{4}$/.test(annee) && +annee>=1890 && +annee<=2100)),
      marquer("fduree", Number.isInteger(duree) && duree>=1 && duree<=400)];
    if (!estFilm) ok.push(marquer("fsortie", /^\d{4}-\d{2}-\d{2}$/.test(v("fsortie"))));
    /* Autres erreurs : affichées ensemble dans un cadre en haut du formulaire */
    const erreurs = [];
    $("#c-fsynfr").classList.toggle("en-erreur", !v("fsynfr")); $("#c-fsynde").classList.toggle("en-erreur", !v("fsynde"));
    if (!v("fsynfr") || !v("fsynde")) erreurs.push(t("err_syn"));
    const base = { titre:v("ftitre"), annee: annee ? +annee : null, genre:v("fgenre"), duree, age:v("fage"), pays:v("fpays"), real:v("freal"), avec:v("favec"),
                   bg:$("#fbg").value, fg:$("#ffg").value, syn:{ fr:v("fsynfr"), de:v("fsynde") } };
    const nouvId = id==="nouveau" ? nouvelId(base.titre) : id;
    let nouveau;
    if (estFilm){
      const seances = $$(".ligne-horaire").map(l => [$(".h-heure", l).value, $(".h-version", l).value]).sort((a,b) => (a[0] < b[0] ? -1 : 1));
      if (!seances.length) erreurs.push(t("err_horaires"));
      else if (seances.some(([h]) => !/^\d{2}:\d{2}$/.test(h) || toMin(h) < 600 || toMin(h) + (duree||0) > 24*60+30)) erreurs.push(t("err_heure"));
      let jours = $$(".f-jour").filter(c => c.checked).map(c => +c.value);
      if (!jours.length) erreurs.push(t("err_jours"));
      if (jours.length===7) jours = null;
      nouveau = Object.assign({ id:nouvId, salle:+v("fsalle"), seances, jours }, base);
      /* Salle déjà occupée à ce moment-là ? (seulement si le reste est correct) */
      if (!erreurs.length && !ok.includes(false)){ const c = conflitSalle(nouveau); if (c) erreurs.push(c); }
    } else {
      nouveau = Object.assign({ id:nouvId, sortie: v("fsortie").replace(/-/g,"") }, base);
    }
    $("#adm-erreur").innerHTML = erreurs.length ? '<div class="alerte">'+erreurs.map(x => '<p style="margin:0">'+esc(x)+'</p>').join("")+'</div>' : "";
    if (ok.includes(false) || erreurs.length){
      const premier = $(".en-erreur input, .en-erreur textarea");
      if (premier) premier.focus(); else $("#adm-erreur").scrollIntoView({block:"center"});
      return;
    }
    /* Tout est bon : on remplace l'ancien film (ou on ajoute le nouveau) et on enregistre */
    const liste = estFilm ? FILMS : BIENTOT, i = liste.findIndex(x => x.id === nouveau.id);
    if (i>=0) liste[i] = nouveau; else liste.push(nouveau);
    sauverDonnees(); flash = t("adm_enregistre",{t:esc(nouveau.titre)});
    location.hash = "#/admin/"+(estFilm ? "films" : "bientot");
  });
  /* Admin : tarifs, ciné franco-allemand, générique */
  const fsite = $("#form-site");
  if (fsite) fsite.addEventListener("submit", e => {
    e.preventDefault();
    const prix = k => parseFloat($("#p"+k).value), cles = ["plein","reduit","enfant"];
    const ok = cles.map(k => marquer("p"+k, prix(k)>=0 && prix(k)<=50));
    if (ok.includes(false)){ const p = $(".en-erreur input"); if (p) p.focus(); return; }
    cles.forEach(k => { PRIX[k] = Math.round(prix(k)*100)/100; });
    SITE.fa = { fr: $("#fafr").value, de: $("#fade").value };
    SITE.credits = { fr: $("#crfr").value.trim(), de: $("#crde").value.trim() };
    sauverDonnees(); flash = t("adm_site_ok"); rerendre("h1");
  });
  const fu = $("#form-compte");
  if (fu) fu.addEventListener("submit", e => {
    e.preventDefault();
    const mail = $("#umail").value.trim(), nomEl = $("#unom");
    const ok = [marquer("umail", emailOk(mail))]; if (nomEl) ok.unshift(marquer("unom", nomEl.value.trim().length>1));
    ok.push(marquer("umdp", $("#umdp").value.length>=6));
    if (ok.includes(false)){ const premier = $(".en-erreur input"); if (premier) premier.focus(); return; }
    const nom = nomEl ? nomEl.value.trim() : (mail.split("@")[0].replace(/[._-]/g," ").replace(/\b\w/g, c=>c.toUpperCase()));
    store.set("utilisateur", { nom, email: mail }); rerendre();
  });
}


/* ---------- Démarrage ---------- */
/* Quand l'adresse change (clic sur un lien), on affiche la nouvelle page */
/* Lien « Aller au contenu » : on met le focus sur le contenu sans changer l'adresse
   (sinon le routeur croyait qu'on demandait une page « app », qui n'existe pas) */
$('a[href="#app"]').addEventListener("click", e => { e.preventDefault(); $("#app").focus(); });
/* ---------- Horloge ---------- */
/* Met à jour les séances quand l'heure change, sans recharger la page :
   « Prochaine séance à… » sous les affiches, grille ou liste du jour (ligne « maintenant », séances passées grisées),
   séances de la fiche film. On ne touche pas une zone où se trouve le focus clavier, pour ne pas le perdre. */
function majSeances(){
  $$(".carte-film").forEach(a => { const f = film(a.getAttribute("href").split("/")[2]), p = $(".p", a); if (f && p) p.textContent = prochaineSeance(f); });
  const z = $("#seances-jour");
  if (z && !z.contains(document.activeElement)){ const i = +z.dataset.i, j = jours()[i]; z.innerHTML = etat.vue==="grille" ? grille(j, i===0) : liste(j, z.dataset.h); }
  const zf = $("#seances-film");
  if (zf && !zf.contains(document.activeElement)){ const f = film(zf.dataset.film); if (f) zf.innerHTML = seancesFilm(f, jours()[etat.jourFilm]); }
}
/* Chaque seconde : minuteur des places gardées ; chaque nouvelle minute : mise à jour des séances */
let derniereMinute = nowMin();
setInterval(() => {
  const nom = route().nom;
  if (expirerSiBesoin()){ if (nom==="reserver" || nom==="paiement") rerendre(); }
  const el = $("#minuteur"); if (el && brouillon && brouillon.debut) el.textContent = mmss(brouillon.debut + GARDE - Date.now());
  if (nowMin() !== derniereMinute){ derniereMinute = nowMin(); majSeances(); }
}, 1000);

window.addEventListener("hashchange", () => afficher(false));
appliquerLangue();
afficher(false);
})();
