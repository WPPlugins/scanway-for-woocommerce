import { Card, CardBody } from '@wordpress/components';

const LoadingPlaceholder = () => {
  return (
    <Card className="scanway-settings-card">
      <CardBody>
        <div className="scanway-skeleton-paragraphs">
          <div className="scanway-skeleton" />
          <div className="scanway-skeleton" />
          <div className="scanway-skeleton" />
          <div className="scanway-skeleton" />
          <div className="scanway-skeleton" />
        </div>
      </CardBody>
    </Card>
  );
};

export default LoadingPlaceholder;
