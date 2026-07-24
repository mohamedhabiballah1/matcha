import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Hero } from './Hero';
import { About } from './About';
import { Features } from './Features';
import { TechStack } from './TechStack';
import { DemoAccounts } from './DemoAccounts';
import './Landing.css';

export default function Landing() {
  const location = useLocation();

  // The demo banner's "Get a test account" link points at "/#demo-accounts"
  // from any page; react-router doesn't scroll to hash targets on its own.
  useEffect(() => {
    if (location.hash !== '#demo-accounts') return;
    const target = document.getElementById('demo-accounts');
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [location.hash]);

  return (
    <div className="matcha-landing">
      <Hero />
      <About />
      <Features />
      <TechStack />
      <DemoAccounts />
    </div>
  );
}
