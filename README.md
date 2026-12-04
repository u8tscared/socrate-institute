# Socrate Institute · plateforme

Démo cliquable de la plateforme Socrate Institute, dans la direction artistique « La Maison » : couleurs de la charte posées à plat, DM Sans et lettrine Pinyon Script, illustrations dessinées pour Socrate.

## Les espaces

| Adresse | Pour qui | Ce qu'on y fait |
| --- | --- | --- |
| `#onboarding` | Participant | Invitation scellée, accès, profil, présence, échauffement, laissez-passer |
| `#maison` | Maison cliente | Parcours du programme, signature en ligne, participants, sessions, documents, logo de la Maison |
| `#participant` | Participant | Journée du jour, présence, quiz en direct, classement, certificat |
| `#admin` | Socrate (Pauline) | Vue d'ensemble, propositions, Maisons, sessions, formateurs associés |
| `#emails` | Tous | Les six e-mails transactionnels, en vue ordinateur et téléphone |

| `#fonctionnalites` | Pauline | Le champ des possibles : toutes les fonctionnalités, essayables ou à venir |
| `#quiz`, `#quiz-<id>` | Participant | Trois quiz Culture Luxe, cinq mécaniques (choix, vrai/faux, ordre, association, estimation), sources |
| `#live-<id>` | Formateur | Quiz projeté en salle : code, réponses, révélation, classement |
| `#digital` | Participant | Micro-formation « L'élégance à la française : les codes » |
| `#emargement` | Participant | Signature de présence et évaluation à chaud |
| `#admin-proposition`, `#admin-catalogue`, `#admin-contenus`, `#admin-qualiopi` | Socrate | Composer une proposition, catalogue de l'offre, contenus et quiz, Qualiopi |

Un onglet s'ajoute après un tiret : `#maison-participants`, `#maison-documents`, `#participant-quiz`, `#admin-pipeline`, `#emails-certificat`…

## Architecture

```
src/
  lib/        données de démo (data.ts), état partagé (store.tsx), routage par ancre (router.ts)
  components/ marque (Brand), illustrations et pictos maison (Illus), éléments (UI), cadre des espaces (Shell)
  screens/    un fichier par espace
  styles/     app.css : tout le système visuel
```

- **Illustrations** : SVG au trait, un seul aplat latte, qui se dessinent à l'apparition (`Illus.tsx`). Pas de photo, pas d'icône de bibliothèque.
- **Documents** : chaque PDF a une couverture dessinée (`DocCover`) avec l'illustration de son type et la signature de la Maison en pied.
- **Logos des Maisons** : aucun logo réel n'est reproduit. Chaque Maison importe le sien dans « Votre Maison » ; sinon son nom est composé en capitales espacées.
- **État** : `store.tsx` garde la démo dans le navigateur (localStorage). Dans la version réelle, ce fichier est remplacé par l'API ; les écrans ne changent pas.

## Contenus

`src/lib/content.ts` reprend l'offre 2025-2026, le programme Culture Luxe et trois quiz sourcés, tirés des documents de Socrate (sans aucune donnée client).

## Données

Le dépôt est public : toutes les Maisons, personnes et montants sont **fictifs**.

## Lancer

```
npm install
npm run dev      # développement
npm run build    # version statique dans docs/ (servie par GitHub Pages)
```
