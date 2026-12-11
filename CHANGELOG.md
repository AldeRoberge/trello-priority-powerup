# Journal des nouveautés

Les plus récentes en premier. Une section par jour : `## AAAA-MM-JJ`, puis une puce par nouveauté visible pour l'utilisateur.
Le script `scripts/stamp-build.js` lit ce fichier au déploiement, et l'assistant s'en sert pour répondre à « quelle version ? » et « quoi de neuf ? ».

## 2026-12-10
- Nouvelles pages bluelist.io/changelog (nouveautés) et bluelist.io/status (version et état), liens dans les paramètres, aperçu de partage (OpenGraph) et description de l’API (openapi.json).
- `launch.bat` démarre le serveur local d’un double-clic.
- Page d’essai bluelist.io/landing-lab : 10 variantes animées (cellulaire, tour, satellites, planète solarpunk, câble sous-marin avec bulles).
- Page d’accueil : l’herbe au bas de l’écran est plus haute et ondule au vent.
- La page d’accueil de bluelist.io montre maintenant un grand ciel bleu avec un pylône, des lignes électriques lumineuses, une tour cellulaire et un satellite.
- La page d’accueil de bluelist.io est maintenant une courte animation (ciel bleu, herbe verte) ; le guide d’installation est à bluelist.io/config.
- L’application s’appelle maintenant Blue List et se trouve à bluelist.io (bluelist.cloud, .dev et .work y redirigent).
- Nouveau nom : l’application s’appelle maintenant Blue List.

## 2026-12-09
- Nouvelle page /brand : logo sur fond nuit et sur blanc, téléchargements SVG et PNG, couleurs avec codes hex et rgb, police Lexend, en français ou en anglais.
- Paramètres : la version (v1.0.N), le lien du commit et du déploiement s’affichent à côté de l’heure de mise à jour.

## 2026-12-07
- Kanban : les colonnes sont carrées et n’ont plus la barre de couleur en haut (la couleur reste sur l’icône et le compte).
- Kanban plus calme : les valeurs vides des cartes (urgence, échéance, estimation) n’apparaissent qu’au survol, l’en-tête de colonne n’a plus qu’une icône (l’émoji du nom de la liste remplace l’icône de statut), le compte « 0 » est atténué, le lieu est plus lisible et le bord droit s’estompe quand d’autres colonnes sont hors de l’écran.

- Connexion /work : nouvelle page de connexion (carte, logo Google, états de survol et de focus).
- Aujourd’hui : le compteur de « À faire » correspond aux tâches listées, et « Tout est fait. » ne s’affiche plus quand une tâche est en retard.
====
## 2026-12-02
- Maj+P sur une carte survolée ou sélectionnée (Tableau, Gantt, Kanban, Mindmap) ouvre l’éditeur de priorité; une infobulle sur la priorité le rappelle.

## 2026-12-01
- Accessibilité : les lecteurs d’écran annoncent aussi l’urgence, l’impact et la facilité sur le badge de priorité d’une carte et sur celui de l’assistant.

## 2026-11-30
- Priorité : sous le badge d’une carte, une ligne montre l’urgence, l’impact, la facilité, le score et le palier qui en résulte.
- Clavier : G puis une lettre change de vue (T Tableau, G Gantt, K Kanban, M Mindmap, D Dashboard, O Documents) ; un aide-mémoire s’affiche la première fois.
- Accessibilité : le badge de priorité d’une carte peut recevoir le focus au clavier, et les lecteurs d’écran annoncent sa note et son niveau.

## 2026-11-21
- Tableaux des notes et des documents : barre au-dessus du tableau (lignes, colonnes, déplacer, trier, couleurs de fond et de texte, formats, mise en forme conditionnelle, formules, Σ), sélection de plusieurs cellules, largeur des colonnes à la souris, collage depuis Sheets ou Excel, import / export CSV et vue Feuille plein écran.
- Masquer les terminées marche pareil partout (Tableau, Kanban, Mindmap) : une carte cochée ou à 100 % est masquée, pas seulement celles d’une liste Terminé.
- Paramètres > Statut : les listes Bloqué et Terminé se remplissent toutes seules avec la liste la plus probable (ex. « Completed / Cancelled »).
- Documents : transformer un tableau en encadré (Conseil, Note, Attention) peut s’annuler avec Ctrl+Z, le tableau revient.
- Paramètres > Apparence : choisir Auto, Clair ou Sombre, et un style parmi Classique, Cristal, Fluide, Tonal et Sauge, sur toutes les vues.

- Triage : glisser une tâche pour la réordonner fonctionne aussi sans projets, et l’en-tête affiche « Personnalisé » (cliquer pour retirer l’ordre manuel).
- Keep : un œil sur chaque note la masque (Annuler la ramène), un bouton œil en haut affiche les notes masquées, et un menu Trier classe par date de création, de modification, titre ou ordre manuel.
- Keep : les puces de tâche dans une note passent à la ligne au lieu de déborder de la carte.
- Paramètres est maintenant un onglet avec son nom, à côté de Documents et des autres vues, au lieu d'une icône seule en haut à droite.
- La fenêtre « nouvelle version » montre le code de version et les nouveautés.
- Keep : Tab imbrique une ligne de liste (à cocher ou non) sous la précédente, Maj+Tab la ressort.
- Keep : convertir du texte en liste à cocher retire les tirets, puces ou crochets du début de chaque ligne.
- Keep : sélectionner du texte et relâcher la souris hors de la note ne ferme plus la fenêtre.
- Nouvelle adresse alderoberge.com/life : les mêmes vues que /work, sur le tableau Trello Home.

## 2026-11-19
- Centre de contrôle VVD : l’assistant peut dire quelles applications tournent et quels déploiements échouent (« Le Centre de contrôle VVD ne répond pas » s’il est fermé) ; le Centre de contrôle liste de son côté les tâches Trello ouvertes par application.

## 2026-11-17
- Carte Trello : bouton « Marquer comme complété » (devient « Rouvrir » une fois terminée).
- Triage : clic droit sur un projet pour « Tout marquer comme terminé » (les tâches s’effacent doucement, reviennent au survol, puis étincelles et retour en place) ou « Archiver toutes les cartes » (un seul Défaire).
- Triage : glisser un projet ou une tâche pour les réordonner ; déposer une tâche au milieu d’une autre en fait une sous-tâche, sur un projet la range dedans.
- Triage : changer la priorité met à jour tout de suite la ligne du projet et le tri ; la barre d’avancement s’élargit avec sa colonne ; le « II » rouge d’un projet débloque ses tâches.
- Orchestrateur : déposer une carte plus bas dans une journée lui donne une heure plus tardive (repère d’heure pendant le glissement, bande du haut = sans heure).
- « Terminer » est vert dans tous les menus du clic droit ; Bloquer / Débloquer et Terminer ajoutés au menu des cartes du Tableau et du Kanban.
- Tableau : grouper par urgence ou par avancement ; Maj+clic / Ctrl+clic pour sélectionner plusieurs lignes et « Fusionner » (l’IA combine les cartes, Annuler remet tout) ; le panneau de droite n’estompe plus le tableau et liste les documents liés.
- Assistant en bas : en l’agrandissant, les panneaux et messages remontent avec lui au lieu de se chevaucher.
- Documents : une carte ou un document s’ouvre d’abord en fenêtre, avec « Ouvrir en grand ».
- Notes : cercle d’avancement (clic pour terminer, glisser pour régler), glisser pour réordonner, clic droit complet avec Annuler, recherche par l’assistant IA (Entrée).

## 2026-11-16
- Notes : clic droit sur une note pour l’épingler, l’archiver, changer sa couleur ou la supprimer (même menu que le reste de l’app).
- Notes : la page reprend l’apparence de Google Keep : tiroir à gauche (Notes, Archive), barre « Prendre une note… » au-dessus de la grille, cartes épinglables avec couleur et archive au survol, palette de couleurs Keep.
- Cerveau sur alderoberge.com/work : les adresses sans `.html` (`/work/docs`), et l'icône du Cerveau dans l'onglet du navigateur.
- Documents : les onglets de couverture (Couleur, Dégradé, Unsplash, Importer) ont une icône ; l'onglet actif n'est plus en gras.
- Documents : la recherche de photos Unsplash affiche « Unsplash indisponible. » au lieu de « Aucune photo » quand le Worker ne répond pas, et réessaie à la recherche suivante.
- Documents : taper `*`, `-` ou `+` seul dans un paragraphe puis Entrée lance une liste à puces (`1.` lance une liste numérotée).

## 2026-11-13
- Nouvelle adresse alderoberge.com/work : le Cerveau s’ouvre directement, sans passer par Trello. Connexion avec Google, mêmes vues (Dashboard, Tableau, Kanban, Gantt, Mindmap, Documents), les modifications vont dans Trello et dans le Google Sheet.

## 2026-11-03
- Les barres d’outils ont toutes la même taille de boutons et d’icônes (Tableau, Kanban, Gantt, Mindmap, Documents). Le Gantt a de vraies flèches pour Précédent et Suivant, et la barre de l’éditeur de Documents tient sur une ligne.
- Menus : « Archiver la carte » a l’icône d’archive dans le Gantt (plus la poubelle), et « Ouvrir dans » a sa propre icône.
- Kanban : une valeur manquante n’est plus qu’une icône pâle, sans contour.
- Orchestrateur : la priorité, l’estimation, l’heure et le jour sont alignés d’une carte à l’autre, comme dans le Kanban.
- Documents : chaque propriété vide affiche seulement « Cliquer pour ajouter… » (plus de + en double), y compris Documents; un champ à une seule valeur n’a plus de +. Les titres de la barre de gauche passent à la ligne, et l’œil des tâches terminées affiche leur nombre.
- Kanban : l’urgence, la date et le score sont alignés d’une carte à l’autre, chacun dans sa colonne. Une urgence ou une date manquante se règle d’un clic sur sa pastille pâle, et l’estimation est au bout de la barre de progrès.
- Kanban : le tableau se charge de nouveau (il affichait « Impossible de charger le tableau » depuis l’ajout du minuteur sur les cartes).
- Le bouton des tâches terminées est le même partout (Tableau, Kanban, Gantt, Mindmap, Aujourd’hui) : un œil et le nombre de tâches masquées. La barre du Kanban et celle du Gantt tiennent maintenant sur une ligne.
- Gantt : la pastille « Masqué : Tâches terminées » en double est retirée, l’œil suffit.
- Tableau et Gantt : un long titre passe à la ligne au lieu d’être coupé par « … », et l’étape en cours s’aligne sous le titre.
- Mindmap : une tâche due aujourd’hui n’est plus classée « En retard » dans la vue par échéance.
- Documents : chaque tâche est un document. Sa description s’écrit avec le même éditeur, et la tâche apparaît dans la section Tâches.
- Tâche : deux colonnes (description, progrès à gauche ; assignés, priorité, échéance à droite), priorité réduite à un badge avec crayon pour ajuster, titre en double retiré de Progrès.
- Tâche : le statut est un menu déroulant dans la colonne de droite, au lieu des onglets sous Progrès.

## 2026-11-02

- Notes : sur téléphone, les cartes ne se chevauchent plus (vraies colonnes) et les titres des cartes sont moins gros.
- Mobile : dans le Gantt, les noms de tâches passent sur deux lignes au lieu d’être coupés.
- Mobile : toucher une barre du Gantt n’efface plus ses dates (le petit × est retiré sur écran tactile, « Effacer les dates » reste dans le menu d’appui long).
- Mobile : les raccourcis clavier (⇧1, Tab, lettres) ne s’affichent plus sur un appareil tactile.
- Triage : quand l’IA attend ta revue du document, le reste de la page s’assombrit et seul le plan reste éclairé.
- Mobile : les menus du Tableau et du Kanban s’ouvrent en bas de l’écran comme ceux du Gantt, et leurs sous-menus se déplient sous la ligne touchée.
- Mobile : relever le doigt après un appui long n’ouvre plus la carte qui se trouve derrière le menu.
- Minuteur sur les cartes : clic droit > Minuteur… (Tableau, Kanban, Gantt, Mindmap, Documents), ou demande à l’assistant. Notification à la fin, et courriel si aucun onglet n’est ouvert (une fois le Worker configuré).
- Mobile : les menus et sélecteurs restent au-dessus de la barre d’accueil, n’ouvrent plus le clavier tout seuls, se ferment d’un toucher à côté (iOS compris) et restent ouverts quand le clavier apparaît.
- Mobile : les lignes du menu des cartes du Tableau et du Kanban sont plus hautes au toucher.
- Mobile : l’onglet de la vue en cours affiche son nom (les autres restent des icônes).
- Mobile : plus de zoom au double toucher sur les boutons ni de texte agrandi en paysage, et le défilement ne passe plus à la page Trello derrière.
- Les enregistrements vers Trello patientent et réessayent quand Trello répond « trop de requêtes » (429), et ne restent plus bloqués sans réponse.
- Notes : deux modifications dans la même milliseconde ne s’écrasent plus (une modification faite pendant une synchro pouvait ne pas être détectée).
- Hors ligne : un lien brisé avec une roue qui tourne remplace le message (Documents, Notes). Les modifications sont gardées sur l’appareil, renvoyées dès le retour du réseau, et une note modifiée pendant une synchronisation n’est plus écrasée.
- Notes : l’écran ressemble à Google Keep : une seule barre de recherche arrondie avec menu (Notes, Archives), un bouton + rond pour créer une note, une barre du bas pour une nouvelle liste; les cartes sont épurées et l’épingle, l’archivage et la suppression sont dans la note ouverte.
- Mobile : un appui long dans un champ de texte ouvre de nouveau le menu du téléphone (curseur, sélection, coller) au lieu du menu de l’application.
- Mobile : les boutons qui n’apparaissaient qu’au survol (+ du Triage, IA du Kanban, épingle d’Aujourd’hui, retirer une date du Gantt, copier / modifier / pouces des messages) restent visibles, discrets, sur écran tactile.
- Mobile : pincer pour zoomer ne rétrécit plus la mise en page.
- Google Sheets : le jeton de synchro n’est envoyé qu’à l’adresse du Worker pour laquelle il a été enregistré; si un autre membre change l’adresse partagée, un message demande de recoller le code de connexion.
- Les écritures de métadonnées (Outlook, « en attente », documents, notes) ne retouchent plus le texte de la description.
- Installation : le lien « Google Sheets » du guide ouvre enfin la bonne page d’aide.
- Notes : contenu riche comme Documents (titres, gras, couleurs, listes à cocher, tableaux, encadrés, liens) dans l'éditeur et sur les cartes.
- Mobile : une loupe dans la barre d’onglets ouvre la recherche (cartes, projets, documents).
- Mobile : un bouton + rond crée une nouvelle carte (Tableau, Kanban, Gantt, Mindmap, Dashboard); il se range quand une carte est ouverte ou que le clavier est affiché.
- Archiver une carte affiche un message flottant avec Annuler (Tableau, Kanban, Gantt), aussi sur téléphone.
- Mobile : dans le Tableau, toucher le titre d’une carte l’ouvre au lieu de lancer la saisie (renommer : menu Modifier).
- Dashboard : le bouton + et la touche C créent une carte même sans liste Triage (dans la première liste À faire).
- Notes : Notes devient une vue du Power-Up (onglet « Notes » à côté de Documents), avec la connexion Trello du Power-Up. L'app installable à part est retirée.

## 2026-11-01

- Mobile : le Kanban défile de nouveau d'une liste à l'autre quand le doigt commence sur une barre de progression.
- Notes : nouvelle app installable (keep.html), un clone de Google Keep avec listes à cocher, épingles, couleurs et archives, qui marche hors ligne et se synchronise avec les documents Trello.
- Mobile : faire défiler la page avec le doigt sur le Gantt, sur la liste Triage ou sur la fiche rapide d’une carte ne planifie plus une date et ne change plus un avancement par accident.
- Assistant : le choix Auto / Économe / Équilibré / Puissant est maintenant dans le panneau repliable du bas (flèche à côté des stats).
- Assistant : les listes de cartes (« quoi faire aujourd'hui ») s'affichent enfin au lieu de laisser une phrase d'intro sans rien dessous.
- Mobile : l'onglet Tâche utilise toute la largeur au lieu d'être serré au centre.

## 2026-10-31

- Documents : synchro avec Google Keep dans les deux sens (comptes Workspace), avec des listes « To bring to Kate in Kirkland Lake » créées automatiquement à partir des tâches à apporter (`npm run setup:keep`).
- Triage : double-clic sur le titre d’une tâche dans la liste pour le renommer sur place.
- Une carte dans la liste Terminé passe automatiquement à 100 % (Tableau et Kanban), y compris celles qui y étaient déjà.
- Triage : nouvelle colonne « Lieu » et bouton pour afficher toutes les tâches ouvertes des projets, pas seulement celles à trier.
- Tableau : nouvelle colonne « Lieu » et bouton « Grouper par » (projet, lieu ou aucun groupe).
- Mobile : glisser le doigt sur une barre de progrès (Kanban, Tableau, Parcours) ou une barre du Gantt fait défiler la page au lieu de changer le progrès ou d’ouvrir l’éditeur de dates.
- Mobile : les champs de saisie ne font plus zoomer la page sur iPhone (texte 16 px).
- Mobile : zones de toucher agrandies (progrès, puces, boutons), menu « … » des documents et poignées des barres du Gantt visibles sans survol.
- Mobile : Gantt avec plus de place pour la ligne du temps, Tableau avec titre plus large puis statut, progrès, priorité et échéance, tri du Kanban en simple icône.
- Mobile : pincer pour zoomer sur la carte mentale et le Parcours.
- Documents : la page « Aujourd’hui » se génère toute seule depuis les tâches (à faire aujourd’hui, à apporter, à rapporter, éventuellement) avec des cases à cocher liées aux cartes; cocher ou écrire une ligne met la tâche à jour.
- Assistant : l’IA lie automatiquement les personnes et les lieux d’une demande à la carte (« Bring to Kate » ajoute Kate, « rapporter du chalet » met Chalet dans De).
- Kanban et Tableau : l’échéance affiche « En retard » (en rouge) ou « Aujourd’hui » au lieu de la date.
- Kanban : filtres intelligents, l’IA propose des vues comme « À faire au chalet » ou « À apporter à Kate » (bouton Filtres dans la barre) ; un clic met en évidence les cartes liées et estompe les autres.
- Kanban : tri des cartes par priorité, avancement ou lieu (menu dans la barre).
- Kanban : les cartes terminées ou annulées sont grisées (la couleur revient au survol).

## 2026-10-26

- Google Sheets : la liste de validation du Statut ne reste plus sur la colonne Objet après un changement de colonnes.
- Triage : le + passe sous la tâche et propose une tâche ou une sous-tâche; le nombre à gauche ne bouge plus.
- Documents : le dossier racine « Projets » range tous les documents de projet, avec leurs tâches dessous.

## 2026-10-22
- Documents : le + est à la fin de Personnes, Mots-clés, Étiquettes et Documents. Un champ trop long se coupe, et « … » affiche la suite.
- Triage : les colonnes (avancement, priorité, et d'autres) se trient, se déplacent, se masquent, se réduisent et s'élargissent. On peut y changer la priorité, l'échéance, la durée et la description.
- Documents : ouvrir le dossier Projets ne crée plus de copies. Les copies vides déjà créées sont retirées.
- Assistant : un Pomodoro de 15 min, avec un son et la notification « Start 15 min timer ». 25 min et 5 min sont aussi là.
- Tableau : dans le clic droit, Modifier et Trier sont des sous-menus.
- Documents : archiver un dossier se choisit sur deux images, le contenu qui reste ou tout qui part avec lui.
- Assistant : la respiration montre un graphique qui monte, reste, descend, reste, au lieu de la barre.
- Triage : le + est à gauche, à la place du nombre au survol. Les tâches affichent le nombre de sous-tâches comme les projets.
- Clic droit : le menu de l'application s'ouvre, même là où le menu du navigateur sortait.
- Triage : le fond du nombre de tâches d’un projet est beaucoup plus discret.
- Assistant en bas : la respiration montre le cercle et les choix, pas seulement le texte.
- Priorité : un score entier s’écrit P5.0, pour s’aligner sur P6.5.

- Assistant en bas : « je veux méditer » ouvre la respiration tout de suite, au-dessus du message.
- Assistant : respiration et étirements (petit personnage, au choix), un rappel plus tard, et une icône des rappels à côté du débogage.
- Aujourd’hui : chaque widget occupe l’espace de sa carte. La météo grandit, les heures se partagent la largeur, et les jours suivants apparaissent quand la carte est assez haute.
- Aujourd’hui : la carte du jour nomme les tâches à faire. Un clic ouvre la tâche.
- Clic droit : A archive tant que le menu est ouvert.
- Aujourd’hui : « Modifier » est fermé au départ. Une fois ouvert, on change la taille des widgets. La météo, le bonjour, la prochaine action et le planning suivent la taille de leur carte.
- Triage : le + est sous la tâche. Il ajoute une tâche au même niveau ou une sous-tâche, et les colonnes d’avancement et de priorité restent alignées.
- Triage, Tableau, Gantt et Kanban : cliquer l'avancement d'un projet termine toutes ses tâches et leurs sous-tâches, et le projet avec elles. Un second clic les remet à 0 %.
- Tableau : le nom du projet commence à gauche de la ligne. Les tâches restent dans leurs colonnes.
- Une tâche bloquée marque aussi son projet : le cercle du projet passe en pause dans Triage et le Tableau, et le pourcentage du projet passe au rouge dans le Gantt et le Kanban.
- Assistant : un choix qui reprend une phrase surlignée prend la même couleur (vert, jaune, rouge).
- Aujourd’hui : « Bilan de la semaine » liste le travail terminé, jour par jour, de lundi à dimanche.
- Assistant : pendant l’attente, préparation, envoi et lecture sont des icônes.
- Assistant en bas : la conversation se replie sur une ligne et s’ouvre en glissant le bord du haut (clic pour replier, double-clic pour la taille d’origine), dans toutes les vues.
- Documents : un long titre s'affiche en entier et passe à la ligne.
- Triage : cliquer une sous-tâche l’ouvre dans le panneau pour régler son titre, sa durée, son jour, son avancement et la bloquer. Une sous-tâche qui est une carte liée ouvre cette carte.
- Assistant en bas : fond plus foncé comme Triage, et une poignée en haut pour ouvrir l'historique (clic) ou en montrer plus ou moins (glisser).
- Une fenêtre « Une nouvelle version est disponible, veuillez actualiser » apparaît en bas à droite dès qu'une nouvelle version est publiée (vérification en arrière-plan toutes les 30 secondes), au lieu de recharger la page sans prévenir.
- Triage : glisser la séparation entre la liste et le détail pour l'élargir ou la rétrécir (double-clic pour revenir à la taille par défaut).
- Tableau : les lignes de projet repliables ont le même fond plus foncé que dans Triage.
- Triage : on peut glisser la barre d’avancement et cliquer le cercle pour terminer une tâche, dans la liste.
- Triage : le panneau de droite a une ligne « Avancement » (0 à 100 %) et une ligne « Sous-tâches » (cocher, ajouter).

- Menus clic droit : « Terminer » est en vert, comme « Archiver » est en rouge.
- Assistant : la page s’ouvre tout de suite (le scan du tableau et la mise à jour de la mémoire se font ensuite en arrière-plan), et l’onglet actif retrouve son soulignement bleu.

- Triage : l’avancement (barre et %) et la priorité sont plus visibles à droite de chaque ligne, et les projets affichent aussi leur priorité (la meilleure de leurs tâches) et leur avancement.

- Triage : un « + » au survol d’une tâche ou d’une sous-tâche ajoute une sous-tâche, directement dans la liste.
- Triage : un bouton « Bloquer » discret permet de marquer la tâche comme bloquée, et de la débloquer.

## 2026-10-21
- Recherche : le champ dit « Rechercher… » dans le Tableau, le Kanban, le Gantt, la Mindmap, le Parcours, les Documents, les Entités et le Dashboard.
- Documents : dans Personnes, un nom inconnu propose de créer la personne. Elle rejoint les contacts et, sur une tâche, la carte. `@` suivi du nom fait la même chose.
- Aujourd’hui : bonjour, météo, prochaine action, en retard, à faire, à planifier, revue et planning sont des widgets. On les déplace, on change leur taille, on les ferme, on les rouvre et on les renomme.
- Documents : un dossier vide n’a plus de flèche pour le replier. Elle revient dès qu’il contient un document ou un sous-dossier.
- Onglets : l’onglet Assistant garde le même soulignement bleu que Gantt.
- Triage, Document : le plan se lit comme un tableau. Une bande par projet (qu’on replie), ses tâches en retrait dessous, leurs sous-tâches encore plus en retrait. Les colonnes Jour, Urgence, Durée, Projet, Personnes, Lieux et Étiquettes tombent au même endroit sur chaque ligne ; sur un volet étroit, elles passent sous le titre.
- Triage, Document : une boîte « Demander une modification… » sous le plan. On écrit « mets les achats dans un projet », « fusionne ces deux tâches » ou « retire la dernière », l’IA change le plan sur place (avec le document, les images lues et les échanges précédents) et « Défaire » annule.
- Triage, Document : une étape qui échoue n’est plus résumée en une ligne. Chaque erreur affiche l’étape, la carte, le message complet, le type, le statut, le nombre de tentatives, ce qui a été envoyé et la trace, avec un bouton « Copier le détail ». Le panneau reste ouvert après la création pour qu’on puisse le lire.
- Triage, Document : « Card not found or not on current board » sur une carte tout juste créée (priorité, personnes, sous-tâches) est réglé : Trello ne connaît la carte qu’après un instant, l’étape attend et réessaie, puis une dernière fois une fois toutes les cartes créées.
- Carte : la barre de titre « Trello Cerveau » indique depuis quand l’application a été mise à jour (« mis à jour il y a 2 heures »), comme l’en-tête de la section dans la carte.
- Orchestrateur : sous ma rangée, une rangée par personne du tableau (membres Trello et contacts « Hors Trello »), sur les mêmes colonnes. Glisser une carte sur la rangée de quelqu’un la lui confie (sur la case d’un autre jour, elle change aussi de jour) ; la glisser vers ma rangée la reprend. La molette sur les personnes les fait défiler, ailleurs elle zoome toujours. « Défaire » ou Ctrl+Z remet comme avant.
- Clic droit sur une carte : « Confier à » une personne, ou à moi.
- Dashboard : ouvrir une tâche (Aujourd’hui, Triage, Orchestrateur) affichait « Tâche introuvable » ; elle s’ouvre maintenant. Si une carte manque vraiment, la console le dit au lieu de se taire.
- Planning : la ligne de l’heure actuelle est blanche (plus rouge). Au survol, l’étiquette indique l’écart avec maintenant (« -3 h », « +1 h 15 ») et cache les heures et la météo derrière elle au lieu de les chevaucher.

## 2026-10-21
- Assistant : une tâche créée s’ouvre en vrai panneau au-dessus de la boîte, au lieu d’une simple ligne. On y règle tout sur place : liste, titre, progrès, priorité, échéance, estimation, personnes, lieux, étiquettes et description. La croix le ferme.

## 2026-10-20
- Carte : priorité et statuts plus calmes. Les noms des 7 niveaux sont masqués (le badge nomme déjà le niveau), « Nous permet de… » et « Ce que ça coûte… » restent discrets jusqu’au survol, les statuts sont alignés à gauche avec seul le statut actuel rempli, et les choix de lieu sont atténués.
- Carte : les champs vides (description, assignés, lieux…) se replient sur une ligne discrète, ceux qui ont une valeur restent ouverts. Plus de chevrons, le titre devient l’en-tête et la barre de la description n’apparaît qu’au clic.
- Triage : la description d’une carte ou d’un projet reste dans le panneau, en texte riche. Elle ne s’ouvre plus dans une fenêtre.
- Ctrl+F ouvre une recherche instantanée : un projet ou une tâche s’ouvre tout de suite, et « Demander à l’IA » pose la même question à l’assistant sans modifier le tableau.
- Triage : coller une image dans la description d’un projet ou d’une carte la joint à la carte. Le texte de la carte des objectifs ne grossit pas.
- Kanban : « Projets » montre chaque projet dans sa colonne, avec ses tâches et ses sous-tâches. Glisser le projet le déplace (Backlog, À faire, En cours, Terminé) sans déplacer ses tâches.
- Assistant : « 1+1 » répond « 2 ». Une question qui ne change pas le tableau reçoit la réponse, sans demander quelle carte modifier.
- Projet : l’icône choisie (et sa couleur) apparaît dans chaque vue, et un clic dessus ouvre le même sélecteur. À la création du document du projet, l’assistant en propose une.
- Cliquer une tâche l’ouvre dans la vue, en isolation, pour la modifier sans changer de page.
- Assistant : l’interview de carte ne démarre plus et ne bloque plus les actions (mémoire de carte, etc.).
- Assistant : pendant l’attente, la conversation montre l’étape (préparation, envoi, lecture), une barre et le temps estimé.
- Paramètres : la capacité par jour se règle dans Journée. Le tableau de bord affiche seulement le temps déjà prévu.
- Isolation : le clic droit « Isoler » retient une tâche, une sous-tâche, un projet ou une personne. Les autres tâches pâlissent (Tableau, Kanban, Gantt, Mindmap, Parcours, Triage) et Documents ouvre la page de ce sujet.
- Triage et Gantt : un clic sur l’icône d’un projet en choisit une autre et une couleur, comme pour un document. À la création, l’assistant en propose une.
- Gantt : « Regrouper par projet » découpe le graphique comme le triage (projets repliables, « Sans projet » à la fin). Déposer une carte sur un projet l’y rattache.
- Assistant : les réponses dans la boîte en bas montrent le visage de l’assistant.
- Documents : chaque projet est un document, et chacune de ses tâches est un document enfant de ce projet.
- Assistant : « hello » reçoit un salut. La boîte ne demande plus quoi faire sur le tableau, et ne propose plus une suite de phrase sans rapport.
- Triage : cliquer le nom d’un projet déplie ou replie ses tâches, comme la flèche.
- Triage : le panneau d’un projet permet d’écrire sa description, de choisir ou créer son résultat, et de modifier sa prochaine action.
- Logo : nouveau logo Cerveau, plus net : deux hémisphères bleus unis sur fond sombre, sans dégradé ni halo.
- Menu clic droit d’une carte : « Archiver » est maintenant toujours en premier (Triage, Tableau, Kanban, Gantt, Mindmap, Parcours).

- Parcours : la carte montre maintenant toutes les tâches ouvertes d'emblée, plus besoin de cliquer un projet pour les voir.
- Parcours : cliquer une boîte ne recentre plus la carte si elle est déjà bien visible; sinon la caméra glisse doucement.
- Triage : cliquer sur un projet de l’arbre l’ouvre dans le panneau de droite, comme une tâche (nom et note modifiables, résultat, prochaine action, tâches ouvertes, avancement). La flèche sert toujours à replier.
- Tableau : les cartes sont regroupées en sections par projet (repliables, avec le nombre de cartes), « Sans projet » à la fin.
- Tableau : deux nouvelles colonnes, « Projet » et « Tâche parente », à droite de l’Objet (masquables depuis « Colonnes »).
- Triage : la liste s’affiche en arbre : les projets, sous eux leurs tâches, puis les sous-tâches (repliables, avec le « 2/5 » de sous-tâches faites). Le bouton arbre en haut revient à la liste simple ; J et K suivent l’ordre de l’arbre.
- Triage : l’échelle d’Impact (0 à 10) se teinte jusqu’à la valeur choisie, chaque chiffre prenant la couleur de son palier de priorité (gris, indigo, ambre, orange, rouge).
- Triage, Orchestrateur, Aujourd’hui : la priorité s’affiche avec un « P » devant le chiffre (P5), pour qu’on ne la prenne plus pour un compteur.
- Assistant : le visage reste immobile (plus de rebond, de clignement ni de lueur en boucle), et la pastille « nouveau message » et le point d’écoute ne pulsent plus.
- Tableau : en mode sombre, le bandeau des cartes critiques est un rouge foncé au lieu d’une barre rouge vif.
- Météo : la recherche de ville met d’abord la bonne (Val-d’Or au Québec avant « Val Dor » en Malaisie), préfère le Canada à nom égal, et retire les doublons, les aéroports et les lignes sans région ni pays.
- Tableau : « Colonnes… » dans le clic droit ouvre enfin le panneau des colonnes (il se refermait aussitôt).
- Triage : le bouton « Nouveau document » ouvre une page où l’on écrit, colle ou glisse du texte et des images. L’IA lit tout (images comprises) et propose des projets, des tâches et des sous-tâches avec jour, urgence, durée, personnes, lieux et étiquettes. On relit le plan, on corrige ce qu’on veut, puis « Créer » écrit les cartes dans le triage (annulable). Sans IA, le plan vient des puces et des retraits du texte.
- Onglets : l’onglet actif (Assistant, Gantt…) garde toujours son soulignement bleu, même quand il a le focus clavier ; le cadre de focus reste à l’intérieur de l’onglet.
- Parcours : les sous-tâches (éléments de liste d’une carte) se déplacent à la main comme les cartes et ont un fond plein ; les liens vers les sous-tâches sont tracés comme une arborescence (tronc et branches coudées, sans flèche).
- Parcours : double-clic sur le nom d’une tâche, d’un projet ou d’une mission pour le renommer sur place, comme dans la Mindmap (« Ouvrir » reste dans le clic droit et sous la carte).
- Parcours : chaque tâche a sa barre de progrès (cliquer ou glisser règle le %) et sa pause « II » pour la bloquer ou la débloquer.
- Parcours : le cercle d’une sous-tâche la termine (ou la rouvre) d’un clic, avec « Annuler ». Le cercle d’une tâche fait de même, sur la carte comme dans la liste « Maintenant ».
- Parcours : les sous-tâches ont leur pause « II », se renomment par double-clic, montrent leur échéance et leur effort, et ont un clic droit (terminer, bloquer, renommer, progrès, échéance, effort, ouvrir la carte, supprimer).
- Parcours : un « + » sous les sous-tâches d’une tâche en ajoute une (Entrée pour la suivante, Échap pour finir) ; « Sous-tâche » est aussi sous la carte et dans le clic droit de la tâche, qui peut maintenant être rouverte et renommée.
- Kanban : le bouton « Par priorité » découpe le tableau en rangées, une par palier (Critique tout en haut, puis Urgente, Prioritaire… jusqu’à « Sans priorité »). Les colonnes restent celles du tableau ; une carte se glisse d’une colonne à l’autre dans sa propre rangée, et chaque rangée se replie.
- Aujourd’hui : le bandeau « Bon matin » suit le mode sombre (ciel assombri, plus de fond éclatant) et plus rien n’y bouge (soleil, nuages, pluie, étoiles).
- Gantt : chaque sous-tâche a la pause (bloquer / débloquer), comme les tâches parentes. Une sous-tâche bloquée bloque la tâche parente.
- Sous-tâches : la liste des tâches terminées se replie comme une section, le panneau de progression reste ouvert après un glissement, et il a une coche pour terminer, une pause pour bloquer et un bouton « Ajouter une sous-tâche ». Le mode Nœuds est retiré.

## 2026-10-19
- Assistant : un bouton copie la conversation avec le détail technique (requêtes, réponses brutes, contexte envoyé) pour le déboguer.
- Tableau : les sous-tâches d’une carte s’affichent en lignes filles sous la carte, avec une flèche pour les déplier ou replier.
- Assistant : en corrigeant une liste de sous-tâches, il modifie l’élément existant au lieu d’en ajouter un doublon, et dit clairement quand il ne peut pas corriger.
- Assistant : pendant l’interview d’une carte, il peut renommer et supprimer une sous-tâche (avant, ces actions étaient refusées).

## 2026-10-16
- Priorité : cliquer Imp (ou un autre niveau) règle vraiment la carte sur ce niveau, empressement compris.
- Planning : cliquer une tâche l’ouvre ici, à côté de l’heure, au lieu d’un autre onglet.
- Planning : les heures hors travail sont barrées (tôt le matin, fin d’après-midi, vendredi après-midi, samedi et dimanche).
- Dashboard : le menu du jour prévu (Orchestrateur) propose maintenant les horizons vagues (Bientôt, Sous peu, Éventuellement…) dans « Plus tard », et le prochain lundi s’écrit « Lundi prochain » au lieu de sa date.

## 2026-10-15
- Documents : survoler ou cliquer une tâche liée ouvre un panneau d’actions rapides (liste, progrès, bloquée, priorité, échéance, estimation, description, renommer, archiver).
- Toutes les vues : pendant le chargement, chaque onglet (Dashboard, Gantt, Tableau, Kanban, Mindmap, Parcours, Documents, Entités) affiche un squelette gris animé à l’image de sa page (barre d’outils, colonnes, lignes, panneaux, barre de l’Assistant), avec le même nombre de lignes, colonnes et cartes que la dernière fois.
- Dashboard, Documents et Entités : le panneau de gauche a le même look (titre, + pour créer, recherche, lignes) et se redimensionne en glissant son bord (double-clic pour revenir à la taille d’origine). Le Dashboard peut aussi filtrer ses cartes avec la recherche.
- Documents, Entités, Mindmap, Parcours : la même ligne discrète « Nouveau document… », « Nouvelle entité… » ou « Nouvelle carte… » en bas de la liste (ou en bas à gauche de la carte) crée directement, avec Entrée.
- Toutes les vues : Ctrl+K ouvre la même recherche rapide partout (Tableau, Gantt, Tableau de bord, Mindmap, Parcours, Documents, Entités). On y trouve une carte, une vue, l’Assistant, les Paramètres, ou on crée une carte.

## 2026-10-14
- Barre d’onglets : l’Assistant (chat complet) et les Paramètres du Cerveau s’ouvrent maintenant dans la même fenêtre, avec les icônes en haut à droite (bulle et roue dentée). La page d’une tâche a aussi la barre, avec un onglet « Tâche » : un clic ouvre Gantt, Tableau, Kanban… sur cette tâche.
- Tableau, Gantt, Kanban, Tableau de bord : même ligne « Nouvelle carte » partout (plus discrète, même texte). Le Gantt a maintenant sa ligne en bas de la liste, comme le Tableau.
- Parcours : comme dans la Mindmap, on déplace les boîtes, on tire un lien depuis un point d’accroche pour relier deux tâches ou une tâche à son objectif, on clique un lien pour le déplacer ou le retirer (Suppr), et la molette zoome. Le bouton Réorganiser remet la disposition automatique.
- Assistant : la boîte en bas de chaque vue est toujours ouverte et remplace Capture. On y écrit, colle ou glisse du texte, des images et des fichiers; l’IA crée les tâches (dans Triage) et attache les fichiers.
- Toutes les vues : la zone de recherche est la même partout (loupe, « Filtrer… », même taille), y compris dans le Parcours, la Mindmap, les Documents, les Entités et le Gantt.
- Kanban et Documents : la carte rapide permet aussi de choisir personnes, lieux et étiquettes.
- Mindmap : le panneau de droite d’une tâche permet maintenant de choisir les personnes (membres Trello ou hors Trello), les lieux (Où, De, Vers), les étiquettes et l’estimation, directement sur place.
- Parcours : la molette zoome et dézoome sur le curseur, comme dans la Mindmap.
- Mindmap : la Perspective peut aussi ranger les cartes par statut ou par urgence.
- Mobile : le titre passe en premier et reste fixe dans le Tableau, les barres d’outils tiennent sur une seule ligne qu’on fait glisser, et le Tableau de bord et les Documents ne débordent plus.
- Mindmap : le bouton Perspective range la même carte par personne, par lieu ou par échéance. Les cartes glissent dans leurs colonnes, le reste s’estompe, et Réseau les ramène à leur place.
- Kanban : Ctrl+K ouvre une recherche rapide pour trouver une carte, changer de vue ou créer une carte.
- Les champs vides (« Cliquer pour ajouter… ») ont le même aspect discret partout : carte rapide, fiche et documents.
- Téléphone : les onglets tiennent, le tableau garde le nom, le Kanban se feuille liste par liste, Documents et Entités passent en plein écran.

## 2026-10-13
- Parcours : la carte relie missions et projets, et propose quelques actions avec la raison, l'échéance et ce qui bloque.
- Cartes : une liste terminée n’écrit plus « Sans prochaine action » sous le titre. La revue garde le nombre. La mindmap ne signale plus « Sans projet ».
- Documents : le bouton lien propose d'abord les documents. Les mots sélectionnés restent et ouvrent le document choisi.
- Mindmap : cliquer une carte la laisse en place et rassemble autour d'elle ce qui lui est lié. Un clic dans le vide remet la carte où elle était.
- Kanban : un clic garde la carte à côté du tableau. Les colonnes remplissent la hauteur. En retard et Bloquées filtrent. L’IA d’une carte n’apparaît qu’au besoin.
- Entités : une tâche remonte jusqu’à sa vision. On retrouve qui la dirige, qui la bloque, et qui travaille avec.
- Assistant : ouvrir le chat place le curseur dans le message, prêt à écrire.
- Documents : sélectionner un nom propose « Créer une entité ». Le nom reste, lié à l'entité.
- Entités : « il y a deux mois » donne le mois, même écrit « moi ». « dans deux mois » aussi.
- Mindmap : l’icône Dépendances et l’icône Sélection s’affichent.
- Orchestrateur : le bouton du milieu déplace la vue, comme dans le Gantt.
- Documents : la barre de défilement du choix d’icône ne recouvre plus la dernière colonne.
- Entités : une plante, une famille, un objet, une tâche et les proches se retrouvent par une phrase. Une plante en retard d’entretien est signalée.
- Documents : une entité connue se lie toute seule dans le texte (comme « mon boss »). Le surlignage reste très discret, et le survol montre l'entité.
- Documents : retirer une citation garde le texte, en paragraphe normal.
- Documents et Entités : le même assistant en bas de page que dans les autres vues.
- Orchestrateur : le zoom glisse comme le Gantt. La molette étire les colonnes, et l'instant sous le curseur reste en place.
- Mindmap : la flèche d'un lien rejoint le trait, sans trou au col.
- Documents : un clic sur l’icône d’un document ou d’un dossier change le dessin et la couleur.
- Saisie : la suggestion arrive tout de suite, avec le modèle rapide, dès les premiers mots.
- Le + d’insertion n’apparaît qu’au survol d’un espace entre deux éléments.
- Aujourd’hui : la revue (triage, prochaine action, attente, en cours, résultat) est sur la même page.
- Saisie : après une question, la suggestion ne finit plus le mot « answer ».
- Mindmap : le contour d'un groupe suit le bord des cartes qu'il contient.
- Documents : approcher une tâche mentionnée fait apparaître un point pour relier une tâche parente, une tâche voisine ou un responsable.
- Mise à jour : une nouvelle version recharge la page toute seule, sans rafraîchissement forcé.
- Documents : Entrée dans une sous-tâche ajoute une ligne au même niveau. La ligne du dessus reste imbriquée.
- Revue : un résultat qui n’a pas bougé depuis 14 jours est signalé. Cliquer le nombre le met à jour. Le badge revient chaque semaine.
- Documents : Priorité, Lieu, Catégorie et Argent sont chacun un champ. Une étiquette du type Priority-Low n'est plus mélangée aux lieux et à l'argent.
- Dashboard : le même assistant en bas de page que dans les autres vues.
- Assistant : il est toujours à l'heure de l'ordinateur. Toute heure qu'il dit, y compris le build, est dans ce fuseau.
- Documents : taper les signes autour d'un mot (gras, italique, barré, surligné, code) applique la mise en forme. Ils réapparaissent tant que le curseur est dans le mot. Deux crochets lient un autre document.
- Assistant : le champ en bas n’a plus qu’un seul contour.
- Vitesse : le pointeur ne remesure plus chaque ligne à chaque mouvement, et taper dans un document ne reparcourt plus les images et les tableaux.
- Documents : couleurs, surlignage, tableaux, encadrés (note, conseil, attention) et alignement, dans la barre et avec `/`.
- Documents : un dossier est lui-même un document. Un clic l’ouvre pour écrire dedans ; le chevron montre ce qu’il contient.
- Entités : dans « quel genre », un mot cherche tous les genres. Un mot nouveau, comme Chat, crée le genre.
- Saisie : la suggestion pendant la frappe continue la même phrase, au lieu d'une suite hors sujet.
- Documents : l'aperçu d'une tâche s'agrandit par n'importe quel coin, et la molette zoome sous le curseur.
- Aujourd'hui : une tâche courte ne recouvre plus la suivante sur la ligne du temps.
- Documents : la poignée (+ et glisser) s’aligne sur la première ligne de chaque bloc.
- Orchestrateur : « Planifier auto » est sous « À planifier », et n’apparaît que s’il y a quelque chose à placer.
- Documents : Tab dans une liste indente une sous-tâche. La puce ou la case reste la même.
- Saisie : le texte et le défilement ne recopient plus tout le document à chaque lettre.
- Gantt : faire défiler charge le jour, la semaine, le mois ou l'année d'à côté, au lieu de rester bloqué sur la période affichée.
- Orchestrateur : un zoom, des minutes aux années (puis Vague). Déposer une carte sur une heure la planifie à cette heure.
- Documents : sélectionner du texte affiche une barre (style, couleur, surlignage, gras, italique, lien, listes) et « Créer une tâche ».
- Documents : dans un bloc de code, la flèche bas ou un clic en dessous place le curseur sous le bloc.
- Entités : le curseur au-dessus, au milieu ou en dessous d'une entité affiche un + pour en créer une à cet endroit.
- Bloquer une carte n'exige plus une raison. Le champ reste là si on veut en ajouter une.
- Kanban, Tableau et Dashboard : une carte rattachée à un projet affiche « Projet · Objectif ». Une échéance (heure ou date sans début) se distingue d’un jour prévu.
- Aujourd'hui : la priorité, l'estimation, le jour et la flèche restent alignés d'une tâche à l'autre.
- Documents : chaque document est un fichier .md dans Google Drive, dans les deux sens, comme les tâches avec Google Sheets.
- Orchestrateur : chaque échelle a une icône.
- Listes : le curseur sous une tâche ou un document affiche un + pour en créer un à cet endroit (Kanban, Tableau, Gantt, Mindmap, Documents, Tableau de bord, Entités, sous-tâches).
- Saisie : quatre suites sont prévues d'un coup. Tant que les lettres suivent l'une d'elles, l'IA n'est pas rappelée.
- Gantt : survoler la ligne rouge affiche l'heure exacte, à la milliseconde près quand on zoome.
- Saisie : la suite proposée par l'IA (Tab pour garder) suit aussi les descriptions, les nouvelles cartes et les autres champs de texte.
- Mindmap : un groupe se sélectionne, se déplace avec son contenu, se renomme, et une carte glissée dessus en fait partie.
- Orchestrateur : « Nouvelle tâche » en bas de chaque colonne crée la tâche là (à planifier, ce jour, ou cet horizon). « Demain » dans le titre choisit le jour.
- Tableau de bord : clic droit sur une carte pour trier, planifier, modifier, ouvrir ou archiver.
- Saisie : la suggestion pendant la frappe utilise le modèle rapide et continue la phrase.
- Dashboard : la prochaine action est la première sous-tâche ouverte. Le triage peut classer en référence, en attente ou un jour. La revue liste ce qui manque.
- Kanban et Tableau : la prochaine action s'affiche sous le titre. Au-delà de 3 cartes en cours, on peut ranger la moins prioritaire.
- Une échéance (heure, ou date sans début) se distingue d'un jour prévu. Un horizon vague reste hors du calendrier.
- Documents : « Mentionné dans » sur le document et sur l'aperçu d'une tâche.
- Orchestrateur : Jour, Semaine, Mois, Année, Années et Vague. L’horizon « À long terme » s’ajoute au planificateur.
- Clic droit : le statut est un sous-menu (Mindmap, Tableau, Kanban), au lieu d'une ligne par liste.
- Documents : « Repositionner » la couverture permet aussi de zoomer (molette, pincement ou curseur) et de la déplacer dans tous les sens, sans jamais laisser de bord vide.
- Mindmap : la barre d’outils est une rangée d’icônes (pointeur, sélection, grille, liens, groupes), comme dans Paint.
- Entités : la fenêtre « Nouvelle entité » se cale sur le champ, sans grand vide en dessous.
- Documents : l'auteur et la dernière modification (qui, quand) sous le titre ; un clic ouvre l'historique des versions (aperçu, changements, restauration).
- Documents : une tâche ou une entité a sa page (personnes, étiquettes, échéance, description, mots-clés, sous-documents). Menu Document dans Tableau, Kanban, Gantt et Entités.
- Documents : chaque ligne a une poignée à gauche pour la glisser, la changer de type ou ajouter un bloc, y compris une image.
- Documents : sélectionner du texte propose « Créer une tâche » ; la sélection devient une tâche du tableau, liée dans le document.
- Mindmap : zoom arrière replie un groupe (vision, projet, type ou groupe à la main) ; zoom avant ouvre la tâche en nœuds (progrès, priorité, statut).
- Saisie : l'IA propose la suite du texte (Tab pour garder) dans les documents, les noms de tâches, de documents et de personnes, et les étiquettes.
- Interface : les phrases d'explication sous les titres et les champs sont retirées (nouvelle entité, réglages, documents, assistant, Gantt, guide).
- Mindmap : un lien se lit depuis la carte cliquée, sans répéter le nom. Tâche planifiée : « Sera fait par » ; en cours : « Est en train d’être fait par » ; terminée : « Complété par ». Depuis la personne : « Va faire », « Est en train de faire » ou « A complété ».
- Menu clic droit : le fond suit le mode sombre (Entités, Mindmap, Réglages).
- Documents : couverture en haut de chaque document (couleur, dégradé, photo Unsplash, lien ou image importée), repositionnable et annulable.
- Orchestrateur : la colonne « À planifier » s’aligne sur les jours, la semaine tient sur une ligne, et les petits boutons n’ont plus de contour blanc.
- Vues : changer d'onglet (Kanban, Tableau, Gantt) ne fait plus un flash blanc.
- Documents : Retour arrière juste après une personne ne garde que le prénom, la mention reste.
- Documents : « Nouveau sous-document » est en tête du menu, avec une icône +.
- Annulation : le message « Action annulée » ouvre l'historique, pour annuler ou rétablir d'autres modifications (Kanban, Gantt, Mindmap, Documents).
- Gantt : survoler la ligne rouge d'aujourd'hui affiche l'heure actuelle.
- Cartes : choix du statut et de l'urgence avec recherche, touches S, P et D (style Linear).
- Nouvelle carte : la touche C ouvre le même composeur dans Kanban, Table et Gantt.
- Documents : le panneau rapide d'une tâche affiche statut, progression, blocage, priorité, échéance, estimation et description, avec renommer et archiver (annulable).
- Mindmap : une nouvelle tâche apparaît tout de suite à l'endroit où elle a été déposée. Bouton Tableau restauré après un rafraîchissement.
- Table : la case priorité devient rouge sur les cartes bloquées.
- Saisie jamais perdue : cliquer ailleurs crée la tâche en cours de saisie (Mindmap et Kanban).

## 2026-10-07
- Kanban : la suggestion de l'IA se base sur l'état complet de la carte (attente, sous-tâches, échéance, conversation récente).
- Entités : la page s'ouvre sur les groupes remplis et les liens. La recherche trouve les personnes par poste.
- Aujourd'hui : chips sans bordure, nom et heure sur une seule ligne.

## 2026-10-06
- Entités : groupes de personnes, rôles dans les relations, sélecteur de lien avec création sur place.
- Entités : menu clic droit complet, sections repliables, jauges de niveau, composants par type.
- Entités : une carte de réalité construite par l'IA à partir du seul nom, avec les éléments vérifiés créés automatiquement.
- Tableau de bord : vues Capture, Triage, Orchestrateur et Aujourd'hui, avec « Prochaine action ».
- Capture : éditeur riche, pièces jointes, dates en français (demain, vendredi) qui deviennent la date planifiée.
- Documents : supprimer devient archiver (restaurable).
- Icônes : le + ne sert qu'à créer, le crayon à choisir ou modifier.
