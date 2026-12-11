# SoundGuard (`smart-diagnostic-app`)

Projet scolaire de création d'une application web progressive (PWA) de surveillance acoustique embarquée - **Initiation à l'IA - UPEC - BUT Mesures Physiques (MAE, 3ᵉ année)**.

- **Application en ligne (HTTPS) :** https://gabstadnyk.github.io/smart-diagnostic-app/
- **Banc sonore expérimental :** https://gabstadnyk.github.io/smart-diagnostic-app/source_sonore.html
- **Tests unitaires du modèle :** https://gabstadnyk.github.io/smart-diagnostic-app/test_model.html

---

## Présentation du projet

**SoundGuard** utilise le microphone d'un smartphone (ou d'un ordinateur) pour :

1. **Mesurer** un signal sonore réel en direct (signal temporel, spectre fréquentiel par FFT, fréquence dominante en Hz et niveau numérique en dBFS).
2. **Apprendre** à reconnaître trois états acoustiques à partir de signatures numériques de 10 composantes (niveau normalisé, fréquence dominante normalisée et 8 fractions d'énergie entre 0 et 8 kHz) via un modèle **k plus proches voisins (k-NN)** exécuté 100 % localement.
3. **Diagnostiquer** un son inconnu avec calcul de distance euclidienne, vote majoritaire strict, règle de rejet (*Indéterminé*) et affichage d'un conseil de vérification visuel.

Aucun son brut n'est enregistré ni envoyé vers un serveur distant : tout le traitement s'effectue dans le navigateur.

---

## Évolutions apportées par rapport à la base initiale

- **Identité et thème visuel :** renommage en **SoundGuard**, création d'icônes personnalisées (`icon-192.png`, `icon-512.png`) et passage à un thème orangé chaleureux à fort contraste.
- **Navigation repensée :** ajout d'un menu déroulant à 3 traits (`☰`) disponible sur PC et smartphone donnant accès à 4 onglets (`1. Mesurer`, `2. Apprendre`, `3. Diagnostiquer`, `4. Conseils d'utilisation`).
- **Tutoriel intégré :** création du 4ᵉ onglet *Conseils d'utilisation* détaillant la préparation, la mesure, l'étalonnage, l'entraînement, le diagnostic et les limites.
- **Modèle IA (`model.js`) :** implémentation complète de `distance(a, b)` (distance euclidienne) et `classify(samples, v, k, maxDistance)` (tri des voisins, vote majoritaire strict et rejet par seuil de distance), validée par les 7 tests unitaires.
- **Fonctionnalité de diagnostic (`app.js`) :** ajout d'alertes visuelles et de conseils de vérification adaptés à chaque résultat (`Arrêt / fond`, `Régime A`, `Régime B`, `Indéterminé`), sans jamais conclure à une panne.
- **Fiabilité mobile (`sw.js`, `index.html`) :** mise à jour du service worker (`soundguard-v3`) avec purge automatique des anciens caches et paramètre de version `?v=3` pour éviter le cache périmé sur mobile.

---

## Architecture des fichiers

| Fichier | Rôle |
| --- | --- |
| `index.html` | Structure HTML de l'application (en-tête, menu déroulant et 4 onglets). |
| `style.css` | Feuille de style complète (thème orangé, cartes, responsive PC/mobile, alertes et tutoriel). |
| `app.js` | Acquisition micro (Web Audio API), FFT, tracé canvas, gestion des données locales, diagnostic, conseils de vérification, exports JSON/CSV et menu déroulant. |
| `model.js` | Modèle k-NN local : `distance(a, b)` et `classify(samples, v, k, maxDistance)`. |
| `manifest.webmanifest` | Métadonnées PWA (nom `SoundGuard`, couleurs du thème, icônes 192 et 512 px). |
| `sw.js` | Service worker PWA (stratégie réseau d'abord, gestion du cache `soundguard-v3`). |
| `icon-192.png` / `icon-512.png` | Logo personnalisé SoundGuard pour le navigateur et l'écran d'accueil mobile. |
| `source_sonore.html` | Générateur sonore expérimental à ouvrir sur un second appareil (`A` : 350 Hz, `B` : 850 Hz, `C` inconnu : 1 550 Hz, `Arrêt`). |
| `test_model.html` | Suite des 7 tests unitaires vérifiant `model.js` sur des vecteurs fictifs. |

---

## Guide d'utilisation rapide

1. **Préparation :** ouvrez `source_sonore.html` sur un ordinateur (volume faible et stable) et l'application **SoundGuard** en HTTPS sur un smartphone placé entre **30 et 60 cm**.
2. **Acquisition (`1. Mesurer`) :** activez le micro, choisissez l'état réel avant chaque mesure, puis enregistrez **8 exemples d'apprentissage** et **4 exemples de test** pour chacun des 3 états (`Arrêt / fond`, `Régime A`, `Régime B`).
3. **Sauvegarde et entraînement (`2. Apprendre`) :** exportez `signatures.json`, choisissez `k` (1, 3 ou 5) et la distance maximale (ex. `0,35`), cliquez sur **Entraîner / mettre à jour**, puis sur **Évaluer sur le jeu test**.
4. **Diagnostic (`3. Diagnostiquer`) :** lancez une analyse réelle sur un son connu ou inconnu (`C` à 1 550 Hz), lisez les votes, la distance et le conseil de vérification, puis exportez `diagnostics.csv`.
5. **Installation mobile (PWA) :** depuis Safari (iOS) ou Chrome (Android), utilisez *Ajouter à l'écran d'accueil* / *Installer l'application* (pensez à réimporter `signatures.json` si le stockage de l'app installée est séparé).

---

## Vérification par tests unitaires

Ouvrez `test_model.html` et cliquez sur **Lancer les tests**. Les 7 vérifications doivent retourner `OK` :

1. Distance euclidienne exacte (`0,2` à `0,5` = `0,3`).
2. Classification en classe 1 pour `k = 1`.
3. Classification en classe 1 pour `k = 3`.
4. Classification en classe 1 pour `k = 5`.
5. Rejet (`-1`) lorsque la distance minimale dépasse `maxDistance`.
6. Rejet (`-1`) en cas d'absence de majorité stricte (trois votes différents).
7. Levée d'erreur si le nombre d'exemples est inférieur à `k`.

---

## Limites pédagogiques

- Le niveau affiché est exprimé en **dBFS** (relatif à la pleine échelle numérique du microphone) et non en **dB SPL** : le smartphone n'est pas un sonomètre étalonné.
- Les résultats dépendent des conditions expérimentales (distance, bruit ambiant, résolution FFT d'environ 23 Hz à 48 kHz).
- **SoundGuard** est un prototype pédagogique qui repère un changement par rapport à des régimes appris ; il ne remplace en aucun cas un diagnostic industriel certifié de panne.
