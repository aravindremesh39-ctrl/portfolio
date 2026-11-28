import React from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import About from '../components/About';
import Skills from '../components/Skills';
import Experience from '../components/Experience';
import Services from '../components/Services';
import Projects from '../components/Projects';
import Testimonials from '../components/Testimonials';
import Contact from '../components/Contact';
import Footer from '../components/Footer';
import { usePortfolio } from '../context/PortfolioContext';

const Home = () => {
  const { data } = usePortfolio();
  const sections = data?.sections || {};

  return (
    <>
      <Navbar />
      <main className="relative z-10">
        {sections.hero?.visible !== false && <Hero />}
        {sections.about?.visible !== false && <About />}
        {sections.skills?.visible !== false && <Skills />}
        {sections.experience?.visible !== false && <Experience />}
        {sections.services?.visible && <Services />}
        {sections.projects?.visible !== false && <Projects />}
        {sections.testimonials?.visible && <Testimonials />}
        {sections.contact?.visible !== false && <Contact />}
      </main>
      <Footer />
    </>
  );
};

export default Home;
