import { ProjectsPage } from './pages/ProjectsPage';
import PortfolioPage from './pages/PortfolioPage';

export default function App() {
  return window.location.pathname === '/projects' ? <ProjectsPage /> : <PortfolioPage />;
}