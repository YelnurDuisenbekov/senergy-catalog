import AnimatedSection from '../../components/AnimatedSection/AnimatedSection';
import './About.css';

function About() {
  return (
    <section className="page about">
      <AnimatedSection as="div">
        <h1 className="page__title">О нас</h1>
        <p className="page__description">
          Senergy — поставщик энергетических решений с многолетним опытом
          в проектировании и обслуживании промышленных систем.
        </p>
        <div className="page__placeholder">
          Раздел в разработке
        </div>
      </AnimatedSection>
    </section>
  );
}

export default About;
