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
prochainement:"Prochainement",sortie:"Sortie le {d}",prevenir:"Me prévenir de la sortie",prevenu:"Vous serez prévenu",prochain_sub:"Les films qui arrivent bientôt dans nos salles.",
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
credits_intro:"Un site imaginé et construit par",c_design:"Conception et design",c_db:"Base de données",c_trad:"Traduction",c_trad_v:"Les deux classes, ensemble",c_data:"Affiches et données des films",c_data_v:"[TMDB, une fois l'API branchée]",
contact:"Contact",acces_horaires:"Accès et horaires",mentions:"Mentions légales",introuvable:"Cette page n'existe pas.",accueil:"Retour à l'accueil",
g_drame:"Drame",g_sf:"Science-fiction",g_comdram:"Comédie dramatique",g_comedie:"Comédie",g_thriller:"Thriller",g_horreur:"Horreur",g_animation:"Animation",g_aventure:"Aventure",
a_tp:"Tous publics",a_16:"Interdit aux moins de 16 ans",a_6:"Dès 6 ans",a_12:"Déconseillé aux moins de 12 ans",film_fr:"Film français",film_de:"Film allemand",
aller_contenu:"Aller au contenu",nav_aria:"Navigation principale",next_day:"Prochaine séance le {d}",place_1:"{n} place",place_n:"{n} places",
repartir_1:"Choisissez un tarif pour votre place.",err_exp_passe:"Cette carte est expirée.",err_msg:"Écrivez votre message.",err_mdp:"Le mot de passe doit contenir au moins 6 caractères.",
conflit:"Certaines de vos places viennent d'être réservées par quelqu'un d'autre. Choisissez-en d'autres.",
garde_info:"Vos places seront gardées 10 minutes.",garde_reste:"Places gardées pour vous encore {t}",expire:"Le temps est écoulé : vos places ont été libérées. Choisissez-les à nouveau.",
pmr_libre:"Place {s} pour fauteuil roulant, libre",pmr_choisie:"Place {s} pour fauteuil roulant, choisie",pmr_prise:"Place {s} pour fauteuil roulant, déjà réservée",pmr_legende:"Place pour fauteuil roulant",
ml_fictif_t:"Un cinéma imaginaire",ml_fictif:"Kino & Co n'existe pas : ce site a été réalisé dans le cadre d'un projet scolaire franco-allemand. Les films, les séances, les prix et l'adresse sont des exemples. Aucune place n'est vraiment vendue et aucun paiement n'est effectué.",
ml_editeur_t:"Qui a fait ce site ?",ml_editeur:"Le site a été conçu par une classe française (design, pages, programmation) et une classe allemande (base de données). Leurs noms figurent dans le générique, en bas de chaque page.",
ml_donnees_t:"Vos données",ml_donnees:"Ce site n'enregistre vos informations sur aucun serveur : votre compte, vos réservations et votre choix de langue restent uniquement dans ce navigateur. Seules les polices de caractères sont chargées depuis les serveurs de Google Fonts. Vous pouvez tout effacer à tout moment.",
ml_effacer:"Effacer mes données de ce navigateur",ml_efface:"Vos données ont été effacées de ce navigateur.",
ml_credits_t:"Crédits",ml_credits:"Polices Bodoni Moda et Schibsted Grotesk (Google Fonts, licence SIL Open Font License). Affiches : dessins temporaires réalisés pour le projet, en attendant les affiches officielles fournies par TMDB.",
ml_heberg_t:"Hébergement",ml_heberg:"Le site n'est pas encore publié sur Internet. L'hébergeur sera indiqué ici au moment de la mise en ligne."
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
prochainement:"Demnächst",sortie:"Start am {d}",prevenir:"Zum Kinostart benachrichtigen",prevenu:"Sie werden benachrichtigt",prochain_sub:"Filme, die bald in unseren Sälen laufen.",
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
credits_intro:"Eine Website, entworfen und gebaut von",c_design:"Konzept und Design",c_db:"Datenbank",c_trad:"Übersetzung",c_trad_v:"Beide Klassen gemeinsam",c_data:"Plakate und Filmdaten",c_data_v:"[TMDB, sobald die API angebunden ist]",
contact:"Kontakt",acces_horaires:"Anfahrt und Öffnungszeiten",mentions:"Impressum",introuvable:"Diese Seite gibt es nicht.",accueil:"Zur Startseite",
g_drame:"Drama",g_sf:"Science-Fiction",g_comdram:"Tragikomödie",g_comedie:"Komödie",g_thriller:"Thriller",g_horreur:"Horror",g_animation:"Animation",g_aventure:"Abenteuer",
a_tp:"Ohne Altersbeschränkung",a_16:"Ab 16 Jahren",a_6:"Ab 6 Jahren",a_12:"Ab 12 Jahren",film_fr:"Französischer Film",film_de:"Deutscher Film",
aller_contenu:"Zum Inhalt springen",nav_aria:"Hauptnavigation",next_day:"Nächste Vorstellung am {d}",place_1:"{n} Platz",place_n:"{n} Plätze",
repartir_1:"Wählen Sie einen Tarif für Ihren Platz.",err_exp_passe:"Diese Karte ist abgelaufen.",err_msg:"Bitte schreiben Sie Ihre Nachricht.",err_mdp:"Das Passwort muss mindestens 6 Zeichen haben.",
conflit:"Einige Ihrer Plätze wurden gerade von jemand anderem reserviert. Bitte wählen Sie andere.",
garde_info:"Ihre Plätze werden 10 Minuten für Sie reserviert.",garde_reste:"Ihre Plätze sind noch {t} für Sie reserviert",expire:"Die Zeit ist abgelaufen: Ihre Plätze wurden freigegeben. Bitte wählen Sie sie erneut.",
pmr_libre:"Rollstuhlplatz {s}, frei",pmr_choisie:"Rollstuhlplatz {s}, gewählt",pmr_prise:"Rollstuhlplatz {s}, bereits reserviert",pmr_legende:"Rollstuhlplatz",
ml_fictif_t:"Ein erfundenes Kino",ml_fictif:"Kino & Co gibt es nicht wirklich: Diese Website ist im Rahmen eines deutsch-französischen Schulprojekts entstanden. Filme, Vorstellungen, Preise und Adresse sind Beispiele. Es werden keine echten Plätze verkauft und keine Zahlungen ausgeführt.",
ml_editeur_t:"Wer hat diese Website gemacht?",ml_editeur:"Die Website wurde von einer französischen Klasse (Design, Seiten, Programmierung) und einer deutschen Klasse (Datenbank) entwickelt. Ihre Namen stehen im Abspann unten auf jeder Seite.",
ml_donnees_t:"Ihre Daten",ml_donnees:"Diese Website speichert Ihre Angaben auf keinem Server: Ihr Konto, Ihre Reservierungen und Ihre Sprachwahl bleiben nur in diesem Browser. Nur die Schriftarten werden von den Servern von Google Fonts geladen. Sie können alles jederzeit löschen.",
ml_effacer:"Meine Daten in diesem Browser löschen",ml_efface:"Ihre Daten wurden aus diesem Browser gelöscht.",
ml_credits_t:"Quellen",ml_credits:"Schriften Bodoni Moda und Schibsted Grotesk (Google Fonts, Lizenz SIL Open Font License). Plakate: vorläufige Zeichnungen für das Projekt, bis die offiziellen Plakate von TMDB eingebunden sind.",
ml_heberg_t:"Hosting",ml_heberg:"Die Website ist noch nicht im Internet veröffentlicht. Der Hosting-Anbieter wird hier angegeben, sobald sie online ist."
}};
/* t("cle") renvoie le texte dans la langue actuelle (le français si la traduction manque).
   Les {variables} sont remplacées : t("salle_n", {n:3}) donne « Salle 3 ». */
function t(k, vars){ let s = (T[lang] && T[lang][k]) || T.fr[k] || k; if (vars) for (const v in vars) s = s.split("{"+v+"}").join(vars[v]); return s; }
/* Met en minuscule seulement en français (en allemand les noms gardent leur majuscule : « Saal 3 ») */
const minus = s => lang==="de" ? s : s.toLowerCase();
/* « 1 place » / « 3 places » (et « 1 Platz » / « 3 Plätze » en allemand) */
const nbPlaces = n => t(n===1 ? "place_1" : "place_n", {n});

/* ---------- Données (exemples, à remplacer par la base de données) ---------- */
/* Prix des billets en euros */
const PRIX = { plein: 11.5, reduit: 8.5, enfant: 6 };
/* Dessins SVG temporaires des affiches (un par film), en attendant les vraies affiches TMDB */
const ART = {
nuits:'<circle cx="138" cy="70" r="22" fill="#F6E7C4"/><rect y="150" width="200" height="150" fill="#0B1A2A"/><path d="M20 152 Q100 100 180 152" fill="none" stroke="#050B14" stroke-width="5"/><g fill="#F6E7C4" opacity=".5"><rect x="126" y="162" width="24" height="1.5"/><rect x="120" y="172" width="36" height="1.5"/><rect x="130" y="184" width="16" height="1.5"/></g>',
orbite:'<circle cx="100" cy="330" r="150" fill="#3E2E7A"/><ellipse cx="100" cy="120" rx="80" ry="22" fill="none" stroke="#C9BCFF" stroke-width="1.5" transform="rotate(-14 100 120)"/><rect x="152" y="96" width="14" height="6" fill="#F6EFE4"/><rect x="140" y="98" width="10" height="2" fill="#F6EFE4"/><rect x="168" y="98" width="10" height="2" fill="#F6EFE4"/><g fill="#F6EFE4"><circle cx="30" cy="40" r="1"/><circle cx="170" cy="30" r="1.2"/><circle cx="60" cy="90" r=".8"/></g>',
sommer:'<circle cx="100" cy="170" r="56" fill="#F6C65B"/><rect y="170" width="200" height="130" fill="#7E3518"/><g fill="#2A1208"><circle cx="74" cy="148" r="5"/><rect x="70" y="153" width="9" height="18" rx="3"/><circle cx="98" cy="146" r="5"/><rect x="94" y="151" width="9" height="20" rx="3"/><circle cx="122" cy="149" r="5"/><rect x="118" y="154" width="9" height="17" rx="3"/></g>',
panique:'<g transform="rotate(-8 100 110)"><rect x="40" y="40" width="120" height="150" fill="#FBF6EA"/><g fill="#B7C4D8"><rect x="52" y="70" width="96" height="1.5"/><rect x="52" y="86" width="96" height="1.5"/><rect x="52" y="102" width="96" height="1.5"/><rect x="52" y="118" width="96" height="1.5"/><rect x="52" y="134" width="70" height="1.5"/></g><circle cx="128" cy="160" r="18" fill="none" stroke="#D3283A" stroke-width="3"/><text x="122" y="168" font-family="Bodoni Moda, serif" font-weight="700" font-size="20" fill="#D3283A">2</text></g>',
foret:'<g fill="#0E1E15"><rect x="18" width="10" height="300"/><rect x="48" width="16" height="300"/><rect x="92" width="8" height="300"/><rect x="128" width="14" height="300"/><rect x="168" width="10" height="300"/></g><g fill="#E8F4D6"><circle cx="110" cy="132" r="2.4"/><circle cx="120" cy="132" r="2.4"/></g>',
prix:'<rect y="60" width="200" height="36" fill="#F6EFE4"/><g fill="#13161C"><rect y="60" width="18" height="18"/><rect x="36" y="60" width="18" height="18"/><rect x="72" y="60" width="18" height="18"/><rect x="108" y="60" width="18" height="18"/><rect x="144" y="60" width="18" height="18"/><rect x="180" y="60" width="18" height="18"/><rect x="18" y="78" width="18" height="18"/><rect x="54" y="78" width="18" height="18"/><rect x="90" y="78" width="18" height="18"/><rect x="126" y="78" width="18" height="18"/><rect x="162" y="78" width="18" height="18"/></g><g transform="translate(58 140)"><rect y="12" width="84" height="22" rx="8" fill="#F2C94C"/><rect x="18" width="44" height="18" rx="6" fill="#F2C94C"/><circle cx="18" cy="36" r="9" fill="#13161C"/><circle cx="66" cy="36" r="9" fill="#13161C"/></g>',
ligne:'<rect x="98" width="4" height="300" fill="#E0263B"/><g fill="#0A0A0C"><circle cx="70" cy="150" r="8"/><path d="M60 162 h20 l4 50 h-28 z"/></g>',
bal:'<path d="M0 60 Q100 120 200 60" fill="none" stroke="#3B3550" stroke-width="1"/><g fill="#F6C65B"><circle cx="20" cy="70" r="3"/><circle cx="50" cy="82" r="3"/><circle cx="80" cy="89" r="3"/><circle cx="110" cy="90" r="3"/><circle cx="140" cy="86" r="3"/><circle cx="170" cy="76" r="3"/></g><g fill="#1A1630"><circle cx="88" cy="150" r="7"/><path d="M80 160 h16 l6 46 h-28z"/><circle cx="114" cy="148" r="7"/><path d="M106 158 h16 l2 48 h-20z"/></g>',
maree:'<rect y="150" width="200" height="150" fill="#0F4C5C"/><path d="M0 160 Q25 140 50 160 T100 160 T150 160 T200 160 V300 H0Z" fill="#1F7A8C"/><path d="M0 190 Q25 172 50 190 T100 190 T150 190 T200 190 V300 H0Z" fill="#0F4C5C"/><rect x="128" y="70" width="10" height="80" fill="#F6EFE4"/><path d="M124 70 h18 l-4 -14 h-10z" fill="#D3283A"/>',
bruecke:'<rect y="210" width="200" height="90" fill="#1D2B3A"/><path d="M0 210 Q100 110 200 210" fill="none" stroke="#C9C3BA" stroke-width="6"/><g stroke="#C9C3BA" stroke-width="2"><path d="M40 210 V172"/><path d="M70 210 V152"/><path d="M100 210 V146"/><path d="M130 210 V152"/><path d="M160 210 V172"/></g><rect y="208" width="200" height="5" fill="#C9C3BA"/>',
senti:'<g fill="#0B0F1A"><rect x="30" y="80" width="30" height="220"/><rect x="85" y="40" width="30" height="260"/><rect x="140" y="100" width="30" height="200"/></g><g fill="#7FE0F0"><rect x="42" y="92" width="6" height="4"/><rect x="97" y="52" width="6" height="4"/><rect x="152" y="112" width="6" height="4"/></g>'
};
/* Films à l'affiche. Pour chaque film : titre, genre, durée (minutes), âge, pays, salle,
   couleurs de l'affiche, réalisateur, acteurs, horaires [heure, version] et résumé (syn) en FR et DE.
   « toujours: true » = projeté tous les jours. */
const FILMS = [
 {id:"nuits",titre:"Les Nuits de Lisière",lignes:["Les Nuits","de Lisière"],genre:"drame",duree:112,age:"tp",pays:"fr",salle:3,bg:"#16304A",fg:"#F6EFE4",real:"Camille Arnaud",avec:"Inès Morel, Jonas Becker, Lou Fabre",
  seances:[["14:00","VF"],["17:30","VO"],["20:45","VF"],["22:05","VO"]],toujours:true,
  syn:{fr:"Un été, deux villages de chaque côté du Rhin, et une amitié que personne n'avait vue venir. Léa et Matthias se retrouvent chaque nuit au milieu du pont qui sépare leurs deux mondes.",
       de:"Ein Sommer, zwei Dörfer auf beiden Seiten des Rheins und eine Freundschaft, mit der niemand gerechnet hat. Léa und Matthias treffen sich jede Nacht in der Mitte der Brücke zwischen ihren beiden Welten."}},
 {id:"orbite",titre:"Orbite Basse",lignes:["Orbite","Basse"],genre:"sf",duree:128,age:"12",pays:"fr",salle:1,bg:"#151230",fg:"#F6EFE4",real:"Nadia Ferrand",avec:"Samuel Okoye, Clara Vidal",
  seances:[["15:20","VF"],["21:00","VO"]],
  syn:{fr:"Une station spatiale perd le contact avec la Terre pendant six jours. À bord, cinq astronautes doivent décider seuls de la suite.",de:"Eine Raumstation verliert für sechs Tage den Kontakt zur Erde. Fünf Astronauten müssen allein entscheiden, wie es weitergeht."}},
 {id:"sommer",titre:"Der letzte Sommer",lignes:["Der letzte","Sommer"],genre:"comdram",duree:101,age:"tp",pays:"de",salle:2,bg:"#E39A4C",fg:"#2A1208",real:"Jonas Hartmann",avec:"Lena Vogt, Emil Brandt, Mia Krüger",
  seances:[["16:10","VO"],["19:30","VO"]],
  syn:{fr:"Trois amis d'enfance se retrouvent à Fribourg pour un dernier été avant que chacun ne parte de son côté.",de:"Drei Freunde aus Kindertagen treffen sich in Freiburg für einen letzten Sommer, bevor jeder seinen eigenen Weg geht."}},
 {id:"panique",titre:"Panique au Lycée",lignes:["Panique","au Lycée"],genre:"comedie",duree:95,age:"tp",pays:"fr",salle:4,bg:"#2B4FA3",fg:"#F6EFE4",real:"Hugo Lambert",avec:"Rayan Benali, Zoé Martin",
  seances:[["14:30","VF"],["18:00","VF"],["20:15","VF"]],
  syn:{fr:"Le sujet du bac blanc a fuité la veille de l'épreuve. Une classe entière tente de réparer la catastrophe avant 8 heures.",de:"Die Prüfungsaufgaben sind am Vorabend durchgesickert. Eine ganze Klasse versucht, die Katastrophe bis 8 Uhr morgens zu verhindern."}},
 {id:"ligne",titre:"Ligne Rouge",lignes:["Ligne","Rouge"],genre:"thriller",duree:118,age:"12",pays:"fr",salle:1,bg:"#C9C3BA",fg:"#141216",real:"Élise Caron",avec:"Marc Duval, Sofia Ricci",
  seances:[["17:00","VF"],["21:45","VO"]],
  syn:{fr:"Une conductrice de métro découvre qu'un passager emprunte chaque soir le dernier train sans jamais en descendre.",de:"Eine U-Bahn-Fahrerin bemerkt, dass ein Fahrgast jeden Abend den letzten Zug nimmt und nie aussteigt."}},
 {id:"foret",titre:"La Forêt Silencieuse",lignes:["La Forêt","Silencieuse"],genre:"horreur",duree:107,age:"16",pays:"fr",salle:2,bg:"#1F3A2A",fg:"#F6EFE4",real:"Bastien Roux",avec:"Anaïs Petit, Tom Weber",
  seances:[["22:00","VF"]],
  syn:{fr:"Une colonie de vacances, une forêt, et plus aucun bruit après minuit.",de:"Ein Ferienlager, ein Wald und nach Mitternacht kein einziges Geräusch mehr."}},
 {id:"prix",titre:"Grand Prix Mini",lignes:["Grand Prix","Mini"],genre:"animation",duree:89,age:"6",pays:"fr",salle:4,bg:"#2367B0",fg:"#F6EFE4",real:"Studio Bouchon",avec:"Les voix de Paul Girard et Lina Haddad",
  seances:[["10:30","VF"],["13:45","VF"]],
  syn:{fr:"Une course de voitures miniatures à travers toute la maison, du grenier jusqu'à la cave.",de:"Ein Rennen mit Spielzeugautos durch das ganze Haus, vom Dachboden bis in den Keller."}},
 {id:"bal",titre:"Le Bal des Voisins",lignes:["Le Bal","des Voisins"],genre:"comedie",duree:98,age:"tp",pays:"fr",salle:3,bg:"#E6DDD0",fg:"#1A1630",real:"Margaux Leroy",avec:"Julien Rey, Fatou Diallo",
  seances:[["16:00","VO"],["19:00","VO"]],
  syn:{fr:"Dans un immeuble de Strasbourg, les voisins qui ne se parlaient plus organisent un bal dans la cour.",de:"In einem Straßburger Mietshaus organisieren Nachbarn, die nicht mehr miteinander sprechen, einen Ball im Innenhof."}}
];
/* Films qui sortent bientôt ; « jours » = nombre de jours avant la sortie */
const BIENTOT = [
 {id:"maree",titre:"Marée Haute",lignes:["Marée","Haute"],genre:"aventure",duree:104,age:"tp",bg:"#0B2F3A",fg:"#F6EFE4",jours:5,
  syn:{fr:"Deux sœurs gardiennes de phare face à la plus grande tempête du siècle.",de:"Zwei Schwestern hüten einen Leuchtturm im größten Sturm des Jahrhunderts."}},
 {id:"bruecke",titre:"Die Brücke von Kehl",lignes:["Die Brücke","von Kehl"],genre:"drame",duree:116,age:"12",bg:"#2A3A4E",fg:"#F6EFE4",jours:12,
  syn:{fr:"Entre Strasbourg et Kehl, un pont, deux familles et un secret vieux de cinquante ans.",de:"Zwischen Straßburg und Kehl: eine Brücke, zwei Familien und ein fünfzig Jahre altes Geheimnis."}},
 {id:"senti",titre:"Les Sentinelles",lignes:["Les","Sentinelles"],genre:"sf",duree:131,age:"12",bg:"#1A2440",fg:"#F6EFE4",jours:19,
  syn:{fr:"Trois tours géantes apparaissent une nuit au-dessus de la ville. Personne ne sait qui les a construites.",de:"Eines Nachts stehen drei riesige Türme über der Stadt. Niemand weiß, wer sie gebaut hat."}}
];
/* Petites fonctions pour retrouver un film et afficher genre, âge, durée, version */
const film = id => FILMS.find(f => f.id === id);
const genreTxt = g => t("g_"+g);
const ageTxt = a => t("a_"+a);
const dureeTxt = d => Math.floor(d/60)+" h "+pad(d%60);
const verTxt = v => v==="VO" ? t("vo") : t("vf");

/* Un film est projeté certains jours seulement (exemple) */
function projete(f, jour){ if (f.toujours) return true; return hash(f.id + ymd(jour)) % 6 !== 0; }
/* Liste des séances d'un film pour un jour donné.
   Identifiant d'une séance : <idFilm>_<AAAAMMJJ>_<HHMM>, ex. nuits_20261207_2045 */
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
/* Dessine l'affiche SVG d'un film. w = largeur (ex. "210px"),
   avecTitre = écrire le titre dessus, label = description pour les lecteurs d'écran. */
function affiche(f, w, avecTitre=true, label=true){
  const fs = 26, l = avecTitre ? f.lignes : [];
  const y0 = 300 - 28 - (l.length-1)*fs*0.95;
  const txt = l.map((x,i) => '<text x="16" y="'+Math.round(y0+i*fs*0.95)+'" font-family="Bodoni Moda, serif" font-weight="700" font-size="'+fs+'" fill="'+f.fg+'" letter-spacing="-.5">'+esc(x)+'</text>').join("");
  const aria = label ? 'role="img" aria-label="'+esc((lang==="de"?"Plakat: ":"Affiche : ")+f.titre)+'"' : 'aria-hidden="true"';
  const bas = avecTitre ? '<g fill="'+f.fg+'" opacity=".45"><rect x="16" y="284" width="168" height="1.5"/><rect x="16" y="289" width="120" height="1.5"/></g>' : '';
  return '<svg '+aria+' viewBox="0 0 200 300" style="width:'+w+';height:auto;border-radius:3px"><rect width="200" height="300" fill="'+f.bg+'"/>'+(ART[f.id]||"")+txt+bas+'<rect width="200" height="300" filter="url(#grain)" opacity=".12"/></svg>';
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
  const gs = ["tous","drame","comedie","comdram","thriller","sf","horreur","animation"];
  return '<label style="display:flex;align-items:center;gap:10px;font-weight:500;font-size:15px">'+t("genre")+'<select class="select" data-action="genre" style="width:auto">'+gs.map(g=>'<option value="'+g+'"'+(etat.genre===g?" selected":"")+'>'+(g==="tous"?t("tous_films"):genreTxt(g))+'</option>').join("")+'</select></label>';
}
function selectVersion(){
  return '<label style="display:flex;align-items:center;gap:10px;font-weight:500;font-size:15px">'+t("version")+'<select class="select" data-action="version" style="width:auto"><option value="toutes"'+(etat.version==="toutes"?" selected":"")+'>'+t("v_toutes")+'</option><option value="VF"'+(etat.version==="VF"?" selected":"")+'>'+t("vf_long")+'</option><option value="VO"'+(etat.version==="VO"?" selected":"")+'>'+t("vo_long")+'</option></select></label>';
}
/* Section « Ciné franco-allemand » : texte avec sa traduction en jaune, deux affiches séparées par le Rhin */
function blocFrancoAllemand(){
  const fr = film("bal"), de = film("sommer");
  return '<section class="section"><div class="wrap fa"><div><h2 class="titre-section">'+t("fa_titre")+'</h2><p style="margin:20px 0 0;font-size:18px;line-height:1.6;max-width:46ch;color:var(--clair)">'+t("fa_txt")+'</p>'+
  (lang==="fr" ? '<p lang="de" style="margin:14px 0 0;font-style:italic;font-size:17px;line-height:1.6;max-width:46ch;color:var(--sous-titre)">'+T.de.fa_txt+'</p>' : '<p lang="fr" style="margin:14px 0 0;font-style:italic;font-size:17px;line-height:1.6;max-width:46ch;color:var(--sous-titre)">'+T.fr.fa_txt+'</p>')+
  '</div><div style="display:flex;align-items:stretch"><figure style="padding-right:24px"><a href="#/film/bal">'+affiche(fr,"100%")+'</a><figcaption>'+t("cote_fr")+' : <a href="#/film/bal">'+esc(fr.titre)+'</a>, '+dureeTxt(fr.duree)+'</figcaption></figure><div class="rhin" aria-hidden="true"></div><figure style="padding-left:24px"><a href="#/film/sommer">'+affiche(de,"100%")+'</a><figcaption>'+t("cote_de")+' : <a href="#/film/sommer">'+esc(de.titre)+'</a>, '+dureeTxt(de.duree)+'</figcaption></figure></div></div></section>';
}
/* Résumé des tarifs en bas de l'accueil */
function blocTarifs(){
  return '<section style="border-top:1px solid var(--trait)"><div class="wrap" style="padding-top:56px;padding-bottom:56px;display:flex;flex-wrap:wrap;align-items:baseline;gap:24px 64px"><h2 class="serif" style="margin:0;font-weight:700;font-size:36px">'+t("tarifs")+'</h2><div class="tarifs" style="flex:1">'+
  [["t_plein","plein"],["t_reduit","reduit"],["t_enfant","enfant"]].map(([k,p])=>'<p><span class="n">'+t(k)+'</span><span class="v">'+euros(PRIX[p])+'</span></p>').join("")+'</div><a href="#/tarifs" class="lien-fort">'+(lang==="de"?"Alle Preise":"Tous les tarifs")+'</a></div></section>';
}


/* Chaque page est une fonction qui renvoie son HTML.
   Le routeur (plus bas) appelle la bonne fonction selon l'adresse (#/programme, #/film/nuits...). */
/* ---------- Pages ---------- */
const pages = {};
/* Page d'accueil : défilé, séances du jour, franco-allemand, prochainement, tarifs */
pages.accueil = () => {
  return defile()+
  '<section class="section"><div class="wrap"><div style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:20px 40px;margin-bottom:24px"><div><h2 class="titre-section">'+t("auj_titre")+'</h2><p class="sous">'+dateLongue(today0())+'. '+t("prog_sub")+'</p></div><a href="#/programme" class="lien-fort">'+t("tout_prog")+'</a></div>'+
  '<div id="seances-jour" data-i="0" data-h="h3">'+(etat.vue==="liste" ? liste(today0(), "h3") : grille(today0(), true))+'</div></div></section>'+
  blocFrancoAllemand()+
  '<section class="section" style="border-top:1px solid var(--trait)"><div class="wrap"><div style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:20px;margin-bottom:32px"><h2 class="titre-section">'+t("prochainement")+'</h2><a href="#/prochainement" class="lien-fort">'+t("prochainement")+'</a></div><div class="grille-affiches">'+BIENTOT.map(carteProchain).join("")+'</div></div></section>'+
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
   '<h1 class="titre-page" tabindex="-1">'+esc(f.lignes[0])+' <span class="italique">'+esc(f.lignes[1]||"")+'</span></h1>'+
   '<div class="puces"><span class="puce">'+genreTxt(f.genre)+'</span><span class="puce">'+dureeTxt(f.duree)+'</span><span class="puce">'+ageTxt(f.age)+'</span><span class="puce">'+(f.pays==="de"?t("film_de"):t("film_fr"))+'</span><span class="puce">'+t("salle_n",{n:f.salle})+'</span></div>'+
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
   '<div style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px;margin-bottom:32px"><div><h1 class="serif" tabindex="-1" style="margin:0;font-weight:800;font-size:clamp(38px,4.5vw,56px);line-height:.95;letter-spacing:-1px">'+esc(f.lignes[0])+' <span class="italique">'+esc(f.lignes[1]||"")+'</span></h1><p style="margin:12px 0 0;font-size:17px;color:var(--clair)">'+dateLongue(s.jour)+', '+s.heure+', '+minus(t("salle_n",{n:f.salle}))+', '+minus(s.version==="VO"?t("vo_long"):t("vf_long"))+'</p></div><a href="#/film/'+f.id+'" class="lien-fort">'+t("changer")+'</a></div>'+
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
  const d = addDays(today0(), f.jours), suivis = store.get("prevenir", []), on = suivis.includes(f.id);
  const dTxt = new Intl.DateTimeFormat(lang==="de"?"de-DE":"fr-FR",{day:"numeric",month:"long"}).format(d);
  return '<article class="prochain">'+affiche(f,"100%")+'<h3>'+esc(f.titre)+'</h3><p style="color:var(--lumiere);font-weight:500">'+t("sortie",{d:dTxt})+'</p><p style="color:var(--doux);font-size:15px">'+genreTxt(f.genre)+', '+dureeTxt(f.duree)+'</p><p style="color:var(--clair);font-size:15px;line-height:1.55">'+esc(f.syn[lang])+'</p>'+
  '<button type="button" class="pilule" data-action="prevenir" data-id="'+f.id+'" aria-pressed="'+on+'" style="align-self:flex-start;margin-top:6px;'+(on?"border-color:var(--lumiere);color:var(--lumiere)":"")+'">'+(on?"✓ "+t("prevenu"):t("prevenir"))+'</button></article>';
}
/* Pages simples : prochainement, tarifs, infos pratiques (avec formulaire de contact) */
pages.prochainement = () => '<section class="section"><div class="wrap"><h1 class="titre-page" tabindex="-1">'+t("prochainement")+'</h1><p class="sous" style="margin-bottom:40px">'+t("prochain_sub")+'</p><div class="grille-affiches">'+BIENTOT.map(carteProchain).join("")+'</div></div></section>';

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

function pageMessage(msg){ return '<section class="section"><div class="wrap"><h1 class="titre-section" tabindex="-1">'+msg+'</h1><p style="margin-top:24px"><a href="#/" class="btn">'+t("accueil")+'</a></p></div></section>'; }


/* ---------- Routeur ---------- */
/* Lit l'adresse : « #/film/nuits » donne { nom: "film", arg: "nuits" } */
function route(){
  const parts = (location.hash.replace(/^#\/?/,"") || "").split("/");
  return { nom: parts[0] || "accueil", arg: parts[1] };
}
let derniereRoute = "";
/* Affiche la page correspondant à l'adresse dans <main id="app">,
   met à jour le menu, le titre de l'onglet, et place le focus sur le titre (accessibilité). */
function afficher(garderFocus){
  const r = route(); const app = $("#app");
  const fn = Object.prototype.hasOwnProperty.call(pages, r.nom) ? pages[r.nom] : null;
  if (r.nom==="film" && derniereRoute!==location.hash) etat.jourFilm = 0;
  app.innerHTML = fn ? fn(r.arg) : pageMessage(t("introuvable"));
  $$(".nav a, .compte").forEach(a => a.toggleAttribute("aria-current", a.dataset.nav===r.nom || (r.nom==="film"&&a.dataset.nav==="programme")));
  $$("[data-nav]").forEach(a => { if (a.hasAttribute("aria-current")) a.setAttribute("aria-current","page"); });
  const titres = {accueil:"",programme:t("nav_prog"),prochainement:t("prochainement"),tarifs:t("tarifs"),infos:t("infos"),compte:t("nav_compte"),reserver:t("e_places"),paiement:t("paiement"),billet:t("e_billet"),mentions:t("mentions")};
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
  else if (a==="effacer"){
    /* Efface toutes les données du site (clés « kino: ») de ce navigateur, sauf le choix de langue */
    try { Object.keys(localStorage).filter(k => k.startsWith("kino:")).forEach(k => localStorage.removeItem(k)); } catch(err){}
    store.set("lang", lang); brouillon = null;
    rerendre('[data-action="effacer"]'); const m = $("#ml-msg"); if (m) m.innerHTML = '<p class="message-ok" style="margin:16px 0 0">'+t("ml_efface")+'</p>';
  }
  else if (a==="annuler"){ store.set("reservations", reservations().filter(r => r.code!==el.dataset.code)); rerendre(); const m = $("#compte-msg"); if (m) m.innerHTML = '<p class="message-ok" style="margin:16px 0">'+t("annulee")+'</p>'; }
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
    fc.reset(); $("#contact-ok").innerHTML = '<p class="message-ok">'+t("envoye")+'</p>';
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
