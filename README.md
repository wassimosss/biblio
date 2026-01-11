# 📚 Application de Bibliothèque Connectée

Application mobile développée avec React Native et Expo pour la gestion d'une bibliothèque connectée.

## 🎯 Fonctionnalités

### 🔐 Authentification
- **Connexion** : Écran de login avec validation des champs
- **Inscription** : Création de compte avec validation
- **Déconnexion** : Gestion de la session utilisateur
- **Stockage persistant** : Sauvegarde des informations utilisateur avec AsyncStorage

### 📖 Bibliothèque
- **Accueil** : Liste de tous les livres disponibles
- **Recherche** : Recherche de livres par titre ou auteur
- **Détails** : Affichage détaillé d'un livre (titre, auteur, description, ISBN, etc.)

### 👤 Profil Utilisateur
- Affichage des informations personnelles
- Sections pour l'historique et les favoris (à venir)
- Déconnexion sécurisée

## 🛠️ Technologies Utilisées

- **React Native** : Framework de développement mobile
- **Expo** : Outil de développement et déploiement
- **React Navigation** : Navigation Stack et Tab Navigator
- **Context API** : Gestion de l'état global (authentification)
- **AsyncStorage** : Stockage local persistant
- **JavaScript** : Langage de programmation

## 📁 Structure du Projet

```
biblio/
├── src/
│   ├── screens/
│   │   ├── LoginScreen.js
│   │   ├── RegisterScreen.js
│   │   ├── HomeScreen.js
│   │   ├── BookDetailsScreen.js
│   │   └── ProfileScreen.js
│   ├── components/
│   │   ├── Header.js
│   │   ├── BookCard.js
│   │   └── Loader.js
│   ├── services/
│   │   ├── api.js
│   │   └── storage.js
│   ├── context/
│   │   └── AuthContext.js
│   ├── navigation/
│   │   └── AppNavigator.js
│   └── assets/
│       ├── images/
│       └── icons/
├── App.js
├── package.json
└── README.md
```

## 🚀 Installation

1. **Installer les dépendances** :
```bash
npm install
```

2. **Démarrer l'application** :
```bash
npm start
```

3. **Lancer sur un appareil** :
   - Appuyez sur `a` pour Android
   - Appuyez sur `i` pour iOS
   - Scannez le QR code avec Expo Go

## 📱 Navigation

### Stack Navigator (Authentification)
- **Login** → Écran de connexion
- **Register** → Écran d'inscription

### Tab Navigator (Application principale)
- **Home** → Liste des livres et recherche
- **Profile** → Profil utilisateur

### Stack Navigator (Détails)
- **BookDetails** → Détails d'un livre sélectionné

## 🔧 Configuration

### API
Le fichier `src/services/api.js` contient la configuration de l'API. Actuellement, l'application utilise des données mockées pour la démonstration.

Pour connecter à une vraie API :
1. Modifiez `API_BASE_URL` dans `src/services/api.js`
2. Adaptez les fonctions `authService` et `booksService` selon votre backend

### Stockage
Les données utilisateur sont stockées localement avec AsyncStorage :
- Token d'authentification
- Données utilisateur

## ✨ Fonctionnalités Implémentées

✅ Authentification complète (Login/Register/Logout)
✅ Liste des livres avec chargement depuis l'API
✅ Recherche de livres en temps réel
✅ Affichage des détails d'un livre
✅ Gestion du profil utilisateur
✅ Navigation fluide (Stack + Tab Navigator)
✅ Gestion d'état avec Context API
✅ Stockage persistant avec AsyncStorage
✅ Validation des formulaires
✅ Gestion des erreurs
✅ Interface utilisateur moderne et responsive

## 📝 Notes

- L'application utilise actuellement des données mockées pour la démonstration
- Les fonctionnalités d'historique et de favoris sont préparées mais non implémentées
- L'application est prête à être connectée à une API backend réelle

## 👨‍💻 Développement

Ce projet a été développé dans le cadre d'un projet final de module Développement Mobile avec React Native.

## 📄 Licence

Ce projet est un projet éducatif.

