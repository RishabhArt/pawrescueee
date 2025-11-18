import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Translation resources
const resources = {
  en: {
    translation: {
      // Navigation
      "nav.home": "Home",
      "nav.report": "Report Emergency",
      "nav.adopt": "Adopt",
      "nav.map": "Live Map",
      "nav.messages": "Messages",
      "nav.profile": "Profile",
      "nav.settings": "Settings",
      
      // Home page
      "home.hero.title": "Every Animal Deserves a",
      "home.hero.subtitle": "Second Chance",
      "home.hero.description": "Connect rescuers, shelters, and animal lovers in one platform. Report emergencies, find adoptable pets, and help build a community that saves lives every day.",
      "home.hero.reportBtn": "Report Emergency",
      "home.hero.adoptBtn": "Find a Pet",
      "home.features.title": "How PawRescue Works",
      "home.features.description": "Our platform connects all stakeholders in animal rescue and adoption, creating a seamless experience that saves time and lives.",
      
      // Stats
      "stats.rescued": "Animals Rescued",
      "stats.adoptions": "Successful Adoptions",
      "stats.ngos": "Partner NGOs",
      "stats.cities": "Cities Covered",
      
      // Settings
      "settings.title": "Settings",
      "settings.subtitle": "Customize your PawRescue experience and manage your account preferences",
      "settings.account": "Account",
      "settings.notifications": "Notifications",
      "settings.privacy": "Privacy",
      "settings.appearance": "Appearance",
      "settings.data": "Data",
      "settings.theme": "Theme",
      "settings.language": "Language",
      "settings.timezone": "Timezone",
      "settings.save": "Save Changes",
      "settings.export": "Export Data",
      
      // Common
      "common.loading": "Loading...",
      "common.save": "Save",
      "common.cancel": "Cancel",
      "common.delete": "Delete",
      "common.edit": "Edit",
      "common.submit": "Submit",
      "common.search": "Search",
      "common.filter": "Filter",
      
      // Auth
      "auth.login": "Sign In",
      "auth.register": "Create Account",
      "auth.logout": "Sign Out",
      "auth.email": "Email",
      "auth.password": "Password",
      "auth.confirmPassword": "Confirm Password",
      "auth.name": "Full Name",
      "auth.rememberMe": "Remember me",
      "auth.forgotPassword": "Forgot Password?",
      "auth.noAccount": "Don't have an account?",
      "auth.hasAccount": "Already have an account?",
      "auth.createAccount": "Create one now",
      "auth.signInHere": "Sign in here",
      
      // Messages
      "messages.title": "Messages",
      "messages.search": "Search contacts...",
      "messages.newChat": "New Chat",
      "messages.selectChat": "Select a contact to start messaging",
      "messages.typeMessage": "Type a message...",
      "messages.send": "Send",
      
      // Adoption
      "adoption.title": "Find Your Perfect Pet",
      "adoption.available": "Available for Adoption",
      "adoption.apply": "Apply to Adopt",
      "adoption.contact": "Contact Shelter",
      "adoption.learnMore": "Learn More",
      
      // Report
      "report.title": "Report Animal Emergency",
      "report.description": "Help us rescue animals in distress",
      "report.location": "Location",
      "report.photos": "Upload Photos",
      "report.submit": "Submit Report",
      
      // Notifications
      "notification.success": "Success!",
      "notification.error": "Error",
      "notification.warning": "Warning",
      "notification.info": "Info"
    }
  },
  hi: {
    translation: {
      // Navigation
      "nav.home": "होम",
      "nav.report": "आपातकालीन रिपोर्ट",
      "nav.adopt": "गोद लें",
      "nav.map": "लाइव मैप",
      "nav.messages": "संदेश",
      "nav.profile": "प्रोफ़ाइल",
      "nav.settings": "सेटिंग्स",
      
      // Home page
      "home.hero.title": "हर जानवर का हक है",
      "home.hero.subtitle": "दूसरा मौका",
      "home.hero.description": "बचावकर्ताओं, आश्रय स्थलों और पशु प्रेमियों को एक मंच पर जोड़ें। आपातकाल की रिपोर्ट करें, गोद लेने योग्य पालतू जानवर खोजें, और हर दिन जीवन बचाने वाले समुदाय बनाने में मदद करें।",
      "home.hero.reportBtn": "आपातकालीन रिपोर्ट करें",
      "home.hero.adoptBtn": "पालतू जानवर खोजें",
      "home.features.title": "PawRescue कैसे काम करता है",
      "home.features.description": "हमारा प्लेटफ़ॉर्म पशु बचाव और गोद लेने में सभी हितधारकों को जोड़ता है, एक निर्बाध अनुभव बनाता है जो समय और जीवन बचाता है।",
      
      // Stats
      "stats.rescued": "बचाए गए जानवर",
      "stats.adoptions": "सफल गोद लेने",
      "stats.ngos": "साझेदार एनजीओ",
      "stats.cities": "शहर कवर किए गए",
      
      // Settings
      "settings.title": "सेटिंग्स",
      "settings.subtitle": "अपने PawRescue अनुभव को अनुकूलित करें और अपनी खाता प्राथमिकताएं प्रबंधित करें",
      "settings.account": "खाता",
      "settings.notifications": "सूचनाएं",
      "settings.privacy": "गोपनीयता",
      "settings.appearance": "दिखावट",
      "settings.data": "डेटा",
      "settings.theme": "थीम",
      "settings.language": "भाषा",
      "settings.timezone": "समय क्षेत्र",
      "settings.save": "परिवर्तन सहेजें",
      "settings.export": "डेटा निर्यात करें",
      
      // Common
      "common.loading": "लोड हो रहा है...",
      "common.save": "सहेजें",
      "common.cancel": "रद्द करें",
      "common.delete": "हटाएं",
      "common.edit": "संपादित करें",
      "common.submit": "जमा करें",
      "common.search": "खोजें",
      "common.filter": "फ़िल्टर",
      
      // Auth
      "auth.login": "साइन इन करें",
      "auth.register": "खाता बनाएं",
      "auth.logout": "साइन आउट",
      "auth.email": "ईमेल",
      "auth.password": "पासवर्ड",
      "auth.confirmPassword": "पासवर्ड की पुष्टि करें",
      "auth.name": "पूरा नाम",
      "auth.rememberMe": "मुझे याद रखें",
      "auth.forgotPassword": "पासवर्ड भूल गए?",
      "auth.noAccount": "खाता नहीं है?",
      "auth.hasAccount": "पहले से खाता है?",
      "auth.createAccount": "अभी बनाएं",
      "auth.signInHere": "यहां साइन इन करें",
      
      // Messages
      "messages.title": "संदेश",
      "messages.search": "संपर्क खोजें...",
      "messages.newChat": "नई चैट",
      "messages.selectChat": "संदेश शुरू करने के लिए एक संपर्क चुनें",
      "messages.typeMessage": "संदेश लिखें...",
      "messages.send": "भेजें",
      
      // Adoption
      "adoption.title": "अपना सही पालतू जानवर खोजें",
      "adoption.available": "गोद लेने के लिए उपलब्ध",
      "adoption.apply": "गोद लेने के लिए आवेदन करें",
      "adoption.contact": "आश्रय से संपर्क करें",
      "adoption.learnMore": "और जानें",
      
      // Report
      "report.title": "पशु आपातकाल रिपोर्ट करें",
      "report.description": "संकट में जानवरों को बचाने में हमारी मदद करें",
      "report.location": "स्थान",
      "report.photos": "फ़ोटो अपलोड करें",
      "report.submit": "रिपोर्ट जमा करें",
      
      // Notifications
      "notification.success": "सफलता!",
      "notification.error": "त्रुटि",
      "notification.warning": "चेतावनी",
      "notification.info": "जानकारी"
    }
  },
  es: {
    translation: {
      // Navigation
      "nav.home": "Inicio",
      "nav.report": "Reportar Emergencia",
      "nav.adopt": "Adoptar",
      "nav.map": "Mapa en Vivo",
      "nav.messages": "Mensajes",
      "nav.profile": "Perfil",
      "nav.settings": "Configuración",
      
      // Home page
      "home.hero.title": "Cada Animal Merece una",
      "home.hero.subtitle": "Segunda Oportunidad",
      "home.hero.description": "Conecta rescatadores, refugios y amantes de los animales en una plataforma. Reporta emergencias, encuentra mascotas adoptables y ayuda a construir una comunidad que salva vidas todos los días.",
      "home.hero.reportBtn": "Reportar Emergencia",
      "home.hero.adoptBtn": "Encontrar una Mascota",
      "home.features.title": "Cómo Funciona PawRescue",
      "home.features.description": "Nuestra plataforma conecta a todas las partes interesadas en el rescate y adopción de animales, creando una experiencia perfecta que ahorra tiempo y vidas.",
      
      // Stats
      "stats.rescued": "Animales Rescatados",
      "stats.adoptions": "Adopciones Exitosas",
      "stats.ngos": "ONGs Asociadas",
      "stats.cities": "Ciudades Cubiertas",
      
      // Settings
      "settings.title": "Configuración",
      "settings.subtitle": "Personaliza tu experiencia PawRescue y gestiona tus preferencias de cuenta",
      "settings.account": "Cuenta",
      "settings.notifications": "Notificaciones",
      "settings.privacy": "Privacidad",
      "settings.appearance": "Apariencia",
      "settings.data": "Datos",
      "settings.theme": "Tema",
      "settings.language": "Idioma",
      "settings.timezone": "Zona Horaria",
      "settings.save": "Guardar Cambios",
      "settings.export": "Exportar Datos",
      
      // Common
      "common.loading": "Cargando...",
      "common.save": "Guardar",
      "common.cancel": "Cancelar",
      "common.delete": "Eliminar",
      "common.edit": "Editar",
      "common.submit": "Enviar",
      "common.search": "Buscar",
      "common.filter": "Filtrar",
      
      // Auth
      "auth.login": "Iniciar Sesión",
      "auth.register": "Crear Cuenta",
      "auth.logout": "Cerrar Sesión",
      "auth.email": "Correo Electrónico",
      "auth.password": "Contraseña",
      "auth.confirmPassword": "Confirmar Contraseña",
      "auth.name": "Nombre Completo",
      "auth.rememberMe": "Recuérdame",
      "auth.forgotPassword": "¿Olvidaste tu contraseña?",
      "auth.noAccount": "¿No tienes cuenta?",
      "auth.hasAccount": "¿Ya tienes cuenta?",
      "auth.createAccount": "Crear una ahora",
      "auth.signInHere": "Inicia sesión aquí",
      
      // Messages
      "messages.title": "Mensajes",
      "messages.search": "Buscar contactos...",
      "messages.newChat": "Nuevo Chat",
      "messages.selectChat": "Selecciona un contacto para comenzar a enviar mensajes",
      "messages.typeMessage": "Escribe un mensaje...",
      "messages.send": "Enviar",
      
      // Adoption
      "adoption.title": "Encuentra Tu Mascota Perfecta",
      "adoption.available": "Disponible para Adopción",
      "adoption.apply": "Solicitar Adopción",
      "adoption.contact": "Contactar Refugio",
      "adoption.learnMore": "Aprender Más",
      
      // Report
      "report.title": "Reportar Emergencia Animal",
      "report.description": "Ayúdanos a rescatar animales en peligro",
      "report.location": "Ubicación",
      "report.photos": "Subir Fotos",
      "report.submit": "Enviar Reporte",
      
      // Notifications
      "notification.success": "¡Éxito!",
      "notification.error": "Error",
      "notification.warning": "Advertencia",
      "notification.info": "Información"
    }
  },
  fr: {
    translation: {
      // Navigation
      "nav.home": "Accueil",
      "nav.report": "Signaler Urgence",
      "nav.adopt": "Adopter",
      "nav.map": "Carte en Direct",
      "nav.messages": "Messages",
      "nav.profile": "Profil",
      "nav.settings": "Paramètres",
      
      // Home page
      "home.hero.title": "Chaque Animal Mérite une",
      "home.hero.subtitle": "Seconde Chance",
      "home.hero.description": "Connectez sauveteurs, refuges et amoureux des animaux sur une seule plateforme. Signalez les urgences, trouvez des animaux adoptables et aidez à construire une communauté qui sauve des vies chaque jour.",
      "home.hero.reportBtn": "Signaler Urgence",
      "home.hero.adoptBtn": "Trouver un Animal",
      "home.features.title": "Comment Fonctionne PawRescue",
      "home.features.description": "Notre plateforme connecte toutes les parties prenantes du sauvetage et de l'adoption d'animaux, créant une expérience transparente qui économise du temps et des vies.",
      
      // Stats
      "stats.rescued": "Animaux Sauvés",
      "stats.adoptions": "Adoptions Réussies",
      "stats.ngos": "ONG Partenaires",
      "stats.cities": "Villes Couvertes",
      
      // Settings
      "settings.title": "Paramètres",
      "settings.subtitle": "Personnalisez votre expérience PawRescue et gérez vos préférences de compte",
      "settings.account": "Compte",
      "settings.notifications": "Notifications",
      "settings.privacy": "Confidentialité",
      "settings.appearance": "Apparence",
      "settings.data": "Données",
      "settings.theme": "Thème",
      "settings.language": "Langue",
      "settings.timezone": "Fuseau Horaire",
      "settings.save": "Enregistrer",
      "settings.export": "Exporter Données",
      
      // Common
      "common.loading": "Chargement...",
      "common.save": "Enregistrer",
      "common.cancel": "Annuler",
      "common.delete": "Supprimer",
      "common.edit": "Modifier",
      "common.submit": "Soumettre",
      "common.search": "Rechercher",
      "common.filter": "Filtrer",
      
      // Auth
      "auth.login": "Se Connecter",
      "auth.register": "Créer un Compte",
      "auth.logout": "Se Déconnecter",
      "auth.email": "E-mail",
      "auth.password": "Mot de Passe",
      "auth.confirmPassword": "Confirmer Mot de Passe",
      "auth.name": "Nom Complet",
      "auth.rememberMe": "Se souvenir de moi",
      "auth.forgotPassword": "Mot de passe oublié?",
      "auth.noAccount": "Pas de compte?",
      "auth.hasAccount": "Vous avez déjà un compte?",
      "auth.createAccount": "Créer maintenant",
      "auth.signInHere": "Connectez-vous ici",
      
      // Messages
      "messages.title": "Messages",
      "messages.search": "Rechercher contacts...",
      "messages.newChat": "Nouveau Chat",
      "messages.selectChat": "Sélectionnez un contact pour commencer à envoyer des messages",
      "messages.typeMessage": "Tapez un message...",
      "messages.send": "Envoyer",
      
      // Adoption
      "adoption.title": "Trouvez Votre Animal Parfait",
      "adoption.available": "Disponible pour Adoption",
      "adoption.apply": "Demander Adoption",
      "adoption.contact": "Contacter Refuge",
      "adoption.learnMore": "En Savoir Plus",
      
      // Report
      "report.title": "Signaler Urgence Animale",
      "report.description": "Aidez-nous à sauver les animaux en détresse",
      "report.location": "Emplacement",
      "report.photos": "Télécharger Photos",
      "report.submit": "Soumettre Rapport",
      
      // Notifications
      "notification.success": "Succès!",
      "notification.error": "Erreur",
      "notification.warning": "Avertissement",
      "notification.info": "Information"
    }
  }
};

// Safely get language from localStorage with fallback
const getInitialLanguage = () => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return localStorage.getItem('app_language') || 'en';
    }
  } catch (error) {
    console.warn('Failed to access localStorage:', error);
  }
  return 'en';
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: getInitialLanguage(),
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;