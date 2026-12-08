import { indiaJurisdictions } from './jurisdictions.js';
import { centralContractLabour, contractLabourRegions } from './contractLabour.js';
import { centralFactoryLicence, factoryLicenceRegions } from './factoryLicence.js';

export function resolveJurisdictionDetails(serviceType, sphere, regionCode) {
  const isClra = serviceType === 'clra-registration';
  const regions = isClra ? contractLabourRegions : factoryLicenceRegions;
  const central = isClra ? centralContractLabour : centralFactoryLicence;
  const regionName = indiaJurisdictions[regionCode] || 'Selected State / UT';

  if (sphere === 'central') {
    if (isClra) {
      return {
        authorityLabel: 'Central Registering / Licensing Officer (Shram Suvidha)',
        authorityUrl: central.sources?.[2]?.url || 'https://shramsuvidha.gov.in',
        feeNote: '₹1,000 grant fee for 50–100 contract workers + ₹1,000/worker bank guarantee (Central Rule 90)',
        needsConfirmation: false,
        eligibility: [
          'Central-sphere establishments (railways, mines, major ports, central PSUs under Sec 2(1)(d))',
          '50 or more contract workers on any day in the preceding 12 months (subject to Sec 45 exclusions)',
          'Principal employer establishment registration & separate contractor licence',
          'Multi-state / all-India single licence available under Central Rule 88 (5-year validity)'
        ],
        documents: [
          'Form II (Principal Employer) / Form XXI (Contractor Licence)',
          'Establishment Registration Evidence & Work Order Details',
          'Identity, Address Proof & Authorised Signatory Particulars',
          'Security / Bank Guarantee & Workforce Records (as applicable)'
        ]
      };
    }

    return {
      authorityLabel: 'Central Sphere / Shram Suvidha Establishment Registration',
      authorityUrl: central.sources?.[2]?.url || 'https://shramsuvidha.gov.in',
      feeNote: 'Confirm competent factory licensing authority and fee schedule before filing',
      needsConfirmation: true,
      eligibility: [
        'Central-sphere establishments under OSH Code Sections 2, 3, and 79–85',
        '20+ workers with power or 40+ workers without power (national factory threshold)',
        'Chapter II establishment registration may apply at 10+ workers',
        'Factory operations require separate plan approval and licensing beyond registration'
      ],
      documents: [
        'Entity & Occupier / Manager Identity and Authorisation',
        'Factory Premises Ownership / Lease & Address Proof',
        'Site & Building Layout Plans (Machinery, Ventilation, Exits)',
        'Manufacturing Process Flow, Installed Power & Worker Strength'
      ]
    };
  }

  const record = regions[regionCode] || regions.DL;
  const primarySource = record.sources?.[0];
  const hasSpecificFields = Array.isArray(record.fields) && record.fields.length > 0;

  if (isClra) {
    const specificFee = record.fields?.find(([k]) => /fee/i.test(k))?.[1];
    return {
      authorityLabel: primarySource?.label || `${regionName} Labour Department`,
      authorityUrl: primarySource?.url,
      feeNote: specificFee || 'State-specific thresholds, forms & fee schedules are confirmed during consultation before filing.',
      needsConfirmation: !hasSpecificFields,
      eligibility: [
        `State-sphere establishments & contractors operating in ${regionName}`,
        '50+ contract workers under OSH Code (or applicable pre-commencement state threshold until amended)',
        'Principal employer registration and contractor licence assessed separately',
        'Excludes intermittent/casual work meeting statutory duration tests (Sec 45)'
      ],
      documents: [
        'Entity PAN, Registration Certificate & Premises Address Proof',
        'Principal Employer & Contractor Particulars + Work Order',
        'Maximum Contract Worker Count & Workforce Records',
        `Applicable ${regionName} Labour Portal Forms & Declarations`
      ]
    };
  }

  const specificAuthority = record.fields?.find(([k]) => /authority/i.test(k))?.[1];
  const specificFee = record.fields?.find(([k]) => /fee/i.test(k))?.[1];
  return {
    authorityLabel: specificAuthority || primarySource?.label || `${regionName} Factories Directorate`,
    authorityUrl: primarySource?.url,
    feeNote: specificFee || 'State-specific worker thresholds, plan approvals & fee schedules are confirmed during consultation.',
    needsConfirmation: !hasSpecificFields,
    eligibility: [
      `Manufacturing premises in ${regionName} under OSH Code / applicable state factory rules`,
      '20+ workers with power or 40+ workers without power (or lower notified/saved state threshold)',
      'Prior site and building layout plan approval before construction or expansion',
      'Separate site appraisal & disclosures for notified hazardous processes'
    ],
    documents: [
      'Entity, Occupier & Manager Identity and Authorisation Proof',
      'Factory Premises Ownership / Lease & Address Proof',
      'Approved Building Plan, Machinery Layout & Process Flow',
      'Installed Power, Worker Strength & Fire/Pollution Clearances (if applicable)'
    ]
  };
}
