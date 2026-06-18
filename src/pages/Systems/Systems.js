import AnimatedSection from '../../components/AnimatedSection/AnimatedSection';
import SystemBlock from '../../components/SystemBlock/SystemBlock';
import { systemsData } from '../../data/systemsData';
import './Systems.css';

function Systems() {
  return (
    <section className="page systems">
      <AnimatedSection as="div" className="systems__intro">
        <h1 className="page__title">Каталог систем</h1>
        <p className="page__description">
          Три типа солнечных электростанций под ваши задачи — от экономичной
          сетевой до полностью автономной и гибридной с резервом.
        </p>
      </AnimatedSection>

      <div className="systems__list">
        {systemsData.map((system, index) => (
          <AnimatedSection key={system.id} delay={index * 0.08}>
            <SystemBlock system={system} />
          </AnimatedSection>
        ))}
      </div>
    </section>
  );
}

export default Systems;
