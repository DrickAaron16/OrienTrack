const User = require('../models/User');
const { generateToken } = require('../utils/jwtUtils');
const { OAuth2Client } = require('google-auth-library');
const fetch = require('node-fetch');
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// ========== INSCRIPTION ==========
exports.register = async (req, res) => {
  try {
    const { firstName, lastName, email, password, currentPosition, company, industry, yearsOfExperience, educationLevel, fieldOfStudy, university, graduationYear, skills, interests, location, linkedinProfile, githubProfile, portfolio } = req.body;
    
          console.log('📝 Tentative d\'inscription:', { email, firstName, lastName });
    
    // Validation des champs requis
    if (!firstName || !lastName || !email || !password) {
      console.log('❌ Champs manquants');
      return res.status(400).json({ 
        success: false,
        error: 'Tous les champs sont requis',
        message: 'Veuillez remplir tous les champs obligatoires' 
      });
    }

    // Vérifier si l'utilisateur existe déjà
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      console.log('❌ Utilisateur existant:', email);
      return res.status(400).json({ 
        success: false,
        error: 'Un utilisateur avec cet email existe déjà',
        message: 'Cet email est déjà utilisé. Essayez de vous connecter.' 
      });
    }

    // Créer le nouvel utilisateur
    const userData = { 
      firstName, 
      lastName, 
      email, 
      password,
      currentPosition: currentPosition || null,
      company: company || null,
      industry: industry || null,
      yearsOfExperience: yearsOfExperience || null,
      educationLevel: educationLevel || '',
      fieldOfStudy: fieldOfStudy || null,
      university: university || null,
      graduationYear: graduationYear || null,
      skills: skills || [],
      interests: interests || [],
      location: location || null,
      linkedinProfile: linkedinProfile || null,
      githubProfile: githubProfile || null,
      portfolio: portfolio || null
    };
    
    const user = new User(userData);
    await user.save();
    
    console.log('✅ Utilisateur créé:', user.email);
    
    const token = generateToken(user._id);
    res.status(201).json({
      success: true,
      message: 'Inscription réussie',
      token,
      user: user.getPublicProfile()
    });
  } catch (error) {
    console.error('❌ Register error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Erreur lors de l\'inscription', 
      message: error.message 
    });
  }
};

// ========== LOGIN ==========
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    console.log('🔐 Tentative de connexion:', { email });
    
    if (!email || !password) {
      console.log('❌ Champs manquants');
      return res.status(400).json({ 
        success: false,
        error: 'Email et mot de passe requis',
        message: 'Veuillez saisir votre email et mot de passe' 
      });
    }

    const user = await User.findByEmail(email).select('+password');
    if (!user) {
      console.log('❌ Utilisateur non trouvé:', email);
      return res.status(401).json({ 
        success: false,
        error: 'Email ou mot de passe incorrect',
        message: 'Les informations de connexion sont incorrectes' 
      });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      console.log('❌ Mot de passe incorrect:', email);
      return res.status(401).json({ 
        success: false,
        error: 'Email ou mot de passe incorrect',
        message: 'Les informations de connexion sont incorrectes' 
      });
    }

    if (!user.isActive) {
      console.log('❌ Compte désactivé:', email);
      return res.status(401).json({ 
        success: false,
        error: 'Compte désactivé',
        message: 'Votre compte a été désactivé. Contactez l\'administration.' 
      });
    }

    // Mettre à jour la dernière connexion
    user.lastLogin = new Date();
    await user.save();
    
    const token = generateToken(user._id);
    
    console.log('✅ Connexion réussie:', user.email);
    
    res.json({
      success: true,
      message: 'Connexion réussie',
      token,
      user: user.getPublicProfile()
    });
  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Erreur lors de la connexion', 
      message: error.message 
    });
  }
};

// ========== GOOGLE SIGN-IN ==========
exports.googleSignIn = async (req, res) => {
  try {
    const { idToken, tokenType, userEmail, userName } = req.body;
    console.log('🔍 Google Sign-In - Token reçu:', idToken ? 'Oui' : 'Non');
    console.log('🔍 Google Sign-In - Token type:', tokenType || 'idToken');
    console.log('🔍 Google Sign-In - Token length:', idToken ? idToken.length : 0);
    console.log('🔍 Google Sign-In - User email:', userEmail);
    console.log('🔍 Google Sign-In - User name:', userName);
    
    if (!idToken) {
      console.log('❌ Google Sign-In - Token manquant');
      return res.status(400).json({ error: 'Token Google requis' });
    }

    let payload;
    
    if (tokenType === 'accessToken') {
      // Utiliser l'access token pour obtenir les infos utilisateur
      console.log('🔍 Google Sign-In - Utilisation de l\'access token...');
      try {
        const response = await fetch(`https://www.googleapis.com/oauth2/v2/userinfo?access_token=${idToken}`);
        const userInfo = await response.json();
        
        if (userInfo.error) {
          throw new Error(`Erreur Google API: ${userInfo.error.message}`);
        }
        
        payload = {
          sub: userInfo.id,
          email: userInfo.email,
          given_name: userInfo.given_name || userName?.split(' ')[0] || '',
          family_name: userInfo.family_name || userName?.split(' ').slice(1).join(' ') || '',
          picture: userInfo.picture
        };
        
        console.log('✅ Google Sign-In - Access token validé');
      } catch (error) {
        console.error('❌ Erreur lors de la validation de l\'access token:', error);
        return res.status(401).json({ 
          error: 'Token d\'accès Google invalide',
          message: error.message 
        });
      }
    } else {
      // Utiliser l'ID token (méthode normale)
      console.log('🔍 Google Sign-In - Vérification de l\'ID token...');
      console.log('🔍 Google Sign-In - Client ID principal:', process.env.GOOGLE_CLIENT_ID);
      
      // Liste des client IDs valides du projet orientrack-719bb
      const validClientIds = [
        '90934829892-1oqu5lq778mqsrlqa6i7e5s4ru92gl7b.apps.googleusercontent.com', // Android SHA-1: 1aa26919a5761238fa9ebd10fc94fb1b30d9a463
        '90934829892-qq10mjcf0jjq2ki39o5697md7bjvl8la.apps.googleusercontent.com', // Android SHA-1: 6d6214418df63351af0dd4aab4990f28b8c70e88
        '90934829892-5ua82r0270c864mb4pcc29d648g92o5f.apps.googleusercontent.com', // Web client
        '90934829892-53750d0c24gjnlh0f2bnrte5716qmin4.apps.googleusercontent.com'  // iOS client
      ];
      
      let ticket;
      let validationError;
      
      // Essayer de valider avec chaque client ID valide
      for (const clientId of validClientIds) {
        try {
          console.log('🔍 Google Sign-In - Tentative avec client ID:', clientId);
          ticket = await googleClient.verifyIdToken({
            idToken,
            audience: clientId
          });
          console.log('✅ Google Sign-In - ID Token validé avec client ID:', clientId);
          break;
        } catch (error) {
          console.log('❌ Google Sign-In - Échec avec client ID:', clientId, 'Erreur:', error.message);
          validationError = error;
          continue;
        }
      }
      
      if (!ticket) {
        console.error('❌ Google Sign-In - Aucun client ID valide trouvé');
        throw validationError || new Error('Token ID invalide pour tous les client IDs');
      }
      
      payload = ticket.getPayload();
    }
    
    console.log('📋 Google Sign-In - Payload:', {
      email: payload.email,
      googleId: payload.sub,
      name: `${payload.given_name} ${payload.family_name}`
    });

    const { sub: googleId, email, given_name: firstName, family_name: lastName, picture: avatar } = payload;
    let user = await User.findByGoogleId(googleId);
    if (!user) {
      user = await User.findByEmail(email);
      if (user) {
        user.googleId = googleId;
        user.avatar = avatar;
        await user.save();
      } else {
        user = new User({
          firstName,
          lastName,
          email,
          googleId,
          avatar,
          password: Math.random().toString(36).slice(-10)
        });
        await user.save();
      }
    }
    user.lastLogin = new Date();
    await user.save();
    const token = generateToken(user._id);
    console.log('✅ Google Sign-In - Utilisateur connecté:', user.email);
    res.json({
      success: true,
      message: 'Connexion Google réussie',
      token,
      user: user.getPublicProfile()
    });
  } catch (error) {
    console.error('❌ Google auth error:', error);
    console.error('❌ Error details:', {
      name: error.name,
      message: error.message,
      code: error.code
    });
    res.status(500).json({ 
      error: 'Erreur lors de l\'authentification Google', 
      message: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

// ========== FACEBOOK SIGN-IN ==========
exports.facebookSignIn = async (req, res) => {
  try {
    const { accessToken } = req.body;
    
    console.log('📘 Tentative connexion Facebook');
    
    if (!accessToken) {
      console.log('❌ Token Facebook manquant');
      return res.status(400).json({ 
        success: false,
        error: 'Token Facebook requis',
        message: 'Token d\'accès Facebook manquant' 
      });
    }

    console.log('🔍 Vérification du token Facebook...');
    const fbRes = await fetch(`https://graph.facebook.com/me?fields=id,first_name,last_name,email,picture.type(large)&access_token=${accessToken}`);
    const fbData = await fbRes.json();
    
    if (fbData.error) {
      console.log('❌ Token Facebook invalide:', fbData.error);
      return res.status(401).json({ 
        success: false,
        error: 'Token Facebook invalide', 
        message: 'Le token Facebook n\'est pas valide',
        details: fbData.error 
      });
    }

    const { id: facebookId, email, first_name: firstName, last_name: lastName, picture } = fbData;
    const avatar = picture?.data?.url;
    
    console.log('📋 Données Facebook:', { email, firstName, lastName, facebookId });

    // Chercher l'utilisateur par Facebook ID
    let user = await User.findByFacebookId(facebookId);
    
    if (!user && email) {
      // Chercher par email si pas trouvé par Facebook ID
      user = await User.findByEmail(email);
      if (user) {
        console.log('✅ Utilisateur existant trouvé, liaison avec Facebook');
        user.facebookId = facebookId;
        user.avatar = avatar;
        await user.save();
      }
    }

    if (!user) {
      console.log('📝 Création nouvel utilisateur Facebook');
      user = new User({
        firstName,
        lastName,
        email,
        facebookId,
        avatar,
        password: Math.random().toString(36).slice(-10) // Mot de passe aléatoire
      });
      await user.save();
    }

    user.lastLogin = new Date();
    await user.save();
    
    const token = generateToken(user._id);
    
    console.log('✅ Connexion Facebook réussie:', user.email);
    
    res.json({
      success: true,
      message: 'Connexion Facebook réussie',
      token,
      user: user.getPublicProfile()
    });
  } catch (error) {
    console.error('❌ Facebook auth error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Erreur lors de l\'authentification Facebook', 
      message: error.message 
    });
  }
};

// ========== APPLE SIGN-IN ==========
exports.appleSignIn = async (req, res) => {
  try {
    const { identityToken, authorizationCode, userIdentifier, email, fullName } = req.body;
    
    console.log('🍎 Tentative connexion Apple');
    console.log('📋 Données reçues:', { userIdentifier, email, fullName });
    
    if (!identityToken || !userIdentifier) {
      console.log('❌ Données Apple manquantes');
      return res.status(400).json({ 
        success: false,
        error: 'Token Apple et identifiant utilisateur requis',
        message: 'Données d\'authentification Apple incomplètes' 
      });
    }

    // TODO: Vérifier le token Apple avec Apple's servers
    // Pour l'instant, on fait confiance au token du client
    // En production, il faudrait vérifier le token avec Apple

    let user = await User.findByAppleId(userIdentifier);
    
    if (!user && email) {
      console.log('🔍 Recherche par email:', email);
      user = await User.findByEmail(email);
      if (user) {
        console.log('✅ Utilisateur existant trouvé, liaison avec Apple');
        user.appleId = userIdentifier;
        await user.save();
      }
    }
    
    if (!user) {
      console.log('📝 Création nouvel utilisateur Apple');
      const nameParts = fullName ? fullName.split(' ') : [];
      const firstName = nameParts[0] || 'Utilisateur';
      const lastName = nameParts.slice(1).join(' ') || 'Apple';
      const userEmail = email || `${userIdentifier}@apple.signin.local`;
      
      user = new User({
        firstName,
        lastName,
        email: userEmail,
        appleId: userIdentifier,
        password: Math.random().toString(36).slice(-10)
      });
      await user.save();
    }
    
    user.lastLogin = new Date();
    await user.save();
    
    const token = generateToken(user._id);
    
    console.log('✅ Connexion Apple réussie:', user.email);
    
    res.json({
      success: true,
      message: 'Connexion Apple réussie',
      token,
      user: user.getPublicProfile()
    });
  } catch (error) {
    console.error('❌ Apple auth error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Erreur lors de l\'authentification Apple', 
      message: error.message 
    });
  }
};

// ========== WHATSAPP SIGN-IN (prévu pour le futur) ==========
exports.whatsappSignIn = async (req, res) => {
  try {
    const { whatsappId, fullName, email } = req.body;
    if (!whatsappId) {
      return res.status(400).json({ error: 'WhatsApp ID requis' });
    }
    let user = await User.findByWhatsappId(whatsappId);
    if (!user && email) {
      user = await User.findByEmail(email);
      if (user) {
        user.whatsappId = whatsappId;
        await user.save();
      }
    }
    if (!user) {
      user = new User({
        firstName: fullName?.split(' ')[0] || 'Utilisateur',
        lastName: fullName?.split(' ').slice(1).join(' ') || '',
        email,
        whatsappId,
        password: Math.random().toString(36).slice(-10)
      });
      await user.save();
    }
    user.lastLogin = new Date();
    await user.save();
    const token = generateToken(user._id);
    res.json({
      success: true,
      message: 'Connexion WhatsApp réussie',
      token,
      user: user.getPublicProfile()
    });
  } catch (error) {
    console.error('WhatsApp auth error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'authentification WhatsApp', message: error.message });
  }
};

// ========== GET PROFILE ==========
exports.getMe = async (req, res) => {
  try {
    // L'utilisateur est déjà attaché par le middleware d'authentification
    console.log('👤 Récupération profil utilisateur:', req.user.email);
    
    res.json({
      success: true,
      user: req.user.getPublicProfile()
    });
  } catch (error) {
    console.error('❌ Get user error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Erreur lors de la récupération des informations utilisateur',
      message: error.message 
    });
  }
};

// ========== UPDATE PROFILE ==========
exports.updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, email, currentPosition, company, industry, yearsOfExperience, educationLevel, fieldOfStudy, university, graduationYear, skills, interests, location, linkedinProfile, githubProfile, portfolio, selectedCareerId } = req.body;
    const userId = req.user._id;
    
    console.log('📝 Mise à jour profil:', { userId, email, firstName, lastName });
    
    // Validation des champs
    if (!firstName || !lastName || !email) {
      return res.status(400).json({
        success: false,
        error: 'Les champs prénom, nom et email sont requis',
        message: 'Veuillez remplir tous les champs obligatoires'
      });
    }

    // Vérifier si l'email est déjà utilisé par un autre utilisateur
    if (email !== req.user.email) {
      const existingUser = await User.findByEmail(email);
      if (existingUser && existingUser._id.toString() !== userId.toString()) {
        return res.status(400).json({
          success: false,
          error: 'Cet email est déjà utilisé',
          message: 'Veuillez choisir un autre email'
        });
      }
    }

    // Mettre à jour l'utilisateur
    const updateData = { firstName, lastName, email };
    if (currentPosition !== undefined) updateData.currentPosition = currentPosition;
    if (company !== undefined) updateData.company = company;
    if (industry !== undefined) updateData.industry = industry;
    if (yearsOfExperience !== undefined) updateData.yearsOfExperience = yearsOfExperience;
    if (educationLevel !== undefined) updateData.educationLevel = educationLevel;
    if (fieldOfStudy !== undefined) updateData.fieldOfStudy = fieldOfStudy;
    if (university !== undefined) updateData.university = university;
    if (graduationYear !== undefined) updateData.graduationYear = graduationYear;
    if (skills !== undefined) updateData.skills = skills;
    if (interests !== undefined) updateData.interests = interests;
    if (location !== undefined) updateData.location = location;
    if (linkedinProfile !== undefined) updateData.linkedinProfile = linkedinProfile;
    if (githubProfile !== undefined) updateData.githubProfile = githubProfile;
    if (portfolio !== undefined) updateData.portfolio = portfolio;
    if (selectedCareerId !== undefined) updateData.selectedCareerId = selectedCareerId;

    const user = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'Utilisateur non trouvé',
        message: 'Impossible de mettre à jour le profil'
      });
    }

    console.log('✅ Profil mis à jour:', user.email);

    res.json({
      success: true,
      message: 'Profil mis à jour avec succès',
      user: user.getPublicProfile()
    });
  } catch (error) {
    console.error('❌ Update profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la mise à jour du profil',
      message: error.message
    });
  }
};

// ========== LOGOUT ==========
exports.logout = async (req, res) => {
  try {
    // Pour un système stateless avec JWT, le logout côté serveur est optionnel
    // Le token sera invalidé côté client
    console.log('👋 Déconnexion utilisateur:', req.user?.email || 'Inconnu');
    
    res.json({
      success: true,
      message: 'Déconnexion réussie'
    });
  } catch (error) {
    console.error('❌ Logout error:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la déconnexion',
      message: error.message
    });
  }
};

// ========== DELETE ACCOUNT ==========
exports.deleteAccount = async (req, res) => {
  try {
    const userId = req.user._id;
    
    console.log('🗑️ Suppression compte utilisateur:', req.user.email);
    
    // Désactiver le compte plutôt que le supprimer complètement
    const user = await User.findByIdAndUpdate(
      userId,
      { isActive: false },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'Utilisateur non trouvé',
        message: 'Impossible de supprimer le compte'
      });
    }

    console.log('✅ Compte désactivé:', user.email);

    res.json({
      success: true,
      message: 'Compte supprimé avec succès'
    });
  } catch (error) {
    console.error('❌ Delete account error:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la suppression du compte',
      message: error.message
    });
  }
};