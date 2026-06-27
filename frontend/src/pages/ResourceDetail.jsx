import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const ResourceDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [resource, setResource] = useState(null);
  const [loading, setLoading] = useState(true);
  const [marked, setMarked] = useState(false);

  useEffect(() => {
    api.get(`/resources/${id}`).then((res) => setResource(res.data)).finally(() => setLoading(false));
  }, [id]);

  const markViewed = async () => {
    if (!user) return;
    try {
      await api.post(`/resources/${id}/view`);
      setMarked(true);
    } catch {
      // ignore - non-critical
    }
  };

  if (loading) return <p className="empty-state">Loading...</p>;
  if (!resource) return <p className="empty-state">Resource not found.</p>;

  return (
    <div className="page page--narrow">
      <Link to="/resources" className="back-link">&larr; All resources</Link>
      <div className="page__header">
        <span className="tag">{resource.subject}</span>
        <h1>{resource.title}</h1>
        <p>{resource.description}</p>
      </div>

      <article className="resource-content">
        {resource.content ? <p>{resource.content}</p> : <p>No detailed content provided for this resource yet.</p>}
        {resource.url && (
          <p>
            <a href={resource.url} target="_blank" rel="noreferrer">Open external resource &rarr;</a>
          </p>
        )}
      </article>

      {user ? (
        <button className="btn btn--primary" onClick={markViewed} disabled={marked}>
          {marked ? 'Marked as completed' : 'Mark as completed'}
        </button>
      ) : (
        <p className="empty-state"><Link to="/login">Log in</Link> to track this in your progress.</p>
      )}
    </div>
  );
};

export default ResourceDetail;
