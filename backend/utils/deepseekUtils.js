const OpenAI = require('openai');

// Configuration DeepSeek (compatible avec l'API OpenAI)
const deepseek = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: 'https://api.deepseek.com/v1', // URL de l'API DeepSeek
});

/**
 * Génère des recommandations de carrière basées sur le profil utilisateur
 */
async function generateCareerRecommendations(userProfile, marketData = {}) {
  try {
    const prompt = `
      En tant qu'expert en orientation professionnelle, analysez le profil suivant et recommandez des carrières appropriées.
      
      Profil utilisateur:
      - Nom: ${userProfile.firstName} ${userProfile.lastName}
      - Poste actuel: ${userProfile.currentPosition || 'Non spécifié'}
      - Entreprise: ${userProfile.company || 'Non spécifiée'}
      - Secteur d'activité: ${userProfile.industry || 'Non spécifié'}
      - Années d'expérience: ${userProfile.yearsOfExperience || 'Non spécifiées'}
      - Niveau d'éducation: ${userProfile.educationLevel || 'Non spécifié'}
      - Domaine d'études: ${userProfile.fieldOfStudy || 'Non spécifié'}
      - Université: ${userProfile.university || 'Non spécifiée'}
      - Centres d'intérêt: ${userProfile.interests?.join(', ') || 'Non spécifiés'}
      - Compétences: ${userProfile.skills?.join(', ') || 'Non spécifiées'}
      - Localisation: ${userProfile.location || 'Non spécifiée'}
      
      Données du marché (si disponibles):
      ${JSON.stringify(marketData, null, 2)}
      
      Veuillez fournir:
      1. Une liste de 5-8 carrières recommandées avec un score de correspondance (0-100)
      2. Pour chaque carrière: description, compétences requises, salaire estimé, perspectives
      3. Explication de la recommandation (transparence)
      4. Plan de développement recommandé
      
      Format de réponse: JSON structuré
    `;

    const completion = await deepseek.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: "Vous êtes un expert en orientation professionnelle spécialisé dans l'analyse de profils et la recommandation de carrières. Répondez toujours en français et fournissez des recommandations précises et actionables."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2000
    });

    const response = completion.choices[0].message.content;
    
    // Essayer de parser la réponse JSON
    try {
      return JSON.parse(response);
    } catch (parseError) {
      // Si le parsing échoue, retourner une réponse formatée
      return {
        careers: [],
        analysis: response,
        error: "Format de réponse non standard"
      };
    }

  } catch (error) {
    console.error('Erreur DeepSeek pour les recommandations de carrière:', error);
    return {
      careers: [],
      error: error.message
    };
  }
}

/**
 * Génère des questions adaptatives basées sur le niveau de l'utilisateur
 */
async function generateAdaptiveQuestions(category, difficulty, userProfile, previousAnswers = []) {
  try {
    const prompt = `
      Générez des questions adaptatives pour un quiz d'orientation professionnelle.
      
      Catégorie: ${category}
      Niveau de difficulté: ${difficulty} (1-5)
      Profil utilisateur: ${JSON.stringify(userProfile, null, 2)}
      
      Historique des réponses précédentes: ${JSON.stringify(previousAnswers, null, 2)}
      
      Créez 3-5 questions qui:
      1. Sont adaptées au niveau de difficulté spécifié
      2. Tiennent compte du profil et des réponses précédentes
      3. Sont progressives et adaptatives
      4. Incluent des options de réponse multiples
      5. Sont pertinentes pour l'orientation professionnelle
      
      Format de réponse: JSON avec questions, options, réponses correctes et explications
    `;

    const completion = await deepseek.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: "Vous êtes un expert en création de questions d'évaluation adaptatives pour l'orientation professionnelle. Créez des questions progressives et personnalisées."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.6,
      max_tokens: 1500
    });

    const response = completion.choices[0].message.content;
    
    try {
      return JSON.parse(response);
    } catch (parseError) {
      return {
        questions: [],
        error: "Format de réponse non standard"
      };
    }

  } catch (error) {
    console.error('Erreur DeepSeek pour les questions adaptatives:', error);
    return {
      questions: [],
      error: error.message
    };
  }
}

/**
 * Gère une conversation avec le coach IA
 */
async function coachConversation(message, context, userProfile) {
  try {
    const prompt = `
      En tant que coach de carrière virtuel, répondez à la question suivante de manière personnalisée et utile.
      
      Message de l'utilisateur: "${message}"
      Contexte: ${context}
      
      Profil utilisateur:
      ${JSON.stringify(userProfile, null, 2)}
      
      Fournissez une réponse:
      1. Directe et personnalisée
      2. Basée sur le profil de l'utilisateur
      3. Avec des conseils actionables
      4. Dans un ton encourageant et professionnel
      5. En français
      
      Limitez votre réponse à 2-3 paragraphes maximum.
    `;

    const completion = await deepseek.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: "Vous êtes un coach de carrière virtuel expérimenté et empathique. Donnez des conseils personnalisés et motivants pour aider l'utilisateur dans son développement professionnel."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 500
    });

    return completion.choices[0].message.content;

  } catch (error) {
    console.error('Erreur DeepSeek pour le coach:', error);
    return "Je suis désolé, je rencontre des difficultés techniques. Pouvez-vous reformuler votre question ?";
  }
}

/**
 * Prédit les tendances du marché pour un secteur et une région donnés
 */
async function predictMarketTrends(sector, region, timeHorizon) {
  try {
    const prompt = `
      En tant qu'expert en analyse des tendances du marché du travail, analysez et prédisez les évolutions futures.
      
      Secteur: ${sector}
      Région: ${region}
      Horizon temporel: ${timeHorizon} mois
      
      Fournissez une analyse qui inclut:
      1. Tendances actuelles identifiées
      2. Prédictions pour l'horizon spécifié
      3. Métiers émergents ou en déclin
      4. Facteurs d'influence (technologie, économie, société)
      5. Opportunités et risques
      6. Niveau de confiance des prédictions
      
      Format de réponse: JSON structuré avec tendances, prédictions et analyses
    `;

    const completion = await deepseek.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: "Vous êtes un expert en analyse des tendances du marché du travail et en prédiction économique. Fournissez des analyses basées sur des données et des tendances observables."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.5,
      max_tokens: 1500
    });

    const response = completion.choices[0].message.content;
    
    try {
      return JSON.parse(response);
    } catch (parseError) {
      return {
        trends: [],
        predictions: [],
        error: "Format de réponse non standard"
      };
    }

  } catch (error) {
    console.error('Erreur DeepSeek pour les prédictions de tendances:', error);
    return {
      trends: [],
      predictions: [],
      error: error.message
    };
  }
}

/**
 * Analyse les écarts de compétences avec l'IA
 */
async function analyzeSkillGapsWithAI(targetCareer, currentSkills) {
  try {
    const prompt = `
      Analysez les écarts de compétences entre le profil actuel et une carrière cible.
      
      Carrière cible: ${targetCareer}
      
      Compétences actuelles:
      ${JSON.stringify(currentSkills, null, 2)}
      
      Identifiez:
      1. Compétences manquantes critiques
      2. Niveaux requis pour chaque compétence
      3. Temps estimé pour développer chaque compétence
      4. Ressources recommandées (formations, certifications, projets)
      5. Priorités de développement
      6. Plan d'action recommandé
      
      Format de réponse: JSON structuré avec gaps, priorités et recommandations
    `;

    const completion = await deepseek.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: "Vous êtes un expert en analyse des compétences et en développement professionnel. Identifiez précisément les écarts et proposez des solutions concrètes."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.6,
      max_tokens: 1500
    });

    const response = completion.choices[0].message.content;
    
    try {
      return JSON.parse(response);
    } catch (parseError) {
      return {
        missingSkills: [],
        recommendations: [],
        error: "Format de réponse non standard"
      };
    }

  } catch (error) {
    console.error('Erreur DeepSeek pour l\'analyse des écarts:', error);
    return {
      missingSkills: [],
      recommendations: [],
      error: error.message
    };
  }
}

/**
 * Génère des recommandations de parcours éducatifs
 */
async function generateEducationalPathRecommendations(userProfile, targetCareer, skillGaps) {
  try {
    const prompt = `
      Générez des recommandations de parcours éducatifs personnalisées.
      
      Profil utilisateur:
      ${JSON.stringify(userProfile, null, 2)}
      
      Carrière cible: ${targetCareer}
      
      Lacunes de compétences identifiées:
      ${JSON.stringify(skillGaps, null, 2)}
      
      Créez un parcours éducatif qui inclut:
      1. Formations recommandées (cours, certifications, diplômes)
      2. Ordre logique d'apprentissage
      3. Estimations de temps et de coût
      4. Alternatives gratuites et payantes
      5. Critères de sélection (prérequis, accessibilité, reconnaissance)
      6. Jalons de progression
      
      Format de réponse: JSON structuré avec parcours, formations et planification
    `;

    const completion = await deepseek.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: "Vous êtes un expert en conseil en formation et en développement de parcours éducatifs. Proposez des solutions adaptées et réalistes."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.6,
      max_tokens: 1500
    });

    const response = completion.choices[0].message.content;
    
    try {
      return JSON.parse(response);
    } catch (parseError) {
      return {
        educationalPath: [],
        recommendations: [],
        error: "Format de réponse non standard"
      };
    }

  } catch (error) {
    console.error('Erreur DeepSeek pour les parcours éducatifs:', error);
    return {
      educationalPath: [],
      recommendations: [],
      error: error.message
    };
  }
}

/**
 * Analyse le sentiment et l'émotion d'une réponse utilisateur
 */
async function analyzeUserResponseSentiment(response, context) {
  try {
    const prompt = `
      Analysez le sentiment et l'émotion de la réponse utilisateur suivante.
      
      Réponse: "${response}"
      Contexte: ${context}
      
      Fournissez une analyse qui inclut:
      1. Sentiment principal (positif, négatif, neutre)
      2. Émotions détectées
      3. Niveau de confiance
      4. Insights sur l'état d'esprit
      5. Recommandations d'adaptation
      
      Format de réponse: JSON structuré
    `;

    const completion = await deepseek.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: "Vous êtes un expert en analyse de sentiment et en psychologie appliquée. Analysez objectivement les réponses utilisateur."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 800
    });

    const response = completion.choices[0].message.content;
    
    try {
      return JSON.parse(response);
    } catch (parseError) {
      return {
        sentiment: 'neutral',
        emotions: [],
        confidence: 0.5,
        error: "Format de réponse non standard"
      };
    }

  } catch (error) {
    console.error('Erreur DeepSeek pour l\'analyse de sentiment:', error);
    return {
      sentiment: 'neutral',
      emotions: [],
      confidence: 0.5,
      error: error.message
    };
  }
}

/**
 * Génère des feedbacks personnalisés pour les réponses aux tests
 */
async function generatePersonalizedFeedback(userAnswer, correctAnswer, userProfile, questionContext) {
  try {
    const prompt = `
      Générez un feedback personnalisé pour une réponse à un test d'orientation.
      
      Réponse de l'utilisateur: "${userAnswer}"
      Réponse correcte: "${correctAnswer}"
      
      Profil utilisateur:
      ${JSON.stringify(userProfile, null, 2)}
      
      Contexte de la question: ${questionContext}
      
      Créez un feedback qui:
      1. Reconnaît les éléments corrects
      2. Explique les erreurs de manière constructive
      3. S'adapte au niveau de l'utilisateur
      4. Fournit des conseils d'amélioration
      5. Maintient la motivation
      6. Est personnalisé selon le profil
      
      Format de réponse: Texte structuré en français
    `;

    const completion = await deepseek.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: "Vous êtes un formateur expérimenté spécialisé dans le feedback constructif et motivant. Adaptez vos commentaires au profil et au niveau de l'utilisateur."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 400
    });

    return completion.choices[0].message.content;

  } catch (error) {
    console.error('Erreur DeepSeek pour le feedback personnalisé:', error);
    return "Merci pour votre réponse. Continuez à vous entraîner pour améliorer vos compétences !";
  }
}

// Analyser les réponses du test d'orientation avec l'IA
async function analyzeOrientationTestWithAI(userAnswers, userProfile = null) {
  try {
    console.log('🔍 DEBUG: analyzeOrientationTestWithAI appelé');
    
    // Préparer le contexte pour l'IA
    const context = {
      userAnswers: userAnswers,
      userProfile: userProfile,
      timestamp: new Date().toISOString()
    };

    const prompt = `Tu es un expert en orientation professionnelle et en psychologie du travail. 
    
Analyse les réponses de cet utilisateur au test d'orientation et génère une analyse personnalisée et détaillée.

CONTEXTE UTILISATEUR:
${userProfile ? `Profil: ${JSON.stringify(userProfile, null, 2)}` : 'Profil non disponible'}

RÉPONSES AU TEST:
${JSON.stringify(userAnswers, null, 2)}

GÉNÈRE UNE ANALYSE COMPLÈTE INCLUANT:

1. PROFIL DE PERSONNALITÉ:
- Traits dominants (3-5 traits principaux)
- Forces principales
- Points d'amélioration potentiels
- Style de travail préféré

2. RECOMMANDATIONS DE MÉTIERS:
- 5-8 métiers recommandés avec scores de compatibilité (0-100%)
- Explication détaillée pour chaque recommandation
- Secteurs d'activité les plus adaptés

3. COMPÉTENCES ÉVALUÉES:
- Compétences techniques (avec pourcentages)
- Compétences comportementales (avec pourcentages)
- Compétences à développer

4. PARCOURS ÉDUCATIF RECOMMANDÉ:
- Formations suggérées
- Certifications utiles
- Expériences recommandées

5. ANALYSE DÉTAILLÉE:
- Synthèse personnalisée du profil
- Conseils d'orientation
- Étapes suivantes recommandées

FORMAT DE RÉPONSE: JSON structuré avec les sections ci-dessus.

Sois précis, personnalisé et encourageant. Utilise un ton professionnel mais accessible.`;

    const response = await deepseek.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: "Tu es un expert en orientation professionnelle, psychologie du travail et conseil en carrière. Tu analyses les profils avec précision et bienveillance."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2000
    });

    const analysis = response.choices[0].message.content;
    console.log('🔍 DEBUG: Analyse IA générée:', analysis);

    // Essayer de parser le JSON, sinon retourner le texte brut
    try {
      return JSON.parse(analysis);
    } catch (parseError) {
      console.log('⚠️ DEBUG: Impossible de parser le JSON, retour du texte brut');
      return {
        rawAnalysis: analysis,
        error: 'Format non-JSON détecté'
      };
    }

  } catch (error) {
    console.error('❌ DEBUG: Erreur dans analyzeOrientationTestWithAI:', error);
    throw new Error(`Erreur lors de l'analyse IA: ${error.message}`);
  }
}

module.exports = {
  generateCareerRecommendations,
  generateAdaptiveQuestions,
  coachConversation,
  predictMarketTrends,
  analyzeSkillGapsWithAI,
  generateEducationalPathRecommendations,
  analyzeUserResponseSentiment,
  generatePersonalizedFeedback,
  analyzeOrientationTestWithAI
};
