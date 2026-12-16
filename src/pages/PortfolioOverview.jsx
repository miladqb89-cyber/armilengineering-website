import { useState } from 'react';
import { projects, projectCategories } from '../data/projects';
import { ProjectShell, ProjectHero, ProjectHeading, ProjectButton, PortfolioCard, ProjectModel } from '../components/ProjectLayout';
import ImageLightbox from '../components/ImageLightbox';
export default function PortfolioOverview() {
  const [filter, setFilter] = useState('All Projects'), [gallery, setGallery] = useState(null);
  const visible = projects.filter(project => project.status === 'published' && (filter === 'All Projects' || project.categories.includes(filter)));
  return <ProjectShell>
    <ProjectHero />
    <section className="pf-section pf-photo-structure" id="portfolio"><div className="pf-wrap"><ProjectHeading label="01 / Selected projects" title="Four projects. Connected expertise.">Explore institutional, residential, stair and community facility detailing.</ProjectHeading>
      <div className="pf-filters" role="group" aria-label="Filter projects by category">{projectCategories.map(category => <button type="button" key={category} aria-pressed={filter === category} onClick={() => setFilter(category)}>{category}</button>)}</div>
      <p className="pf-result-count" role="status">{visible.length} {visible.length === 1 ? 'project' : 'projects'} · {filter}</p>
      <div className="pf-project-grid">{visible.map(project => <PortfolioCard key={project.slug} project={project} onOpenImage={setGallery} />)}</div>
      {!visible.length && <div className="pf-panel"><h3>No projects in this category yet.</h3><p>Explore the complete portfolio or contact us about your scope.</p><button className="pf-button pf-secondary" type="button" onClick={() => setFilter('All Projects')}>Show All Projects</button></div>}
    </div></section>
    <section className="pf-section" id="model"><div className="pf-wrap"><ProjectHeading label="02 / Featured model showcase" title="Original geometry. A new perspective." /><ProjectModel project={projects.find(project => project.featured && project.model)} /></div></section>
    <section className="pf-section pf-photo-documents pf-final"><div className="pf-wrap pf-panel"><span className="pf-label">Discuss your next project</span><h2>From project information to coordinated detail.</h2><p>Share your drawings and detailing requirements with ArMiL.</p><div className="pf-actions"><ProjectButton to="/quote">Request a Project Consultation</ProjectButton><ProjectButton to="/services" secondary>Explore Services</ProjectButton><ProjectButton to="/contact" secondary>Contact Us</ProjectButton></div></div></section>
    <ImageLightbox open={Boolean(gallery)} title={gallery?.title} images={gallery ? gallery.images.map(image => './images/' + image) : []} onClose={() => setGallery(null)} />
  </ProjectShell>;
}
