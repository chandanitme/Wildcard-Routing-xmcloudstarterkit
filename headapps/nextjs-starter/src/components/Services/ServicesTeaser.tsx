import { JSX } from 'react';
import { useEffect } from 'react';
import { ComponentParams, ComponentRendering } from '@sitecore-jss/sitecore-jss-nextjs';
import { ServiceFields, Default as Service } from 'src/atoms/Services/Service';
import { pageView } from '@sitecore-cloudsdk/events/browser';

interface ServiceTeaserFields {
  Services: Array<Services>;
}

interface Services {
  fields: ServiceFields;
}

type ServicesTeaserProps = {
  rendering: ComponentRendering & { params: ComponentParams };
  params: ComponentParams;
  fields: ServiceTeaserFields;
};

export const Default = (props: ServicesTeaserProps): JSX.Element => {
  //const id = props.params.RenderingIdentifier;

  // Send VIEW event to Sitecore CDP
  useEffect(() => {
    const eventData = {
      channel: 'WEB',
      currency: 'EUR',
      language: 'EN',
      page: 'home',
      pageVariantId: 'page_variant_3',
    };
    pageView(eventData);
  }, []);

  return (
    <div className="container my-5">
      <div className="row g-4">
        {props.fields.Services.map((service, index) => {
          const ServiceProps = {
            params: props.params,
            fields: service.fields,
          };
          return <Service key={index} {...ServiceProps} />;
        })}
      </div>
    </div>
  );
};
