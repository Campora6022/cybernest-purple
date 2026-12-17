# CyberNest 0x01 — Site Web Officiel (Frontend & Backend VS Code)

**Organisateur :** Securinets ENIT  
**Dates :** Samedi 16 & Dimanche 17 janvier 2027  
**Lieu :** ENIT (École Nationale d'Ingénieurs de Tunis)  
**Slogan :** *« A place to learn, then fly »*

---

## 📁 Architecture VS Code (Séparation Frontend / Backend)

```text
CyberNest-0x01-Website/
├── cybernest-0x01.code-workspace   # Espace de travail VS Code multi-racine (Frontend + Backend)
├── .vscode/                        # Configurations Debug, Tasks & Extensions recommandées
├── frontend/                       # Client Web (Page d'Accueil CyberNest 0x01)
│   ├── index.html                  # Structure complète de la page d'accueil
│   ├── css/
│   │   └── style.css               # Thème Cyber-Purple & Obsidienne (#B548E7, #7B5FE6, #8426BC, #07050E, #FFFFFF)
│   ├── js/
│   │   ├── api.js                  # Couche d'appel REST API (+ fallback local automatique)
│   │   └── main.js                 # Compte à rebours, parcours, programme Jour 1/2, inscription & attestation
│   └── assets/
│       ├── cybernest-logo.png      # Logo officiel CyberNest 0x01
│       └── securinets-enit-logo.png# Logo officiel Securinets ENIT
└── backend/                        # Serveur API Node.js / Express
    ├── package.json
    ├── .env.example
    └── src/
        ├── server.js               # Point d'entrée Express (Port 5000)
        ├── routes/
        │   └── eventRoutes.js      # Routes /api/event, /api/tracks, /api/registrations, /api/certificates
        ├── controllers/
        │   └── eventController.js  # Logique métier (capacité ~100 places, liste d'attente, attestations)
        └── data/
            └── db.json             # Base de données JSON persistante
```

---

## 🎨 Thème Cyber-Purple & Obsidienne Appliqué (`v11-Purple`)
- **Couleur principale :** `#B548E7` (Violet néon lumineux)
- **Couleur secondaire :** `#7B5FE6` (Indigo électrique)
- **Dégradés & accents :** `#8426BC` / `#621D9C` / `#A55FCD`
- **Fond & surfaces :** `#07050E` / `#14071B` / `#161123` / `#211832`
- **Texte :** `#FFFFFF` (Blanc) & `#9B8AAF` (Lavande atténué)
- **Sauvegarde des logos verts originaux :** `frontend/assets/original-green/`
- **Typographies :** `Cascadia Mono` / `JetBrains Mono`, `Press Start 2P` (*Game Over*), `Chakra Petch` (*Freshman*)

---

## 🚀 Démarrage rapide dans VS Code

1. **Ouvrir le Workspace VS Code :**
   Double-cliquez sur `cybernest-0x01.code-workspace` (ou via VS Code : `File > Open Workspace from File...`). Vous verrez directement les deux dossiers séparés **🎨 Frontend (Page d'Accueil)** et **⚙️ Backend (API & Data)**.
2. **Démarrer le Backend :**
   ```bash
   cd backend
   npm install
   npm start
   ```
   Le serveur démarre sur `http://localhost:5000/api` (et sert également le site sur `http://localhost:5000`).
3. **Lancer le Frontend avec Live Server :**
   Faites un clic droit sur `frontend/index.html` > **Open with Live Server** (port `5500`).

---

## ✨ Couche dynamique & animations (v11-Dynamic)
Les deux fichiers additifs suivants animent le site (réseau cyber + micro-glyphes hexadécimaux, aura ambiante, grille défilante, parallaxe légère du Hero, reflet lumineux des boutons CTA, radar sur le point violet néon, halo réactif au curseur sur les cartes, barre de progression de lecture et cascade au scroll / sur le programme) **sans modifier la structure ni le contenu du Hero, du Compte à rebours ou du Programme** :
- `frontend/css/dynamic-fx.css`
- `frontend/js/dynamic-fx.js`

*(Pour désactiver instantanément la couche dynamique, retirez simplement ces deux lignes dans `frontend/index.html`.)*
"# cybernest-purple" 
