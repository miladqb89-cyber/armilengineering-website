import { NavLink } from "react-router-dom";
import { services, servicePath } from "../data/services";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div className="footer-brand">ArMiL</div>
          <p>Engineering Precision. Delivered with Confidence.</p>
        </div>

        <div>
          <div className="footer-heading">Quick Links</div>
          <div className="footer-links">
            <NavLink to="/">Home</NavLink>
            <NavLink to="/about">About</NavLink>
            <NavLink to="/services">Services</NavLink>
            <NavLink to="/projects">Projects</NavLink>
            <NavLink to="/contact">Contact</NavLink>
          </div>
        </div>

        <div>
          <div className="footer-heading">Contact</div>
          <div className="footer-text">
            <div>571-317-5986</div>
            <div>Info@armilengineering.com</div>
            <div>Virginia • Maryland • Washington, DC</div>
          </div>
        </div>

        <div>
          <div className="footer-heading">Capabilities</div>
          <div className="footer-text">
            <div>Steel Detailing</div>
            <div>Tekla Structures</div>
            <div>Engineering Coordination</div>
            <div>Project Support</div>
          </div>
          <nav className="footer-links" aria-label="Service pages">
            {services.map(({ slug, title }) => <NavLink key={slug} to={servicePath(slug)}>{title}</NavLink>)}
          </nav>
        </div>
      </div>
    </footer>
  );
}
