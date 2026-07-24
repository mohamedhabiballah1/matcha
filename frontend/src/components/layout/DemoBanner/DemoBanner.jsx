import { Link } from 'react-router-dom';
import './DemoBanner.css';

/**
 * Sits above the header on every page. This is a 42/1337 school project,
 * not a real dating service - visitors (evaluators, recruiters, curious
 * strangers) need that context before they do anything else, and a way
 * to actually log in and try it without registering.
 */
export function DemoBanner() {
  return (
    <div className="matcha-demo-banner">
      <p className="matcha-demo-banner__text">
        School project demo, not a real dating service.
        <Link to="/#demo-accounts" className="matcha-demo-banner__link">
          Get a test account
        </Link>
      </p>
    </div>
  );
}
