import { useParams } from 'react-router-dom';

import TemplateForm from './TemplateForm';

const EditTemplatePage = () => {
  const { uuid } = useParams();

  return <TemplateForm mode="edit" uuid={ uuid } />;
};

export default EditTemplatePage;
