# Roadmap

## Filière pêcheur → mareyeur → client
- [x] Créer et publier les lots de débarquement avec offres, réservation et référence de transaction déclarée (non vérifiée)
- [x] Réceptionner les achats mareyeurs dans le stock et distinguer quantités physiques, réservées et disponibles
- [x] Compléter l’espace mareyeur : entreprise, approvisionnement, stocks, tarification, préparation, comptabilité et équipe
- [ ] Journaliser les mouvements et tester les règles de stock, les transitions de lots et les parcours responsives
- [ ] Synchronisation serveur, paiement opérateur vérifié et verrouillage interappareils : bloqués par l’absence d’authentification serveur et de connexions prestataires

## Espace pêcheur / armateur
- [x] Neuf modules avec profil, embarcations, sorties, débarquements et sécurité persistants
- [x] Catalogue, commandes, paiements et historique reliés au commerce existant
- [x] Navigation dédiée et vérification des parcours sur petits et grands écrans

## Profils et réception des commandes
- [x] Profils transporteur, vendeur et administration centrale avec menus dédiés
- [x] Missions liées aux commandes, GPS partagé localement, températures et preuve de remise
- [x] Réception par QR, contrôles, problèmes et six évaluations après livraison
- [x] Tests des règles et parcours transporteur/client/administration (QR importé et décodé, GPS navigateur, contrôle mobile)
- [ ] GPS et capteurs interappareils : bloqués par les connexions opérateurs et capteurs non fournies
- [ ] Administration sécurisée et gestion des comptes réels : bloquées par le remplacement du système de connexion de démonstration

## Synchronisation des profils et livraison
- [x] Adapter la réception QR au client, aux évaluations vendeur et aux litiges administrateur
- [x] Synchroniser les actions client, pêcheur, mareyeur, vendeur et transporteur avec un fil d’activité commun
- [x] Rendre les notifications dynamiques et ciblées pour chaque profil concerné
- [x] Moderniser l’espace transporteur et enrichir les indicateurs vendeur/transporteur
- [x] Tester le parcours mission, GPS, alerte, QR, réception et évaluation entre profils

## Parcours commerciaux
- [x] Gestion clients et promotions vendeur
- [x] Espace entreprise : demandes de devis, préparation groupée au panier, factures PDF et livraison
- [x] Suivi client et retours avec synchronisation locale entre onglets
- [x] Création et accès aux enchères, offres locales et commission configurable calculée
- [x] Recherche de transports adaptés et demandes persistantes de démonstration
- [x] Dix tests de règles et parcours navigateur vendeur/client/entreprise/transport, avec contrôle mobile
- [ ] Enchères et suivi interappareils, transporteurs réels et prélèvement automatique : attendent une authentification serveur et des services opérateurs, hors connexion actuelle de démonstration

- [ ] Ajouter Mon compte et ses historiques consolidés
- [ ] Persister factures et transactions financières dans Lovable Cloud
- [ ] Préparer les paiements directs Wave/Orange Money et leurs confirmations
- [ ] Ajouter les modèles 3D représentatifs et les scènes Dakar/Mbour/Saint-Louis
- [ ] Relier la carte régionale aux scènes 3D avec distances réelles
- [ ] Adapter Tila au profil et aux données métier
- [ ] Vérifier les flux et l’affichage desktop/mobile
- [ ] Connecter les accès marchands live Wave et Orange Money (bloqué par identifiants opérateurs)
