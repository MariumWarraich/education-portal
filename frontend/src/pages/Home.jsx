import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="home">
      <section className="hero">
        <p className="eyebrow">Free &amp; self-paced</p>
        <h1>Learn at your own pace.<br />Prove it as you go.</h1>
        <p className="hero__sub">
          Pathway gives you free learning resources, short quizzes to check what stuck,
          and a clear picture of how far you've come.
        </p>
        <div className="hero__cta">
          <Link to="/resources" className="btn btn--primary btn--lg">Browse resources</Link>
          {!user && <Link to="/register" className="btn btn--ghost btn--lg">Create a free account</Link>}
        </div>
      </section>

      <section className="features">
        <div className="feature">
          <span className="feature__num">01</span>
          <h3>Read or watch</h3>
          <p>Work through short, focused resources organized by subject and level.</p>
        </div>
        <div className="feature">
          <span className="feature__num">02</span>
          <h3>Test yourself</h3>
          <p>Take a quiz tied to what you just learned, and see exactly what you missed.</p>
        </div>
        <div className="feature">
          <span className="feature__num">03</span>
          <h3>Track growth</h3>
          <p>Your dashboard fills in as you go &mdash; points, scores, and what you've covered.</p>
        </div>
      </section>
    </div>
  );
};

export default Home;
