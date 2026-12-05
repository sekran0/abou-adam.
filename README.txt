ABOU ADAM — React Live (V9.1)
==========================

CE QUI A CHANGE
---------------
- Nouveau site React + Vite avec rechargement live pendant le developpement.
- Suppression complete des interfaces 3D / 360 et des modeles GLB.
- Une seule page publique : les categories filtrent la galerie sur cette page, sans ouvrir une nouvelle page.
- 4 categories : Cuisines, Placards, Bureaux, Dressings.
- Chaque categorie a sa photo de couverture modifiable.
- Les produits ont une photo principale et plusieurs photos facultatives.
- Cliquer sur une photo l'ouvre en grand. Fleches clavier gauche/droite et Echap sont gerees.
- Footer : Created by Adam.
- Admin separe sur /admin, design horror sombre/rouge avec grand SEKRAN en arriere-plan.
- Admin permet de modifier les categories, ajouter/modifier/supprimer des produits et coller des liens directs d'images.
- Les donnees sont sauvegardees dans data/catalog.json, cote serveur (pas dans le navigateur seulement).

DEMARRAGE WINDOWS
-----------------
1. Installer Node.js LTS si ce n'est pas deja fait : https://nodejs.org
2. Extraire le ZIP dans un nouveau dossier.
3. Double-cliquer sur start-site.bat.
4. Au premier lancement, le script installe les dependances. Il faut une connexion internet.
5. Garder la fenetre noire ouverte. Ouvrir l'adresse affichee, par exemple http://127.0.0.1:8000
6. Site public : adresse racine.
7. Admin : ajouter /admin a l'adresse, par exemple http://127.0.0.1:8000/admin

ACCES ADMIN
-----------
Mot de passe initial : sekran0 (minuscules, sans espace).
Le serveur charge maintenant le fichier .env situe dans le meme dossier que server.js, meme si le terminal a ete ouvert depuis un autre emplacement. Les espaces avant/apres le mot de passe saisi sont ignores.
Pour le changer, modifier ADMIN_PASSWORD dans .env puis redemarrer le serveur.

IMAGES
------
Les images de categories par defaut sont des exemples distants. Pour remplacer une image :
- Ouvrir Admin > Categories > Modifier.
- Coller un lien direct public se terminant typiquement par .jpg, .jpeg, .png ou .webp.
- Enregistrer.
Pour ajouter des produits :
- Ouvrir Admin > Produits & photos > Ajouter un produit.
- Choisir categorie, nom, lien de la photo principale et description facultative.
- Coller les autres liens dans le champ galerie, un par ligne.
- Enregistrer.
Les photos doivent etre accessibles publiquement par URL. Le site ne telecharge pas les images sur son serveur dans cette version.

SECURITE / PUBLICATION
----------------------
- En local, le serveur ecoute uniquement sur 127.0.0.1.
- La connexion Admin utilise une session HTTP-only et le controle du mot de passe se fait cote serveur.
- Ce projet est prevu pour usage local / developpement. Avant une publication publique, configurer HTTPS, une vraie cle SESSION_SECRET, les cookies secure, un stockage de sessions persistant et un hebergement Node adapte.
- Le lien Admin peut etre visible dans le footer, mais sans mot de passe la page reste inaccessible.

CREATED BY ADAM


DEPANNAGE CONNEXION ADMIN
-------------------------
- Mot de passe exact : sekran0
- Si plusieurs essais incorrects ont ete faits, fermez la fenetre noire du serveur (Ctrl+C), puis relancez start-site.bat pour reinitialiser le verrouillage temporaire en memoire.
- Verifiez que vous utilisez bien cette version V9.1 et le lien /admin affiche par sa propre fenetre noire.
