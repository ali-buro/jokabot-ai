# JokaBot AI 🤖

JokaBot est une application web intelligente qui déniche les meilleures blagues du web et les illustre automatiquement grâce à l'IA.

![JokaBot AI Preview](https://via.placeholder.com/800x400?text=JokaBot+AI+Preview)

## 🚀 Fonctionnalités

- **Recherche de blagues** : Utilise Google Search Grounding (via Gemini) pour trouver des blagues populaires et tendances.
- **Illustration automatique** : Génère une image humoristique pour chaque blague avec Gemini 2.5 Flash Image.
- **Interface Moderne** : UI sombre, fluide et responsive (React + Tailwind).
- **Partage Social** : Partage natif sur mobile ou copie presse-papier sur desktop.

## 🛠️ Stack Technique

- **Frontend** : React, Vite, TypeScript
- **Styles** : TailwindCSS
- **IA** : Google GenAI SDK (Gemini 2.5 & 3.0 Models)
- **Icônes** : Lucide React

## 📦 Installation

1. Clonez le dépôt :
   ```bash
   git clone https://github.com/votre-user/jokabot-ai.git
   ```

2. Installez les dépendances :
   ```bash
   npm install
   ```

3. Configurez votre clé API :
   Créez un fichier `.env` à la racine et ajoutez :
   ```env
   API_KEY=votre_cle_api_google_ici
   ```

4. Lancez le serveur de développement :
   ```bash
   npm run dev
   ```

## 🚢 Déploiement

Ce projet est optimisé pour être déployé sur **Vercel**. Connectez simplement votre dépôt GitHub à Vercel et ajoutez la variable d'environnement `API_KEY`.
