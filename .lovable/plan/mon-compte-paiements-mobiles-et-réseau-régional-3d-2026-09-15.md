# Mon compte, paiements mobiles et réseau régional 3D

## Résultat attendu

- Une page **Mon compte** dans la sidebar, regroupant profil, paiements, factures, tontines et alertes.
- Une **Facturation** persistante avec solde encaissé, transactions, alertes de paiement et encaissement Wave/Orange Money.
- Trois environnements 3D navigables depuis la carte : **Dakar, Mbour et Saint-Louis**.
- Des ports, quais, chambres froides et usines représentatifs, avec des distances géographiques calculées depuis les coordonnées réelles.
- Tila adapte ses réponses au profil connecté et exploite les sorties, stocks et alertes géofence disponibles.

## Étapes

1. **Données partagées et Mon compte**
   - Centraliser les factures et transactions afin qu’elles soient visibles dans Facturation et Mon compte.
   - Ajouter synthèse, filtres et historiques détaillés pour paiements, factures, tontines et alertes.
   - Ajouter la route et le lien Mon compte à tous les profils dans la sidebar.

2. **Paiements Wave et Orange Money**
   - Créer le registre sécurisé des paiements dans Lovable Cloud, avec accès limité à chaque utilisateur.
   - Ajouter une fonction serveur commune qui initialise un paiement via l’API directe choisie, sans exposer les accès marchands.
   - Ajouter le traitement des confirmations opérateur, le solde encaissé, l’historique et les notifications in-app.
   - Fournir un mode test explicite jusqu’à l’ajout des accès marchands Wave Business et Orange Money Web Payment ; aucun faux paiement ne sera présenté comme réel.

3. **Bâtiments et régions 3D**
   - Remplacer les formes flottantes par des modèles 3D CC0 compacts et représentatifs d’un port, quai, entrepôt frigorifique et usine.
   - Créer une scène régionale paramétrée par ville, avec pôles actifs, ambiance côtière et repères propres à Dakar, Mbour et Saint-Louis.
   - Calculer et afficher les distances réelles entre régions et points d’intérêt avec la formule géographique Haversine.
   - Ajouter depuis la carte et les fiches régionales un bouton ouvrant directement la scène 3D correspondante.

4. **Tila par profil**
   - Pêcheur : sorties, météo, zones et alertes de navigation.
   - Industriel : stocks, qualité, froid et ruptures.
   - Administrateur/ERP : alertes géofence, réseau régional et indicateurs de supervision.
   - Conserver l’historique existant et afficher des raccourcis adaptés.

5. **Vérification**
   - Tester les pages, routes, persistance et restrictions d’accès.
   - Vérifier les scènes 3D sur écran large et mobile, les modèles chargés, les distances et la navigation depuis la carte.
   - Tester le cycle de paiement en mode test et les notifications ; le passage en live restera bloqué tant que les identifiants marchands ne sont pas fournis.

## Détails techniques

- Les données sensibles et financières seront stockées dans Lovable Cloud avec règles d’accès par utilisateur.
- Les secrets Wave/Orange Money seront demandés dans un formulaire sécurisé après création des points de confirmation nécessaires.
- Les modèles 3D seront téléchargés dans le projet, jamais chargés depuis un site tiers à l’exécution.
- Les paiements directs nécessitent un compte marchand validé auprès de chaque opérateur ; le code ne contournera pas cette étape.
