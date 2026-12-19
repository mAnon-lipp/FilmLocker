# 🎬 FilmLocker

**FilmLocker** est une application web privée conçue pour gérer les soirées cinéma d'un groupe d'amis : lancer une séance, noter et commenter les films à chaud (ou laisser une simple note), puis archiver chaque visionnage dans un casier de dossiers colorés à onglets.

🔗 **Application en ligne :** [film-locker.vercel.app](https://film-locker.vercel.app/)

---

## ✨ Fonctionnalités

- **🔒 Sas de sécurité privé :** Écran de verrouillage protégé par un code d'accès partagé entre les membres du ciné-club, mémorisé localement après validation.
- **👤 Gestion complète des profils :** Création et édition de profil (pseudo, bio personnalisée, upload et mise à jour de photo de profil hébergée sur Cloudinary) avec changement rapide de membre actif.
- **🍿 Séances en cours (Mode Live) :**
  - Lancement d'une nouvelle séance via la recherche de films **TMDB** (titre, affiche HD, synopsis, date de sortie) et sélection de la date de visionnage.
  - Suivi en direct de la progression des votes du groupe (`votes / membres`) et indicateur visuel de statut personnel (*À noter* / *Tu as voté*).
- **📅 Calendrier des séances :**
  - Planification, modification et suppression de soirées à venir, affichage dans un calendrier mensuel et démarrage manuel à la date prévue.
  - Rappel visuel sur l'accueil à l'approche d'une séance et ajout des soirées à Google Calendar.
- **🎬 À voir ensemble (watchlist partagée) :**
  - Propositions de films depuis TMDB, votes du groupe, filtres et tirage au sort.
  - Détails du film (synopsis, genres, classification disponible et mots-clés TMDB) avant de le choisir.
  - Choix de lancer une séance immédiatement ou de la planifier, depuis la liste ou le tirage au sort.
- **⭐ Notation interactive & avis à chaud :**
  - Sélecteur d'étoiles interactif au survol et au clic de `0.5` à `5` étoiles (gestion des demi-étoiles).
  - Ajout ou modification libre de sa note et d'un commentaire facultatif.
  - Calcul automatique de la moyenne du groupe en temps réel.
- **🗂️ Le Casier (Archives sous forme de dossiers) :**
  - Clôture d'une séance terminée pour la ranger dans les archives sous forme de dossier cartonné coloré avec onglet daté.
  - Barre de recherche instantanée par titre de film et tri dynamique (*Plus récents*, *Plus anciens*, *Meilleure note ★*, *Ordre alphabétique A-Z*).
  - Suppression sécurisée d'une séance avec confirmation.

---

## 🛠️ Stack technique

- **Framework :** [Next.js 16](https://nextjs.org/) (App Router, Server Actions & `connection()`)
- **Langage :** TypeScript
- **Base de données & ORM :** PostgreSQL ([Neon](https://neon.tech/)) + [Prisma](https://www.prisma.io/)
- **Style :** Tailwind CSS
- **APIs & Services externes :**
  - [TMDB API](https://www.themoviedb.org/) — Recherche de films, synopsis, dates de sortie et affiches
  - [Cloudinary](https://cloudinary.com/) — Upload et stockage des avatars utilisateurs
- **Hébergement :** [Vercel](https://vercel.com/)

---

## 🗄️ Modèle de données (Prisma)

- **`User`** : Membres du ciné-club (`name`, `bio`, `avatarUrl`).
- **`Movie`** : Films importés depuis TMDB (`tmdbId`, `title`, `overview`, `releaseDate`, `posterPath`).
- **`Session`** : Séances de visionnage (`watchedDate`, `status` : `UPCOMING`, `ACTIVE` ou `ARCHIVED`, délai de rappel), reliées à un film.
- **`Review`** : Notes (`0.5` à `5`) et commentaires optionnels, uniques par couple `(userId, sessionId)`.
