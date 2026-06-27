import { useEffect, useState } from 'react';
import api from '../api/axios';
import ResourceCard from '../components/ResourceCard';

const Resources = () => {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ subject: '', level: '', search: '' });

  const fetchResources = async (activeFilters) => {
    setLoading(true);
    try {
      const params = {};
      if (activeFilters.subject) params.subject = activeFilters.subject;
      if (activeFilters.level) params.level = activeFilters.level;
      if (activeFilters.search) params.search = activeFilters.search;
      const res = await api.get('/resources', { params });
      setResources(res.data);
    } catch {
      setResources([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilterChange = (e) => {
    const next = { ...filters, [e.target.name]: e.target.value };
    setFilters(next);
    fetchResources(next);
  };

  const subjects = [...new Set(resources.map((r) => r.subject))];

  return (
    <div className="page">
      <div className="page__header">
        <h1>Learning resources</h1>
        <p>Free articles and guides, organized by subject and level.</p>
      </div>

      <div className="filters">
        <input
          type="text"
          name="search"
          placeholder="Search resources..."
          value={filters.search}
          onChange={handleFilterChange}
        />
        <select name="level" value={filters.level} onChange={handleFilterChange}>
          <option value="">All levels</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
        <select name="subject" value={filters.subject} onChange={handleFilterChange}>
          <option value="">All subjects</option>
          {subjects.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="empty-state">Loading resources...</p>
      ) : resources.length === 0 ? (
        <p className="empty-state">No resources match those filters yet.</p>
      ) : (
        <div className="resource-grid">
          {resources.map((r) => (
            <ResourceCard key={r._id} resource={r} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Resources;
