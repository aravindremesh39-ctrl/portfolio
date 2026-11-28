import React from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import About from '../components/About';
import Skills from '../components/Skills';
import Experience from '../components/Experience';
import Services from '../components/Services';
import Process from '../components/Process';
import Projects from '../components/Projects';
import Testimonials from '../components/Testimonials';
import Contact from '../components/Contact';
import Footer from '../components/Footer';
import { usePortfolio } from '../context/PortfolioContext';

const SECTION_COMPONENTS = {
  hero: { Component: Hero, defaultVisible: true, defaultOrder: 1 },
  about: { Component: About, defaultVisible: true, defaultOrder: 2 },
  skills: { Component: Skills, defaultVisible: true, defaultOrder: 3 },
  experience: { Component: Experience, defaultVisible: true, defaultOrder: 4 },
  services: { Component: Services, defaultVisible: false, defaultOrder: 5 },
  process: { Component: Process, defaultVisible: false, defaultOrder: 6 },
  projects: { Component: Projects, defaultVisible: true, defaultOrder: 7 },
  testimonials: { Component: Testimonials, defaultVisible: false, defaultOrder: 8 },
  contact: { Component: Contact, defaultVisible: true, defaultOrder: 9 }
};

const Home = () => {
  const { data } = usePortfolio();
  const sections = data?.sections || {};

  const orderedSections = Object.entries(SECTION_COMPONENTS)
    .map(([key, config]) => {
      const saved = sections[key] || {};
      const visible = saved.visible !== undefined ? saved.visible : config.defaultVisible;
      const order = saved.order !== undefined ? saved.order : config.defaultOrder;
      return { key, Component: config.Component, visible, order };
    })
    .filter((item) => Boolean(item.visible))
    .sort((a, b) => a.order - b.order);

  return (
    <>
      <Navbar />
      <main className="relative z-10">
        {orderedSections.map(({ key, Component }) => (
          <Component key={key} />
        ))}
      </main>
      <Footer />
    </>
  );
};

export default Home;
