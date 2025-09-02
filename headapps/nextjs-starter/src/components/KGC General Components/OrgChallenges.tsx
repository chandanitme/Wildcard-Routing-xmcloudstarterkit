import { JSX } from 'react';
import {
  ComponentParams,
  ComponentRendering,
  Field,
  ImageField,
  Text as JSSText,
  Image as JSSImage,
} from '@sitecore-jss/sitecore-jss-nextjs';

interface OrgChallengesFields {
  Title: Field<string>;
  Header1: Field<string>;
  Header2: Field<string>;
  Challenges: Array<Challenges>;
}

interface Challenges {
  Title: Field<string>;
  Description: Field<string>;
  Image: ImageField;
}

type OrgChallengesProps = {
  rendering: ComponentRendering & { params: ComponentParams };
  params: ComponentParams;
  fields: OrgChallengesFields;
};

export const Default = (props: OrgChallengesProps): JSX.Element => {
  //const id = props.params.RenderingIdentifier;

  return (
    <div className="org-challenges org-challenges-dark org-challenges-arrow container">
      <div className="row g-4">
        <header className="header ">
          <h2 className="heading">
            <JSSText field={props.fields.Title} />
          </h2>

          {props.fields.Header1 && (
            <p className="subheading">
              <JSSText field={props.fields.Header1} />
            </p>
          )}

          {props.fields.Header2 && (
            <p className="subheading">
              <JSSText field={props.fields.Header2} />
            </p>
          )}
        </header>

        <div className="challengesList row g-4">
          {props.fields.Challenges.map((item, idx) => (
            <div key={idx} className="challengeItem">
              {item.Image && (
                <div className="">
                  <JSSImage field={item.Image} />
                </div>
              )}
              <h3 className="challengeTitle">
                <JSSText field={item.Title} />
              </h3>
              {item.Description?.value && <JSSText field={item.Description} />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
