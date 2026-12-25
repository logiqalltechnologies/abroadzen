interface JobSchemaProps {
  title: string;
  description: string;
  datePosted: string;
  validThrough: string;
  hiringOrganization: string;
  country: string;
  streetAddress?: string;
  addressLocality?: string;
  addressRegion?: string;
  postalCode?: string;
  currency: string;
  minSalary: number;
  maxSalary: number;
}

const COUNTRY_ADDRESS_DEFAULTS: Record<string, { streetAddress: string; addressLocality: string; addressRegion: string; postalCode: string }> = {
  canada: { streetAddress: '100 King Street West', addressLocality: 'Toronto', addressRegion: 'ON', postalCode: 'M5X 1A9' },
  germany: { streetAddress: 'Friedrichstrasse 114A', addressLocality: 'Berlin', addressRegion: 'BE', postalCode: '10117' },
  uk: { streetAddress: '22 Bishopsgate', addressLocality: 'London', addressRegion: 'Greater London', postalCode: 'EC2N 4BQ' },
  'united kingdom': { streetAddress: '22 Bishopsgate', addressLocality: 'London', addressRegion: 'Greater London', postalCode: 'EC2N 4BQ' },
  uae: { streetAddress: 'Sheikh Zayed Road', addressLocality: 'Dubai', addressRegion: 'Dubai', postalCode: '00000' },
  australia: { streetAddress: '1 Martin Place', addressLocality: 'Sydney', addressRegion: 'NSW', postalCode: '2000' },
  greece: { streetAddress: 'Syntagma Square 10', addressLocality: 'Athens', addressRegion: 'Attica', postalCode: '10557' },
  usa: { streetAddress: '350 Fifth Avenue', addressLocality: 'New York', addressRegion: 'NY', postalCode: '10118' },
  'united states': { streetAddress: '350 Fifth Avenue', addressLocality: 'New York', addressRegion: 'NY', postalCode: '10118' },
  singapore: { streetAddress: '10 Marina Boulevard', addressLocality: 'Singapore', addressRegion: 'Central Singapore', postalCode: '018983' },
};

export function JobSchema({
  title,
  description,
  datePosted,
  validThrough,
  hiringOrganization,
  country,
  streetAddress,
  addressLocality,
  addressRegion,
  postalCode,
  currency,
  minSalary,
  maxSalary,
}: JobSchemaProps) {
  const defaults = COUNTRY_ADDRESS_DEFAULTS[String(country || '').toLowerCase().trim()] || {
    streetAddress: 'International Employer Network',
    addressLocality: country || 'Global',
    addressRegion: country || 'Global',
    postalCode: '00000',
  };

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title,
    description,
    datePosted,
    validThrough,
    employmentType: 'FULL_TIME',
    hiringOrganization: {
      '@type': 'Organization',
      name: hiringOrganization,
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        streetAddress: streetAddress || defaults.streetAddress,
        addressLocality: addressLocality || defaults.addressLocality,
        addressRegion: addressRegion || defaults.addressRegion,
        postalCode: postalCode || defaults.postalCode,
        addressCountry: country,
      },
    },
    baseSalary: {
      '@type': 'MonetaryAmount',
      currency,
      value: {
        '@type': 'QuantitativeValue',
        minValue: minSalary,
        maxValue: maxSalary,
        unitText: 'YEAR',
      },
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
