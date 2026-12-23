import './globals.css';
import { I18nProvider } from '../lib/i18n';
import Header from '../components/Header';

export const metadata = { title: 'Médiathèque', description: 'Photos, vidéos et directs de l\'église' };

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>
        <I18nProvider>
          <Header />
          <main className="container">{children}</main>
        </I18nProvider>
      </body>
    </html>
  );
}
