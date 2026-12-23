'use client';
import { createContext, useContext, useEffect, useState } from 'react';

const dict = {
  fr: {
    site: 'Médiathèque', all: 'Tous', type: 'Type', date: 'Date', from: 'Du', to: 'Au',
    search: 'Rechercher', reset: 'Réinitialiser', empty: 'Aucun contenu trouvé.', loading: 'Chargement...',
    download: 'Télécharger', open: 'Ouvrir le lien', back: '← Retour', admin: 'Espace équipe',
    culte: 'Culte', semaine_priere: 'Semaine de prière', heure_solution: "L'heure de la solution",
    enseignement: 'Enseignement', special: 'Spécial',
    photo: 'Photo', video_file: 'Vidéo (fichier)', youtube: 'Lien YouTube', facebook: 'Lien Facebook', tiktok: 'Lien TikTok',
    login: 'Connexion', email: 'E-mail', password: 'Mot de passe', logout: 'Déconnexion',
    add: 'Ajouter un contenu', title: 'Titre', description: 'Description', kind: 'Format', link: 'Lien', file: 'Fichier',
    save: 'Enregistrer', saved: 'Contenu ajouté.', del: 'Supprimer', confirmDel: 'Supprimer ce contenu ?',
    notStaff: "Ce compte n'a pas accès à l'espace équipe.", list: 'Contenus publiés', error: 'Erreur'
  },
  en: {
    site: 'Media Library', all: 'All', type: 'Type', date: 'Date', from: 'From', to: 'To',
    search: 'Search', reset: 'Reset', empty: 'No content found.', loading: 'Loading...',
    download: 'Download', open: 'Open link', back: '← Back', admin: 'Team area',
    culte: 'Service', semaine_priere: 'Prayer week', heure_solution: 'The Solution Hour',
    enseignement: 'Teaching', special: 'Special',
    photo: 'Photo', video_file: 'Video (file)', youtube: 'YouTube link', facebook: 'Facebook link', tiktok: 'TikTok link',
    login: 'Sign in', email: 'Email', password: 'Password', logout: 'Sign out',
    add: 'Add content', title: 'Title', description: 'Description', kind: 'Format', link: 'Link', file: 'File',
    save: 'Save', saved: 'Content added.', del: 'Delete', confirmDel: 'Delete this item?',
    notStaff: 'This account has no access to the team area.', list: 'Published content', error: 'Error'
  }
};

const Ctx = createContext({ lang: 'fr', setLang: () => {}, t: (k) => k });

export function I18nProvider({ children }) {
  const [lang, setLang] = useState('fr');
  useEffect(() => {
    const s = localStorage.getItem('lang');
    if (s === 'fr' || s === 'en') setLang(s);
  }, []);
  const change = (l) => { setLang(l); localStorage.setItem('lang', l); };
  const t = (k) => (dict[lang] && dict[lang][k]) || dict.fr[k] || k;
  return <Ctx.Provider value={{ lang, setLang: change, t }}>{children}</Ctx.Provider>;
}

export const useI18n = () => useContext(Ctx);
