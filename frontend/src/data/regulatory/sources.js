export const verificationDate = '8 December 2026';

export const source = (label, url, effective = null, status = 'Verified') => ({
  label, url, effective, verifiedOn: verificationDate, status,
});

export const socialSecurityCode = source(
  'Code on Social Security, 2020 · Chapters III and IV and First Schedule',
  'https://www.indiacode.nic.in/bitstream/123456789/16823/1/a2020-36.pdf',
  '21 November 2025 for the general commencement',
);

export const socialSecurityRules = source(
  'Social Security (Central) Rules, 2026 · G.S.R. 344(E)',
  'https://egazette.gov.in/WriteReadData/2026/272366.pdf',
  '8 May 2026',
);

export const oshCode = source(
  'Occupational Safety, Health and Working Conditions Code, 2020',
  'https://www.indiacode.nic.in/bitstream/123456789/22041/1/2020-37.pdf',
  '21 November 2025',
);

export const oshCentralRules = source(
  'Occupational Safety, Health and Working Conditions (Central) Rules, 2026 · G.S.R. 345(E)',
  'https://www.labour.gov.in/static/uploads/2026/05/ee246f790cad0b8e99c3828f34fa09a6.pdf',
  '8 May 2026',
);

export const stateTransition = source(
  'Ministry of Labour and Employment · Parliamentary answer on state rules and transition',
  'https://sansad.in/getFile/annex/271/AU2186_MwNy0j.pdf?source=pqars',
);

export const shramSuvidha = source('Shram Suvidha · Ministry of Labour and Employment', 'https://shramsuvidha.gov.in/');
