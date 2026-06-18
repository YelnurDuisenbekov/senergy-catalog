import AnimatedSection from '../../components/AnimatedSection/AnimatedSection';
import './Contacts.css';

function Contacts() {
  return (
    <section className="page contacts">
      <AnimatedSection as="div">
        <h1 className="page__title">Контакты</h1>
        <p className="page__description">
          Свяжитесь с нами для консультации, подбора оборудования
          или коммерческого предложения.
        </p>
        <div className="page__placeholder">
          Раздел в разработке
        </div>
      </AnimatedSection>
    </section>
  );
}

export default Contacts;
