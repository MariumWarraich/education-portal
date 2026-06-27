import { useEffect, useState } from 'react';
import api from '../api/axios';

const emptyResource = { title: '', description: '', subject: '', level: 'beginner', type: 'article', content: '', url: '' };

const Admin = () => {
  const [resources, setResources] = useState([]);
  const [form, setForm] = useState(emptyResource);
  const [message, setMessage] = useState('');

  const loadResources = () => api.get('/resources').then((res) => setResources(res.data));

  useEffect(() => {
    loadResources();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      await api.post('/resources', form);
      setForm(emptyResource);
      setMessage('Resource created.');
      loadResources();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to create resource.');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this resource?')) return;
    await api.delete(`/resources/${id}`);
    loadResources();
  };

  return (
    <div className="page">
      <div className="page__header">
        <h1>Admin: manage resources</h1>
        <p>Add new learning resources. (Quiz creation is available via the API — see README.)</p>
      </div>

      {message && <div className="alert">{message}</div>}

      <form className="admin-form" onSubmit={handleSubmit}>
        <label>Title<input name="title" value={form.title} onChange={handleChange} required /></label>
        <label>Subject<input name="subject" value={form.subject} onChange={handleChange} required /></label>
        <label>Description
          <textarea name="description" value={form.description} onChange={handleChange} required />
        </label>
        <label>Content<textarea name="content" value={form.content} onChange={handleChange} /></label>
        <label>External URL (optional)<input name="url" value={form.url} onChange={handleChange} /></label>
        <label>Level
          <select name="level" value={form.level} onChange={handleChange}>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </label>
        <label>Type
          <select name="type" value={form.type} onChange={handleChange}>
            <option value="article">Article</option>
            <option value="video">Video</option>
            <option value="pdf">PDF</option>
            <option value="link">Link</option>
          </select>
        </label>
        <button type="submit" className="btn btn--primary">Create resource</button>
      </form>

      <h2 className="admin-list-title">Existing resources</h2>
      <ul className="admin-list">
        {resources.map((r) => (
          <li key={r._id}>
            <span>{r.title} <em>({r.subject})</em></span>
            <button className="btn btn--ghost btn--sm" onClick={() => handleDelete(r._id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Admin;
