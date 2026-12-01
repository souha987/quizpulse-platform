import bcrypt from 'bcryptjs';
import { prisma } from '../src/config/prisma';
import { Role, StatutQuiz, TypeQuestion, StatutTentative, StatutAbonnement, StatutPaiement } from '@prisma/client';

async function seedTunisiaDSI() {
  console.log('🚀 Début de la génération des données tunisiennes DSI...');

  const profPasswordHash = await bcrypt.hash('Prof123!', 10);
  const etudiantPasswordHash = await bcrypt.hash('Etudiant123!', 10);

  // 0. S'assurer que les offres d'abonnement existent
  let offrePro = await prisma.offreAbonnement.findFirst({ where: { nom: 'Enseignant Pro' } });
  if (!offrePro) {
    offrePro = await prisma.offreAbonnement.create({
      data: {
        nom: 'Enseignant Pro',
        prix: 19.99,
        dureeJours: 365,
        quotaQuiz: 9999,
        quotaClasses: 99,
        modeSecuriseAutorise: true,
        active: true,
      },
    });
  }

  // =========================================================================
  // 1. ENSEIGNANT 1 : Dr. Mohamed Trabelsi (Spécialité : Web & Cloud DSI)
  // =========================================================================
  console.log('👨‍🏫 Création de l\'Enseignant 1 : Dr. Mohamed Trabelsi...');
  const prof1 = await prisma.utilisateur.create({
    data: {
      nom: 'Trabelsi',
      prenom: 'Mohamed',
      email: 'mohamed.trabelsi@dsi.tn',
      motDePasseHash: profPasswordHash,
      role: Role.ENSEIGNANT,
      emailVerifie: true,
      actif: true,
    },
  });

  // Abonnement Pro pour Prof 1
  const aboProf1 = await prisma.abonnement.create({
    data: {
      enseignantId: prof1.id,
      offreId: offrePro.id,
      dateDebut: new Date(),
      dateFin: new Date(Date.now() + 365 * 24 * 3600 * 1000),
      statut: StatutAbonnement.ACTIF,
    },
  });
  await prisma.paiement.create({
    data: {
      abonnementId: aboProf1.id,
      reference: 'PAY-PRO-TRABELSI-2026',
      montant: 19.99,
      methode: 'STRIPE',
      statut: StatutPaiement.VALIDE,
    },
  });

  // Matières & Catégories Prof 1
  const mat1 = await prisma.matiere.create({
    data: {
      nom: 'Technologies Web & Frameworks',
      description: 'Développement d’applications web modernes et API RESTful pour la filière DSI.',
      enseignantId: prof1.id,
    },
  });

  const catNode = await prisma.categorie.create({
    data: { nom: 'Architecture Node.js & Express', matiereId: mat1.id },
  });
  const catReact = await prisma.categorie.create({
    data: { nom: 'Frontend React & SPA', matiereId: mat1.id },
  });

  // Classes Prof 1
  const classeDSI21 = await prisma.classe.create({
    data: {
      nom: 'DSI 21 - Développement Web Avancé',
      codeClasse: 'DSI21W',
      enseignantId: prof1.id,
    },
  });

  const classeDSI31 = await prisma.classe.create({
    data: {
      nom: 'DSI 31 - Architectures Distribuées & Cloud',
      codeClasse: 'DSI31C',
      enseignantId: prof1.id,
    },
  });

  // =========================================================================
  // 2. ENSEIGNANT 2 : Mme Sonia Ben Amor (Spécialité : Bases de Données & Data)
  // =========================================================================
  console.log('👩‍🏫 Création de l\'Enseignant 2 : Mme Sonia Ben Amor...');
  const prof2 = await prisma.utilisateur.create({
    data: {
      nom: 'Ben Amor',
      prenom: 'Sonia',
      email: 'sonia.benamor@dsi.tn',
      motDePasseHash: profPasswordHash,
      role: Role.ENSEIGNANT,
      emailVerifie: true,
      actif: true,
    },
  });

  // Abonnement Pro pour Prof 2
  const aboProf2 = await prisma.abonnement.create({
    data: {
      enseignantId: prof2.id,
      offreId: offrePro.id,
      dateDebut: new Date(),
      dateFin: new Date(Date.now() + 365 * 24 * 3600 * 1000),
      statut: StatutAbonnement.ACTIF,
    },
  });
  await prisma.paiement.create({
    data: {
      abonnementId: aboProf2.id,
      reference: 'PAY-PRO-BENAMOR-2026',
      montant: 19.99,
      methode: 'STRIPE',
      statut: StatutPaiement.VALIDE,
    },
  });

  // Matières & Catégories Prof 2
  const mat2 = await prisma.matiere.create({
    data: {
      nom: 'Administration & Modélisation de Données',
      description: 'Conception relationnelle, SQL avancé, NoSQL et optimisation des requêtes.',
      enseignantId: prof2.id,
    },
  });

  const catSql = await prisma.categorie.create({
    data: { nom: 'PostgreSQL & Optimisation SQL', matiereId: mat2.id },
  });
  const catNoSql = await prisma.categorie.create({
    data: { nom: 'NoSQL & MongoDB', matiereId: mat2.id },
  });

  // Classes Prof 2
  const classeDSI22 = await prisma.classe.create({
    data: {
      nom: 'DSI 22 - Bases de Données Avancées',
      codeClasse: 'DSI22B',
      enseignantId: prof2.id,
    },
  });

  const classeDSI32 = await prisma.classe.create({
    data: {
      nom: 'DSI 32 - Big Data & NoSQL',
      codeClasse: 'DSI32D',
      enseignantId: prof2.id,
    },
  });

  // =========================================================================
  // 3. ÉTUDIANTS TUNISIENS (5 pour Prof 1, 5 pour Prof 2 = 10 étudiants)
  // =========================================================================
  console.log('🎓 Création des 10 étudiants tunisiens...');

  const etudiantsData = [
    // Étudiants pour Prof 1 (DSI 21 / DSI 31)
    { nom: 'Gharbi', prenom: 'Youssef', email: 'youssef.gharbi@etudiant.tn', classeId: classeDSI21.id },
    { nom: 'Mansouri', prenom: 'Salma', email: 'salma.mansouri@etudiant.tn', classeId: classeDSI21.id },
    { nom: 'Khemir', prenom: 'Ahmed', email: 'ahmed.khemir@etudiant.tn', classeId: classeDSI21.id },
    { nom: 'Chaabane', prenom: 'Nour', email: 'nour.chaabane@etudiant.tn', classeId: classeDSI31.id },
    { nom: 'Bouazizi', prenom: 'Amine', email: 'amine.bouazizi@etudiant.tn', classeId: classeDSI31.id },

    // Étudiants pour Prof 2 (DSI 22 / DSI 32)
    { nom: 'Dridi', prenom: 'Mariem', email: 'mariem.dridi@etudiant.tn', classeId: classeDSI22.id },
    { nom: 'Ben Salah', prenom: 'Sirine', email: 'sirine.bensalah@etudiant.tn', classeId: classeDSI22.id },
    { nom: 'Zouari', prenom: 'Firas', email: 'firas.zouari@etudiant.tn', classeId: classeDSI22.id },
    { nom: 'Jaziri', prenom: 'Eya', email: 'eya.jaziri@etudiant.tn', classeId: classeDSI32.id },
    { nom: 'Ben Ali', prenom: 'Karim', email: 'karim.benali@etudiant.tn', classeId: classeDSI32.id },
  ];

  const etudiantsMap = new Map<string, any>();

  for (const etd of etudiantsData) {
    const user = await prisma.utilisateur.create({
      data: {
        nom: etd.nom,
        prenom: etd.prenom,
        email: etd.email,
        motDePasseHash: etudiantPasswordHash,
        role: Role.ETUDIANT,
        emailVerifie: true,
        actif: true,
      },
    });

    // Inscription à la classe cible
    await prisma.etudiantClasse.create({
      data: {
        etudiantId: user.id,
        classeId: etd.classeId,
      },
    });

    etudiantsMap.set(etd.email, user);
  }

  // =========================================================================
  // 4. CRÉATION DES QUIZ DSI AVEC QUESTIONS & OPTIONS
  // =========================================================================
  console.log('📝 Création des Quiz DSI structurés et questions...');

  // --- QUIZ 1 : Contrôle Continu Node.js & Express (Assigné à DSI 21) ---
  const quizNode = await prisma.quiz.create({
    data: {
      titre: 'Contrôle Continu : Architecture Node.js & Express',
      description: 'Évaluation sur l’Event Loop, le routage REST, les middlewares et la sécurité JWT en Node.js.',
      dureeMinutes: 15,
      codeAcces: '210101',
      estPublic: true,
      modeExamenSecurise: true,
      statut: StatutQuiz.PUBLIE,
      enseignantId: prof1.id,
      classeId: classeDSI21.id,
      categorieId: catNode.id,
    },
  });

  // Questions Quiz 1
  const q1Node = await prisma.question.create({
    data: {
      quizId: quizNode.id,
      enonce: 'Quel composant de Node.js gère l\'exécution des opérations asynchrones et non-bloquantes ?',
      type: TypeQuestion.QCM_UNIQUE,
      points: 2.0,
      ordre: 1,
      explicationCorrection: 'L\'Event Loop (boucle d\'événements) basée sur la bibliothèque libuv permet à Node.js d\'effectuer des opérations E/S non bloquantes.',
    },
  });
  const opt1NodeCorrect = await prisma.option.create({
    data: { questionId: q1Node.id, texte: "L'Event Loop (Boucle d'événements)", estCorrecte: true },
  });
  await prisma.option.createMany({
    data: [
      { questionId: q1Node.id, texte: 'Le moteur de templates Pug', estCorrecte: false },
      { questionId: q1Node.id, texte: 'Le garbage collector V8 uniquement', estCorrecte: false },
      { questionId: q1Node.id, texte: 'Le thread pool Apache', estCorrecte: false },
    ],
  });

  const q2Node = await prisma.question.create({
    data: {
      quizId: quizNode.id,
      enonce: 'Dans un middleware Express, que doit-on obligatoirement appeler pour passer au middleware suivant ?',
      type: TypeQuestion.QCM_UNIQUE,
      points: 2.0,
      ordre: 2,
      explicationCorrection: 'La fonction next() signale à Express de passer le contrôle au middleware suivant dans la chaîne.',
    },
  });
  const opt2NodeCorrect = await prisma.option.create({
    data: { questionId: q2Node.id, texte: 'next()', estCorrecte: true },
  });
  await prisma.option.createMany({
    data: [
      { questionId: q2Node.id, texte: 'res.send()', estCorrecte: false },
      { questionId: q2Node.id, texte: 'return true;', estCorrecte: false },
      { questionId: q2Node.id, texte: 'process.nextTick()', estCorrecte: false },
    ],
  });

  const q3Node = await prisma.question.create({
    data: {
      quizId: quizNode.id,
      enonce: 'Vrai ou Faux : Les JSON Web Tokens (JWT) doivent contenir des informations hautement confidentielles (ex: mot de passe en clair) dans leur payload.',
      type: TypeQuestion.VRAI_FAUX,
      points: 2.0,
      ordre: 3,
      explicationCorrection: 'FAUX : Le payload d\'un JWT est simplement encodé en Base64Url et non chiffré, n\'importe qui peut lire son contenu.',
    },
  });
  const opt3NodeCorrect = await prisma.option.create({
    data: { questionId: q3Node.id, texte: 'Faux', estCorrecte: true },
  });
  await prisma.option.create({
    data: { questionId: q3Node.id, texte: 'Vrai', estCorrecte: false },
  });

  // --- QUIZ 2 : QCM React & Hooks (Assigné à DSI 21 & Public) ---
  const quizReact = await prisma.quiz.create({
    data: {
      titre: 'QCM : Hooks & State Management React',
      description: 'Test rapide sur useState, useEffect, useMemo et la réconciliation du DOM virtuel.',
      dureeMinutes: 10,
      codeAcces: '210102',
      estPublic: true,
      modeExamenSecurise: false,
      statut: StatutQuiz.PUBLIE,
      enseignantId: prof1.id,
      classeId: classeDSI21.id,
      categorieId: catReact.id,
    },
  });

  const q1React = await prisma.question.create({
    data: {
      quizId: quizReact.id,
      enonce: 'Quel hook React est utilisé pour exécuter des effets secondaires (appels API, abonnements) ?',
      type: TypeQuestion.QCM_UNIQUE,
      points: 2.0,
      ordre: 1,
      explicationCorrection: 'useEffect permet d’exécuter des effets de bord dans les composants fonctionnels.',
    },
  });
  await prisma.option.createMany({
    data: [
      { questionId: q1React.id, texte: 'useEffect()', estCorrecte: true },
      { questionId: q1React.id, texte: 'useState()', estCorrecte: false },
      { questionId: q1React.id, texte: 'useCallback()', estCorrecte: false },
      { questionId: q1React.id, texte: 'useRef()', estCorrecte: false },
    ],
  });

  // --- QUIZ 3 : Examen PostgreSQL & Optimisation (Assigné à DSI 22 - Prof 2) ---
  const quizSql = await prisma.quiz.create({
    data: {
      titre: 'Examen Pratique : Jointures & Indexation PostgreSQL',
      description: 'Évaluation officielle de modélisation relationnelle, index B-Tree et requêtes analytiques DSI 22.',
      dureeMinutes: 20,
      codeAcces: '220201',
      estPublic: true,
      modeExamenSecurise: true,
      statut: StatutQuiz.PUBLIE,
      enseignantId: prof2.id,
      classeId: classeDSI22.id,
      categorieId: catSql.id,
    },
  });

  const q1Sql = await prisma.question.create({
    data: {
      quizId: quizSql.id,
      enonce: 'Quel type d\'index est créé par défaut sur PostgreSQL lors de l\'ajout d\'une clé primaire ?',
      type: TypeQuestion.QCM_UNIQUE,
      points: 2.5,
      ordre: 1,
      explicationCorrection: 'PostgreSQL utilise par défaut l\'arbre équilibré B-Tree pour les contraintes UNIQUE et PRIMARY KEY.',
    },
  });
  const opt1SqlCorrect = await prisma.option.create({
    data: { questionId: q1Sql.id, texte: 'B-Tree (Balanced Tree)', estCorrecte: true },
  });
  await prisma.option.createMany({
    data: [
      { questionId: q1Sql.id, texte: 'Hash Index', estCorrecte: false },
      { questionId: q1Sql.id, texte: 'GIN (Generalized Inverted Index)', estCorrecte: false },
      { questionId: q1Sql.id, texte: 'BRIN (Block Range Index)', estCorrecte: false },
    ],
  });

  const q2Sql = await prisma.question.create({
    data: {
      quizId: quizSql.id,
      enonce: 'Quelle commande SQL permet de visualiser le plan d\'exécution et le coût d\'une requête ?',
      type: TypeQuestion.QCM_UNIQUE,
      points: 2.5,
      ordre: 2,
      explicationCorrection: 'EXPLAIN (ou EXPLAIN ANALYZE) affiche le coût et les opérations de scan (Seq Scan, Index Scan).',
    },
  });
  const opt2SqlCorrect = await prisma.option.create({
    data: { questionId: q2Sql.id, texte: 'EXPLAIN ANALYZE', estCorrecte: true },
  });
  await prisma.option.createMany({
    data: [
      { questionId: q2Sql.id, texte: 'SHOW QUERY PLAN', estCorrecte: false },
      { questionId: q2Sql.id, texte: 'OPTIMIZE TABLE', estCorrecte: false },
      { questionId: q2Sql.id, texte: 'TRACE QUERY', estCorrecte: false },
    ],
  });

  // --- QUIZ 4 : NoSQL MongoDB & Agrégation (Assigné à DSI 32 - Prof 2) ---
  const quizNoSql = await prisma.quiz.create({
    data: {
      titre: 'Quiz Rapide : Agrégations & Modélisation NoSQL',
      description: 'Concepts de documents JSON/BSON, pipelines d’agrégation ($match, $group) et scalabilité.',
      dureeMinutes: 15,
      codeAcces: '320201',
      estPublic: true,
      modeExamenSecurise: false,
      statut: StatutQuiz.PUBLIE,
      enseignantId: prof2.id,
      classeId: classeDSI32.id,
      categorieId: catNoSql.id,
    },
  });

  const q1NoSql = await prisma.question.create({
    data: {
      quizId: quizNoSql.id,
      enonce: 'Dans un pipeline d’agrégation MongoDB, quelle étape correspond à la clause WHERE du SQL relationnel ?',
      type: TypeQuestion.QCM_UNIQUE,
      points: 2.0,
      ordre: 1,
      explicationCorrection: '$match filtre les documents selon les critères donnés, équivalent exact à WHERE.',
    },
  });
  await prisma.option.createMany({
    data: [
      { questionId: q1NoSql.id, texte: '$match', estCorrecte: true },
      { questionId: q1NoSql.id, texte: '$filter', estCorrecte: false },
      { questionId: q1NoSql.id, texte: '$group', estCorrecte: false },
      { questionId: q1NoSql.id, texte: '$project', estCorrecte: false },
    ],
  });

  // =========================================================================
  // 5. TENTATIVES DES ÉTUDIANTS (Pour alimenter les graphiques analytiques)
  // =========================================================================
  console.log('📊 Génération de copies et notes d’étudiants (Analytics réels)...');

  // Tentative 1 : Youssef Gharbi sur Quiz Node.js (Excellente note : 20/20)
  const youssef = etudiantsMap.get('youssef.gharbi@etudiant.tn');
  const tentYoussef = await prisma.tentative.create({
    data: {
      quizId: quizNode.id,
      utilisateurId: youssef.id,
      statut: StatutTentative.TERMINEE,
      score: 20.0,
      nbAvertissementsTriche: 0,
      dateDebut: new Date(Date.now() - 3600 * 1000),
      dateFin: new Date(Date.now() - 3600 * 1000 + 12 * 60 * 1000),
    },
  });
  await prisma.reponseDonnee.createMany({
    data: [
      { tentativeId: tentYoussef.id, questionId: q1Node.id, optionId: opt1NodeCorrect.id, estCorrecte: true, pointsObtenus: 2.0 },
      { tentativeId: tentYoussef.id, questionId: q2Node.id, optionId: opt2NodeCorrect.id, estCorrecte: true, pointsObtenus: 2.0 },
      { tentativeId: tentYoussef.id, questionId: q3Node.id, optionId: opt3NodeCorrect.id, estCorrecte: true, pointsObtenus: 2.0 },
    ],
  });

  // Tentative 2 : Salma Mansouri sur Quiz Node.js (Bonne note : 13.3/20)
  const salma = etudiantsMap.get('salma.mansouri@etudiant.tn');
  const tentSalma = await prisma.tentative.create({
    data: {
      quizId: quizNode.id,
      utilisateurId: salma.id,
      statut: StatutTentative.TERMINEE,
      score: 13.3,
      nbAvertissementsTriche: 0,
      dateDebut: new Date(Date.now() - 7200 * 1000),
      dateFin: new Date(Date.now() - 7200 * 1000 + 14 * 60 * 1000),
    },
  });
  await prisma.reponseDonnee.createMany({
    data: [
      { tentativeId: tentSalma.id, questionId: q1Node.id, optionId: opt1NodeCorrect.id, estCorrecte: true, pointsObtenus: 2.0 },
      { tentativeId: tentSalma.id, questionId: q2Node.id, optionId: opt2NodeCorrect.id, estCorrecte: true, pointsObtenus: 2.0 },
      { tentativeId: tentSalma.id, questionId: q3Node.id, optionId: null, estCorrecte: false, pointsObtenus: 0.0 }, // Faute sur q3
    ],
  });

  // Tentative 3 : Ahmed Khemir sur Quiz Node.js (Moyenne : 6.7/20 + 2 alertes focus)
  const ahmed = etudiantsMap.get('ahmed.khemir@etudiant.tn');
  const tentAhmed = await prisma.tentative.create({
    data: {
      quizId: quizNode.id,
      utilisateurId: ahmed.id,
      statut: StatutTentative.TERMINEE,
      score: 6.7,
      nbAvertissementsTriche: 2,
      dateDebut: new Date(Date.now() - 5000 * 1000),
      dateFin: new Date(Date.now() - 5000 * 1000 + 15 * 60 * 1000),
    },
  });
  await prisma.reponseDonnee.createMany({
    data: [
      { tentativeId: tentAhmed.id, questionId: q1Node.id, optionId: opt1NodeCorrect.id, estCorrecte: true, pointsObtenus: 2.0 },
      { tentativeId: tentAhmed.id, questionId: q2Node.id, optionId: null, estCorrecte: false, pointsObtenus: 0.0 },
      { tentativeId: tentAhmed.id, questionId: q3Node.id, optionId: null, estCorrecte: false, pointsObtenus: 0.0 },
    ],
  });

  // Tentative 4 : Mariem Dridi sur Quiz PostgreSQL (Excellente note : 20/20)
  const mariem = etudiantsMap.get('mariem.dridi@etudiant.tn');
  const tentMariem = await prisma.tentative.create({
    data: {
      quizId: quizSql.id,
      utilisateurId: mariem.id,
      statut: StatutTentative.TERMINEE,
      score: 20.0,
      nbAvertissementsTriche: 0,
      dateDebut: new Date(Date.now() - 4000 * 1000),
      dateFin: new Date(Date.now() - 4000 * 1000 + 11 * 60 * 1000),
    },
  });
  await prisma.reponseDonnee.createMany({
    data: [
      { tentativeId: tentMariem.id, questionId: q1Sql.id, optionId: opt1SqlCorrect.id, estCorrecte: true, pointsObtenus: 2.5 },
      { tentativeId: tentMariem.id, questionId: q2Sql.id, optionId: opt2SqlCorrect.id, estCorrecte: true, pointsObtenus: 2.5 },
    ],
  });

  // Tentative 5 : Firas Zouari sur Quiz PostgreSQL (Note : 10/20)
  const firas = etudiantsMap.get('firas.zouari@etudiant.tn');
  const tentFiras = await prisma.tentative.create({
    data: {
      quizId: quizSql.id,
      utilisateurId: firas.id,
      statut: StatutTentative.TERMINEE,
      score: 10.0,
      nbAvertissementsTriche: 0,
      dateDebut: new Date(Date.now() - 3000 * 1000),
      dateFin: new Date(Date.now() - 3000 * 1000 + 17 * 60 * 1000),
    },
  });
  await prisma.reponseDonnee.createMany({
    data: [
      { tentativeId: tentFiras.id, questionId: q1Sql.id, optionId: opt1SqlCorrect.id, estCorrecte: true, pointsObtenus: 2.5 },
      { tentativeId: tentFiras.id, questionId: q2Sql.id, optionId: null, estCorrecte: false, pointsObtenus: 0.0 },
    ],
  });

  console.log('\n===============================================================');
  console.log('✅ GÉNÉRATION TERMINÉE AVEC SUCCÈS POUR LA PRÉSENTATION DSI !');
  console.log('===============================================================');
  console.log('Comptes Enseignants (Mot de passe: Prof123!) :');
  console.log('- Dr. Mohamed Trabelsi : mohamed.trabelsi@dsi.tn (DSI 21, DSI 31)');
  console.log('- Mme Sonia Ben Amor   : sonia.benamor@dsi.tn   (DSI 22, DSI 32)');
  console.log('\nComptes Étudiants (Mot de passe: Etudiant123!) :');
  console.log('- DSI 21 : youssef.gharbi@etudiant.tn, salma.mansouri@etudiant.tn, ahmed.khemir@etudiant.tn');
  console.log('- DSI 31 : nour.chaabane@etudiant.tn, amine.bouazizi@etudiant.tn');
  console.log('- DSI 22 : mariem.dridi@etudiant.tn, sirine.bensalah@etudiant.tn, firas.zouari@etudiant.tn');
  console.log('- DSI 32 : eya.jaziri@etudiant.tn, karim.benali@etudiant.tn');
  console.log('===============================================================\n');
}

seedTunisiaDSI()
  .catch((err) => {
    console.error('Erreur génération seed DSI :', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
