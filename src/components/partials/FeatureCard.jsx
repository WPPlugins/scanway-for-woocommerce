import { Link } from 'react-router-dom';
import {
  Button,
  Card,
  CardBody,
  Flex,
  FlexBlock,
  FlexItem,
} from '@wordpress/components';

const FeatureCard = ( {
  title,
  description,
  buttonText,
  buttonIcon,
  linkUrl,
  image,
  stripeBackground,
  beta,
  badge,
  disabled,
} ) => {
  const badgeLabel = badge || ( beta && 'Beta' );
  const unavailable = disabled || ! linkUrl;

  const card = (
    <Card
      className={ `scanway-feature-card${
        disabled ? ' scanway-feature-card--disabled' : ''
      }` }
    >
      <CardBody>
        <Flex align="flex-start">
          <FlexBlock
            style={ {
              borderBottom: `2px solid ${ stripeBackground }`,
              paddingBottom: '20px',
            } }
          >
            <h2 className="scanway-feature-card-title">
              { title }{ ' ' }
              { badgeLabel && (
                <span className="scanway-badge">{ badgeLabel }</span>
              ) }
            </h2>
            <p>{ description }</p>
            <Button
              variant="primary"
              icon={ buttonIcon }
              disabled={ unavailable }
            >
              { buttonText }
            </Button>
          </FlexBlock>
          <FlexItem>
            <div className="scanway-feature-card-image">{ image }</div>
          </FlexItem>
        </Flex>
      </CardBody>
    </Card>
  );

  if ( linkUrl && ! disabled ) {
    return (
      <Link to={ linkUrl } className="scanway-feature-card-link">
        { card }
      </Link>
    );
  }

  return card;
};

export default FeatureCard;
