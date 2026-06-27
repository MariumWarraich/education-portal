import { Link } from 'react-router-dom';

const typeLabel = {
  article: 'Article',
  video: 'Video',
  pdf: 'PDF',
  link: 'Link',
};

const ResourceCard = ({ resource }) => (
  <Link to={`/resources/${resource._id}`} className="resource-card">
    <div className="resource-card__top">
      <span className="tag">{resource.subject}</span>
      <span className="tag tag--muted">{typeLabel[resource.type] || resource.type}</span>
    </div>
    <h3>{resource.title}</h3>
    <p>{resource.description}</p>
    <span className="resource-card__level">{resource.level}</span>
  </Link>
);

export default ResourceCard;
