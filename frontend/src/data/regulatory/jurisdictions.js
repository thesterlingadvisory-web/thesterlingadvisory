import { source, verificationDate } from './sources.js';

export const indiaJurisdictions = {
  AP: 'Andhra Pradesh', AR: 'Arunachal Pradesh', AS: 'Assam', BR: 'Bihar',
  CG: 'Chhattisgarh', GA: 'Goa', GJ: 'Gujarat', HR: 'Haryana',
  HP: 'Himachal Pradesh', JH: 'Jharkhand', KA: 'Karnataka', KL: 'Kerala',
  MP: 'Madhya Pradesh', MH: 'Maharashtra', MN: 'Manipur', ML: 'Meghalaya',
  MZ: 'Mizoram', NL: 'Nagaland', OD: 'Odisha', PB: 'Punjab',
  RJ: 'Rajasthan', SK: 'Sikkim', TN: 'Tamil Nadu', TS: 'Telangana',
  TR: 'Tripura', UP: 'Uttar Pradesh', UK: 'Uttarakhand', WB: 'West Bengal',
  AN: 'Andaman and Nicobar Islands', CH: 'Chandigarh',
  DH: 'Dadra and Nagar Haveli and Daman and Diu', DL: 'Delhi',
  JK: 'Jammu and Kashmir', LA: 'Ladakh', LD: 'Lakshadweep', PY: 'Puducherry',
};

export const lakshadweepOsh = source(
  'Lakshadweep Gazette · final publication of UT OSH rules',
  'https://lakshadweep.gov.in/document/notification-regarding-final-publication-of-the-occupational-safety-health-and-working-conditions-lakshadweep-rules-2025-gazette-vol-lxii-no-7/',
  '27 April 2026',
  'Final publication verified · confirm the live service portal',
);

export const maharashtraServicesOrder = source(
  'Maharashtra government order listing OSH Code services',
  'https://labour.maharashtra.gov.in/sites/default/files/2026-11/202611171306402554.pdf#page=6',
  null,
  'Service listing verified · implementation details require confirmation',
);

export function jurisdictionRecord(authorityLabel, url, { fields = [], references = [] } = {}) {
  return {
    status: 'Jurisdiction-specific requirements need confirmation',
    effective: null,
    verifiedOn: verificationDate,
    fields,
    sources: [source(authorityLabel, url, null, 'Official starting point'), ...references],
  };
}
