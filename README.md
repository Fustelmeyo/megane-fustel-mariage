# Mégane & Fustel — Invitation mariage

Site statique (HTML/CSS/JS), mobile-first, déployable sur Vercel ou Netlify.

## Personnalisation
- Photo : remplacez `photos/couple.png` (gardez le même nom ou changez le chemin dans index.html).
- RSVP : dans `script.js`, remplacez `REMPLACER_PAR_EMAIL` par votre adresse.
- Billets : modifiez les invités et tables dans `tickets.js`. Les QR sont générés à partir de l'identifiant de chaque invité.
- Tables : liste de 33 fleurs dans `tickets.js`, plan visuel indicatif à réorganiser selon le plan réel.
- Date : 26 décembre 2026. Date limite RSVP : 11 décembre 2026.

## Déploiement GitHub + Vercel
1. Dézippez ce dossier sur votre ordinateur.
2. Connectez-vous ou créez un compte GitHub : https://github.com
3. Cliquez `New repository`, nommez-le par exemple `megane-fustel-mariage`, choisissez Public ou Private, créez-le.
4. Dans le dépôt, cliquez `Add file` > `Upload files`, déposez le contenu de ce dossier (index.html, style.css, script.js, billets.html, tickets.js, README.md et dossier photos), puis `Commit changes`.
5. Allez sur https://vercel.com, inscrivez-vous ou connectez-vous avec GitHub.
6. Cliquez `Add New` > `Project`, importez le dépôt GitHub.
7. Framework Preset : `Other`. Build command et Output Directory : laissez vides (site statique à la racine).
8. Cliquez `Deploy`. Vercel vous donnera une URL en `vercel.app`, à partager aux invités.
9. Pour mettre à jour, remplacez les fichiers dans GitHub et commit : Vercel redéploie automatiquement.

## Limites de la démo QR / RSVP
Le RSVP ouvre l'application mail avec le message prérempli (aucun stockage centralisé). Le scanner QR compare les identifiants avec la liste locale `tickets.js`; il ne garantit pas la sécurité anti-duplication. Pour la billetterie réelle, utilisez un backend/registre centralisé, authentification de l'équipe et validation en temps réel.


## Démo administration / billets nominaux
- `admin.html` : ajoute des invités, attribue automatiquement une table fleurie et crée des codes QR nominatifs (stockage local navigateur).
- `billets.html` : affiche la liste de démo et permet de scanner un QR à l'entrée; le contrôle des doublons est local au même navigateur.
- L'administration locale ne synchronise pas les invités sur plusieurs appareils et ne fournit pas de protection serveur. Pour un vrai service de billetterie, déployez une base de données/API (par ex. Supabase) et un espace admin protégé; ce prototype n'est pas une solution anti-fraude de production.
