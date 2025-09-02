import { JSX } from 'react';
import {
  ComponentParams,
  Field,
  ImageField,
  Text as JSSText,
  Image as JSSImage,
} from '@sitecore-jss/sitecore-jss-nextjs';

export interface ServiceFields {
  Heading: Field<string>;
  Description: Field<string>;
  Image: ImageField;
}

export type ServiceProps = {
  params: ComponentParams;
  fields: ServiceFields;
};

export const Default = (props: ServiceProps): JSX.Element => {
  //const id = props.params.RenderingIdentifier;

  return (
    <div className="col-12 col-md-4">
      <div className="service-teaser">
        <JSSImage className="teaser-image" field={props.fields.Image} />
        <div className="teaser-title">
          <JSSText field={props.fields.Heading} />
        </div>
        <div className="teaser-description">
          <JSSText field={props.fields.Description} />
        </div>
      </div>
    </div>
  );
};
