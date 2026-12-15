import { Layout } from './components/Layout';
import { AppProvider, useAppContext } from './context/AppContext';
import { AboutPage } from './pages/AboutPage';
import { ActivitiesPage } from './pages/ActivitiesPage';
import { ActivityDetailPage } from './pages/ActivityDetailPage';
import { AdminPage } from './pages/AdminPage';
import { BloodDonorsPage } from './pages/BloodDonorsPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { MembersPage } from './pages/MembersPage';
import { TransparencyPage } from './pages/TransparencyPage';

function RouterView() {
  const { currentPath } = useAppContext();
  const cleanPath = currentPath.split('?')[0].split('#')[0] || '/';

  if (cleanPath === '/' || cleanPath === '') return <HomePage />;
  if (cleanPath === '/about') return <AboutPage />;
  if (cleanPath === '/activities') return <ActivitiesPage />;
  if (cleanPath.startsWith('/activities/')) {
    const slug = cleanPath.replace('/activities/', '');
    return <ActivityDetailPage slug={slug} />;
  }
  if (cleanPath === '/blood-donors') return <BloodDonorsPage />;
  if (cleanPath === '/transparency') return <TransparencyPage />;
  if (cleanPath === '/members') return <MembersPage />;
  if (cleanPath === '/contact') return <ContactPage />;
  if (cleanPath.startsWith('/admin')) return <AdminPage />;
  return <HomePage />;
}

export default function App() {
  return (
    <AppProvider>
      <Layout>
        <RouterView />
      </Layout>
    </AppProvider>
  );
}
