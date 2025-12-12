# 📋 Utilisateurs de Démonstration (Tunisie)

## Liste des 20 utilisateurs (rôles, identifiants et mots de passe)

> **Attention** : Ces comptes sont destinés à la **démo**. Pensez à changer les mots de passe en production.

| # | Nom & Prénom              | Rôle            | Nom d'utilisateur                     | Email                                   | Mot de passe         |
|---|---------------------------|-----------------|---------------------------------------|-----------------------------------------|----------------------|
| 1 | Mohamed **Ben Ali**       | admin           | `admin.mohamed.benali`                | `mohamed.benali@ecole.tn`               | `Tn@2024-Admin1`     |
| 2 | Salma **Trabelsi**        | admin           | `admin.salma.trabelsi`                | `salma.trabelsi@ecole.tn`               | `Tn@2024-Admin2`     |
| 3 | Ahmed **Gharsalli**       | director        | `directeur.ahmed.gharsalli`           | `ahmed.gharsalli@ecole.tn`              | `Tn@2024-Dir1`       |
| 4 | Nesrine **Chaabane**      | director        | `directrice.nesrine.chaabane`         | `nesrine.chaabane@ecole.tn`             | `Tn@2024-Dir2`       |
| 5 | Hatem **Mezghani**        | school-manager  | `manager.hatem.mezghani`              | `hatem.mezghani@ecole.tn`               | `Tn@2024-Mgr1`       |
| 6 | Imen **Ben Ammar**        | finance         | `finance.imen.benammar`               | `imen.benammar@ecole.tn`                | `Tn@2024-Fin1`       |
| 7 | Chokri **Mansour**        | finance         | `finance.chokri.mansour`              | `chokri.mansour@ecole.tn`               | `Tn@2024-Fin2`       |
| 8 | Hend **Bel Hadj**         | administration  | `administ.hend.belhadj`               | `hend.belhadj@ecole.tn`                 | `Tn@2024-Adm1`       |
| 9 | Rafik **Khelifa**         | administration  | `administ.rafik.khelifa`              | `rafik.khelifa@ecole.tn`                | `Tn@2024-Adm2`       |
|10 | Sami **Ben Farhat**       | teacher         | `prof.sami.benfarhat`                 | `sami.benfarhat@ecole.tn`               | `Tn@2024-Teach1`     |
|11 | Mouna **Ben Cheikh**      | teacher         | `prof.mouna.bencheikh`                | `mouna.bencheikh@ecole.tn`              | `Tn@2024-Teach2`     |
|12 | Riadh **Jebali**          | teacher         | `prof.riadh.jebali`                   | `riadh.jebali@ecole.tn`                 | `Tn@2024-Teach3`     |
|13 | Syrine **Ayari**          | teacher         | `prof.syrine.ayari`                   | `syrine.ayari@ecole.tn`                 | `Tn@2024-Teach4`     |
|14 | Ali **Laabidi**           | parent          | `parent.ali.laabidi`                  | `ali.laabidi@gmail.com`                 | `Tn@2024-Parent1`    |
|15 | Rahma **Ben Rejeb**       | parent          | `parent.rahma.benrejeb`               | `rahma.benrejeb@gmail.com`              | `Tn@2024-Parent2`    |
|16 | Walid **Jlassi**          | parent          | `parent.walid.jlassi`                 | `walid.jlassi@gmail.com`                | `Tn@2024-Parent3`    |
|17 | Sana **Kania**            | parent          | `parent.sana.kania`                   | `sana.kania@gmail.com`                  | `Tn@2024-Parent4`    |
|18 | Youssef **Ben Amor**      | student         | `eleve.youssef.benamor`               | `youssef.benamor@eleve.tn`              | `Tn@2024-Stud1`      |
|19 | Sarah **Mhiri**           | student         | `eleve.sarah.mhiri`                   | `sarah.mhiri@eleve.tn`                  | `Tn@2024-Stud2`      |
|20 | Aziz **Krichene**         | student         | `eleve.aziz.krichene`                 | `aziz.krichene@eleve.tn`                | `Tn@2024-Stud3`      |

> Remarque : un 4ᵉ élève (`eleve.meriem.benjemaa`, mot de passe `Tn@2024-Stud4`) est également prévu dans le script de seed pour garder la cohérence des données côté base/Clerk.

---

## Utilisation

- Ces comptes sont créés via le script : `prisma/seed-tunisian-users.ts`  
- Les rôles sont stockés dans **Clerk** (`publicMetadata.role`) et utilisés pour la redirection et le contrôle d'accès.  
- Certains rôles (parents, enseignants, élèves, finance, administration) ont aussi des enregistrements correspondants dans la base Prisma.



