import { JSX } from 'react';
import { useEffect, useState } from 'react';
import {
  ComponentParams,
  ComponentRendering,
  Field,
  Text as JSSText,
} from '@sitecore-jss/sitecore-jss-nextjs';
import { pageView } from '@sitecore-cloudsdk/events/browser';

interface LoanApplicationFormFields {
  Header: Field<string>;
  Description: Field<string>;
}

type LoanApplicationFormProps = {
  rendering: ComponentRendering & { params: ComponentParams };
  params: ComponentParams;
  fields: LoanApplicationFormFields;
};

export const Default = (props: LoanApplicationFormProps): JSX.Element => {
  //const id = props.params.RenderingIdentifier;

  const [formData, setFormData] = useState({
    loanAmount: '',
    loanPeriod: '',
    loanType: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const res = await fetch('/api/forms/loan-application', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });

    const data = await res.json();

    if (data.nextPage) {
      window.location.href = data.nextPage;
    }
  };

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
        <h2 className="heading">
          <JSSText field={props.fields.Header} />
        </h2>
        <p className="description">
          <JSSText field={props.fields.Description} />
        </p>
        <form onSubmit={handleSubmit} className="space-y-4 p-4 border rounded-lg">
          <input name="loanAmount" placeholder="Loan Amount" onChange={handleChange} />
          <input name="loanPeriod" placeholder="Loan Period" onChange={handleChange} />
          <input name="loanType" placeholder="Loan Type" onChange={handleChange} />
          <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded">
            Submit
          </button>
        </form>
      </div>
    </div>
  );
};
