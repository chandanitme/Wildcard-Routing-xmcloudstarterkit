import { JSX } from 'react';
import { useState } from 'react';
import {
  ComponentParams,
  ComponentRendering,
  Field,
  Text as JSSText,
} from '@sitecore-jss/sitecore-jss-nextjs';

interface PersonalInfoFields {
  Header: Field<string>;
  Description: Field<string>;
}

type PersonalInfoProps = {
  rendering: ComponentRendering & { params: ComponentParams };
  params: ComponentParams;
  fields: PersonalInfoFields;
};

export const Default = (props: PersonalInfoProps): JSX.Element => {
  //const id = props.params.RenderingIdentifier;

  const [formData, setFormData] = useState({
    firstName: '',
    surname: '',
    IDNumber: '',
    cellPhone: '',
    email: '',
    income: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Call third Party API to save form data
    // TO DO
    const apiResponse = '200';

    // Information we have added from CDP for Authentication
    const username = '1e95ee42b8398e1a3a5b8fe3e7bbcbfc';
    const password = '5rnht6jfbjuepeanfc3xkizjat4mktqj';

    // This will be added in the Authorization Header
    const credentials = btoa(`${username}:${password}`);

    let firstResponseData: CDPResponse | null = null;
    let guestRef: string | undefined;

    const existingGuest = await checkGuestExists(credentials, formData.IDNumber);
    console.log('Existing Guest:', existingGuest);

    if (existingGuest.items.length === 0) {
      try {
        // Create Guest if they don't exist
        firstResponseData = await createGuest(
          credentials,
          formData.firstName,
          formData.surname,
          formData.IDNumber,
          formData.cellPhone,
          formData.email,
          formData.income
        );
        guestRef = firstResponseData?.ref;
        console.log('Created Guest Test:', firstResponseData);
        console.log('Created Guest Reference:', firstResponseData.ref);

        // Update Guest with Additional Information
        console.log('About to call addGuestExtensions', guestRef);
        const addGuestExtension = await addGuestExtensions(
          credentials,
          guestRef,
          apiResponse,
          'PersonalInfo'
        );
        console.log('Added Guest Extension:', addGuestExtension);
      } catch (err) {
        console.error('Error after guest creation:', err);
      }
    } else {
      // If Guest exists, update extension data
      guestRef = existingGuest.items[0].ref;
      console.log('Updated Guest:', guestRef);
      await updateGuestExtensions(credentials, guestRef, apiResponse);
    }
  };

  return (
    <div className="container my-5">
      <div className="row justify-content-center">
        <div className="col-lg-8 col-md-10">
          <div className="card shadow-sm rounded-3 border-0">
            <div className="card-body p-4 p-md-5">
              <h2 className="mb-3 text-center fw-bold">
                <JSSText field={props.fields.Header} />
              </h2>
              <p className="text-muted text-center mb-4">
                <JSSText field={props.fields.Description} />
              </p>

              <form onSubmit={handleSubmit}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label htmlFor="firstName" className="form-label">
                      First Name
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      id="firstName"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      placeholder="Enter your first name"
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="surname" className="form-label">
                      Surname
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      id="surname"
                      name="surname"
                      value={formData.surname}
                      onChange={handleChange}
                      placeholder="Enter your surname"
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="IDNumber" className="form-label">
                      ID Number
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      id="IDNumber"
                      name="IDNumber"
                      value={formData.IDNumber}
                      onChange={handleChange}
                      placeholder="e.g. 123456789"
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="cellPhone" className="form-label">
                      Cell Phone
                    </label>
                    <input
                      type="tel"
                      className="form-control"
                      id="cellPhone"
                      name="cellPhone"
                      value={formData.cellPhone}
                      onChange={handleChange}
                      placeholder="e.g. +91 98765 43210"
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="email" className="form-label">
                      Email
                    </label>
                    <input
                      type="email"
                      className="form-control"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="income" className="form-label">
                      Income
                    </label>
                    <input
                      type="number"
                      className="form-control"
                      id="income"
                      name="income"
                      value={formData.income}
                      onChange={handleChange}
                      placeholder="e.g. 50000"
                      required
                    />
                  </div>
                </div>
                <div className="d-grid mt-4">
                  <button type="submit" className="btn btn-primary btn-lg">
                    Submit
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

type CDPGuestResponse = {
  items: {
    ref: string;
  }[];
};

const checkGuestExists = async (credentials: string, said: string): Promise<CDPGuestResponse> => {
  const query = new URLSearchParams({
    'identifiers.provider': 'IDNumber',
    'identifiers.id': said,
    expand: 'true',
  }).toString();

  const formattedGuestAPIUrl = `https://api-engage-ap.sitecorecloud.io/v2.1/guests?${query}`;
  const response = await fetch(formattedGuestAPIUrl, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Basic ${credentials}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Error creating guest');
  }

  return response.json();
};

export type CDPResponse = {
  email: string;
  emails: string[];
  href: string;
  ref: string;
  createdAt: string;
  modifiedAt: string;
  firstSeen: string;
  lastSeen: string;
  guestType: string;
  firstName: string;
  lastName: string;
  gender: string;
  phoneNumbers: string[];
  identifiers: {
    provider: string;
    id: string;
  }[];
  identityStatus: string;
};

const createGuest = async (
  credentials: string,
  firstName: string,
  lastName: string,
  IDNumber: string,
  cellPhone: string,
  email: string,
  income: string
): Promise<CDPResponse> => {
  const response = await fetch('https://api-engage-ap.sitecorecloud.io/v2.1/guests', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Basic ${credentials}`,
    },
    body: JSON.stringify({
      guestType: 'customer',
      channel: 'WEB',
      type: 'IDENTITY',
      firstName: firstName,
      lastName: lastName,
      phoneNumbers: [cellPhone],
      identifiers: [
        {
          provider: 'IDNumber',
          id: IDNumber,
        },
      ],
      email: email,
      postCode: income,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Error creating guest');
  }

  return response.json();
};

type CDPGuestExtensionResponse = {
  ref: string;
};

const addGuestExtensions = async (
  credentials: string,
  guestRef: string,
  apiResponse: string,
  formName: string
): Promise<CDPGuestExtensionResponse> => {
  let formattedGuestRef = `https://api-engage-ap.sitecorecloud.io/v2.1/guests/${guestRef}/extensions`;
  formattedGuestRef = formattedGuestRef.replace('{guestRef}', guestRef);

  console.log('Formatted Guest Ref:', formattedGuestRef);
  console.log(
    'API Body:',
    JSON.stringify({
      name: 'ext',
      apiResponse,
      formName,
    })
  );

  const response = await fetch(formattedGuestRef, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Basic ${credentials}`,
    },
    body: JSON.stringify({
      name: 'ext',
      apiResponse,
      formName,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(`Error updating guest interests: ${JSON.stringify(errorData)}`);
  }

  return response.json();
};

const updateGuestExtensions = async (
  credentials: string,
  guestRef: string,
  apiResponse: string
) => {
  let formattedGuestRef = `https://api-engage-ap.sitecorecloud.io/v2.1/guests/${guestRef}/extensions/ext`;
  formattedGuestRef = formattedGuestRef.replace('{guestRef}', guestRef) + '/ext';
  const response = await fetch(formattedGuestRef, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Basic ${credentials}`,
    },
    body: JSON.stringify({
      apiResponse: apiResponse,
      formSubmitted: 'PersonalInfo',
    }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(`Error updating guest interests: ${JSON.stringify(errorData)}`);
  }
};
