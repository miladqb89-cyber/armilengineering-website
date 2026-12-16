import { Routes, Route } from "react-router-dom";
import DesignSystem from "./components/DesignSystem";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import About from "./pages/About";
import Services from "./pages/Services";
import ServicePage from "./pages/ServicePage";
import { services } from "./data/services";
import Projects from "./pages/Projects";
import ProjectPage from "./pages/ProjectPage";
import { projects } from "./data/projects";
import Contact from "./pages/Contact";
import Quote from "./pages/Quote";
import Resources from "./pages/Resources";
import StorePage from "./pages/Store";
import ToolsPage from "./pages/Tools";
import SteelWeightCalculator from "./pages/SteelWeightCalculator";

export default function App() {
  return (
    <div className="site-shell">
      <div className="bg-base" />
      <Header />

      <main className="page-main">
        <DesignSystem>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          {services.map(({ slug }) => <Route key={slug} path={'/services/' + slug} element={<ServicePage slug={slug} />} />)}
          <Route path="/projects" element={<Projects />} />
          {projects.filter(project => project.status === 'published').map(({ slug }) => <Route key={slug} path={'/projects/' + slug} element={<ProjectPage slug={slug} />} />)}
          <Route path="/contact" element={<Contact />} />
          <Route path="/quote" element={<Quote />} />
          <Route path="/resources" element={<Resources />} />
          <Route path="/store" element={<StorePage />} />
          <Route path="/tools" element={<ToolsPage />} />
          <Route path="/tools/steel-weight" element={<SteelWeightCalculator />} />
        </Routes>
        </DesignSystem>
      </main>

      <Footer />
    </div>
  );
}
