import { useState } from 'react';
import { projectBySlug, projectPath, projectQuotePath } from '../data/projects';
import { services, servicePath } from '../data/services';
import { ProjectShell, ProjectHero, ProjectHeading, ProjectButton, ProjectGallery, ProjectModel } from '../components/ProjectLayout';
import ImageLightbox from '../components/ImageLightbox';
export default function ProjectPage({ slug }) {
  const project = projectBySlug(slug), [heroImage, setHeroImage] = useState(false);
  return <ProjectShell key={slug}>
    <ProjectHero project={project} onOpenImage={() => setHeroImage(true)} />
    <section className="pf-section pf-photo-structure"><div className="pf-wrap pf-two"><div className="pf-panel"><ProjectHeading label="01 / Project overview" title="A clear picture of the scope." /><p>{project.overview}</p></div><div className="pf-panel"><ProjectHeading label="02 / Engineering scope" title="Detailing and coordination." /><ul>{project.scope.map(item => <li key={item}>{item}</li>)}</ul></div></div></section>
    <section className="pf-section"><div className="pf-wrap pf-two"><div className="pf-panel"><ProjectHeading label="03 / Software & technology" title="Connected model information." /><ul>{project.technology.map(item => <li key={item}>{item}</li>)}</ul></div><div className="pf-panel"><ProjectHeading label="04 / Technical deliverables" title="Information for the next step." /><ul>{project.deliverables.map(item => <li key={item}>{item}</li>)}</ul></div></div></section>
    <section className="pf-section pf-photo-documents"><div className="pf-wrap"><ProjectHeading label="05 / Original project gallery" title="Look closer at the engineering." >View the complete original image with zoom and pan.</ProjectHeading><ProjectGallery project={project} /></div></section>
    {project.model && <section className="pf-section" id="model"><div className="pf-wrap"><ProjectHeading label="06 / Interactive model" title="Explore the geometry. Control the view." /><ProjectModel project={project} /></div></section>}
    <section className="pf-section pf-photo-structure"><div className="pf-wrap"><ProjectHeading label="Related expertise" title="Services behind the project." /><div className="pf-two">{project.services.map(slug => {const service = services.find(item => item.slug === slug); return <div className="pf-panel" key={slug}><h3>{service.title}</h3><p>{service.summary}</p><ProjectButton to={servicePath(slug)} secondary>View Service</ProjectButton></div>;})}</div></div></section>
    <section className="pf-section"><div className="pf-wrap"><ProjectHeading label="Continue exploring" title="Related projects." /><div className="pf-two">{project.related.map(slug => {const related = projectBySlug(slug);return <article className="pf-panel" key={slug}><span className="pf-label">{related.category}</span><h3>{related.title}</h3><p>{related.summary}</p><ProjectButton to={projectPath(slug)} secondary>View Project</ProjectButton></article>;})}</div></div></section>
    <section className="pf-section pf-final"><div className="pf-wrap pf-panel"><span className="pf-label">Start a project conversation</span><h2>Bring your next detailing scope into focus.</h2><p>Discuss a new project with the service team behind this type of work.</p><div className="pf-actions"><ProjectButton to={projectQuotePath(project)}>Request a Quote</ProjectButton><ProjectButton to="/projects" secondary>Back to All Projects</ProjectButton><ProjectButton to="/contact" secondary>Contact Us</ProjectButton></div></div></section>
    <ImageLightbox open={heroImage} images={['./images/' + project.image]} title={project.title} onClose={() => setHeroImage(false)} />
  </ProjectShell>;
}
