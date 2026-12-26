# language: fr
Fonctionnalité: Le détail des dégâts dans les statistiques
  L'écran des statistiques part de la force des troupes et applique les bonus un
  par un. Seuls les bonus qui comptent sont listés, et le dernier chiffre est
  celui du combat.

  Scénario: Chaque bonus actif multiplie le total des statistiques
    Étant donné les statistiques d'une armée de 100 dégâts, sans coup critique
    Et les statistiques comptent le bonus "pantheon" à 2
    Et les statistiques comptent le bonus "roles" à 1,5
    Alors les statistiques listent 2 bonus
    Et les statistiques arrivent à 300 dégâts

  Scénario: Un bonus inactif n'est pas listé dans les statistiques
    Étant donné les statistiques d'une armée de 100 dégâts, sans coup critique
    Et les statistiques comptent le bonus "tree" à 1
    Alors les statistiques listent 0 bonus
    Et les statistiques arrivent à 100 dégâts

  Scénario: L'armure de l'ennemi a sa propre ligne dans les statistiques
    Étant donné les statistiques d'une armée de 100 dégâts, sans coup critique
    Et les statistiques visent un adversaire cuirassé à 50 %
    Alors les statistiques listent 1 bonus
    Et les statistiques arrivent à 50 dégâts
