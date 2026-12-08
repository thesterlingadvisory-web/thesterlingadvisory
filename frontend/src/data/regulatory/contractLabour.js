import { jurisdictionRecord, lakshadweepOsh, maharashtraServicesOrder } from './jurisdictions.js';
import { oshCentralRules, oshCode, shramSuvidha, source, stateTransition, verificationDate } from './sources.js';

export const contractLabourRegions = {
  AP: jurisdictionRecord('Andhra Pradesh Labour Department · district service information', 'https://tirupati.ap.gov.in/labour-department/'),
  AR: jurisdictionRecord('Arunachal Pradesh Department of Labour & Employment', 'https://labour.arunachal.gov.in/'),
  AS: jurisdictionRecord('Assam Labour Welfare Department · e-services', 'https://labour.assam.gov.in/information-and-services/e-services-under-labour-welfare-department'),
  BR: jurisdictionRecord('Bihar Labour Resources Department · BiharOne services', 'https://biharone.bihar.gov.in/home'),
  CG: jurisdictionRecord('Chhattisgarh Labour Department · Shram Ev Jayate', 'https://shramevjayate.cg.gov.in/WelcomePage.aspx'),
  GA: jurisdictionRecord('Goa Labour and Employment · e-services and forms', 'https://labour.goa.gov.in/e-services-and-forms/'),
  GJ: jurisdictionRecord('Gujarat Labour and Employment Department · National Portal entry', 'https://www.india.gov.in/category/jobs/subcategory/career-information-jobs/details/website-of-labour-and-employment-department-of-gujarat'),
  HR: jurisdictionRecord('Haryana Labour Department', 'https://hrylabour.gov.in/'),
  HP: jurisdictionRecord('Himachal Pradesh Labour and Employment Department', 'https://himachal.nic.in/lep'),
  JH: jurisdictionRecord('Jharkhand Labour Department · Shramadhan', 'https://shramadhan.jharkhand.gov.in/login/pls/downloads.action?head_type=1&pg_title=Downloads'),
  KA: jurisdictionRecord('Karnataka contractor licensing · National Portal entry', 'https://www.india.gov.in/services/details/application-for-issuance-of-new-license-to-the-contractor-under-the-contract-labour-act-1970-karnataka'),
  KL: jurisdictionRecord('Kerala Labour Commissionerate · service directory', 'https://lc.kerala.gov.in/index.php/en/know-your-service'),
  MP: jurisdictionRecord('Madhya Pradesh eService · labour services', 'https://services.mp.gov.in/eservice/eServices?srvs=21'),
  MH: jurisdictionRecord('Maharashtra Labour Department · services', 'https://labour.maharashtra.gov.in/en/labour-services', {
    fields: [
      ['Registration authority', 'The state order lists the Labour Commissionerate and designates an Assistant Commissioner of Labour for contract-labour establishment registration. Confirm the live filing route and applicable instruments before submission.'],
    ],
    references: [maharashtraServicesOrder, source('Maharashtra · published draft OSH labour rules', 'https://labour.maharashtra.gov.in/en/labour-code/state-draft-rules-maharashtra-occupational-safety-health-and-working-conditions-labour', null, 'Draft')],
  }),
  MN: jurisdictionRecord('Manipur Labour Department', 'https://manipurlabour.mn.gov.in/'),
  ML: jurisdictionRecord('Meghalaya Labour Commissionerate · labour codes and rules', 'https://meglc.gov.in/labour_codes.html'),
  MZ: jurisdictionRecord('Mizoram Labour, Employment, Skill Development and Entrepreneurship', 'https://lesde.mizoram.gov.in/qms'),
  NL: jurisdictionRecord('Nagaland Department of Labour', 'https://labour.nagaland.gov.in/'),
  OD: jurisdictionRecord('Odisha Labour Department · PAReSHRAM', 'https://pareshram-labour.odisha.gov.in/', {
    references: [source('Odisha Gazette · draft OSH rules', 'https://labour.odisha.gov.in/sites/default/files/2026-02/665_0.pdf', null, 'Draft')],
  }),
  PB: jurisdictionRecord('Punjab Department of Labour', 'https://punjab.gov.in/government/departments/department-of-labour/'),
  RJ: jurisdictionRecord('Rajasthan Labour Department Management System', 'https://ldms.rajasthan.gov.in/'),
  SK: jurisdictionRecord('Sikkim Labour Department', 'https://labour.sikkim.gov.in/Default'),
  TN: jurisdictionRecord('Tamil Nadu Labour Department · inspection checklists', 'https://labour.tn.gov.in/services/users/inspection-check-list'),
  TS: jurisdictionRecord('Telangana Labour, Employment, Training and Factories Department', 'https://www.telangana.gov.in/Departments/Labour-Employment-Training-and-Factories/'),
  TR: jurisdictionRecord('Tripura Directorate of Labour', 'https://labour.tripura.gov.in/'),
  UP: jurisdictionRecord('Uttar Pradesh Nivesh Mitra · service checklists', 'https://niveshmitra.up.nic.in/InvAssis.aspx?ID=chklst'),
  UK: jurisdictionRecord('Uttarakhand Labour Department', 'https://labour.uk.gov.in/about-department/introduction/'),
  WB: jurisdictionRecord('West Bengal Labour Commissionerate · e-services', 'https://labour.wb.gov.in/lc/e-services'),
  AN: jurisdictionRecord('Andaman and Nicobar Labour Department', 'https://labour.and.nic.in/labour/index.php'),
  CH: jurisdictionRecord('Chandigarh Labour Department', 'https://chandigarhdistrict.nic.in/labour/'),
  DH: jurisdictionRecord('Dadra and Nagar Haveli and Daman and Diu · labour services', 'https://ddd.gov.in/service/labour-service/'),
  DL: jurisdictionRecord('Delhi Labour Department · contractor licensing procedure', 'https://labour.delhi.gov.in/labour/procedure-grant-licence'),
  JK: jurisdictionRecord('Jammu and Kashmir · official district labour-service directory', 'https://doda.nic.in/service/labour/'),
  LA: jurisdictionRecord('Ladakh Labour Department', 'https://ladakh.gov.in/labour-department/'),
  LD: jurisdictionRecord('Lakshadweep Administration · departments', 'https://lakshadweep.gov.in/departments/', {
    fields: [
      ['Local rules', 'The Occupational Safety, Health and Working Conditions (Lakshadweep) Rules, 2025 were published in final form on 27 April 2026.'],
      ['Contractor licence forms', 'Under Rule 62, apply to the designated authority using Form 28. The contractor licence is issued in Form 25.'],
      ['Government licence fee and security', 'Rule 62 sets the licence fee at ₹3,000 for a covered contractor with up to 100 workers. Its schedule lists ₹270 per worker as security. Confirm the applicable band and official payment route.'],
      ['Renewal', 'Rule 63 uses Form 24 for standard renewal 30 days before expiry. Check the separate automatic renewal conditions and confirm the licence term and live portal.'],
    ],
    references: [lakshadweepOsh],
  }),
  PY: jurisdictionRecord('Puducherry Labour Department', 'https://labour.py.gov.in/site-link'),
};

export const centralContractLabour = {
  status: 'Central rules and forms verified',
  effective: '8 May 2026',
  verifiedOn: verificationDate,
  fields: [
    ['Applicability', 'Part I of Chapter XI generally starts at 50 contract workers on any day in the preceding 12 months, subject to section 45 and its intermittent or casual work exclusion. Assess establishment registration independently.'],
    ['Legislation and authority', 'OSH Code sections 3, 45–58 and 119, and the 2026 Central Rules. Use the notified registering officer or designated licensing authority for your establishment and location.'],
    ['Registration documents and form', 'Under Central Rule 3, submit Form II with establishment registration evidence, identity proof and address proof. The registration certificate is issued in Form III. Check if previous registration is deemed or must be updated.'],
    ['Contractor documents and forms', 'Use Form XXI, including applicant and establishment details, type of work, workforce and supporting records required for the application. The licence is issued in Form XXII. Provide applicable work order details through the portal.'],
    ['Government licence fees', 'Central Rule 90 sets headcount-based bands. The grant fee is ₹1,000 for 50–100 contract workers. Check the gazetted schedule and portal for other bands and renewal.'],
    ['Security or bank guarantee', 'Central Rule 90 generally prescribes a ₹1,000 per-worker bank guarantee and sets separate bands for very large applications. Security and its release are separate from non-refundable licence fees.'],
    ['Application and renewal', 'File through Shram Suvidha or the designated portal. Notify applicable work orders under Rule 94. For ordinary contractor renewals under Rule 91, apply 30–90 days before expiry. Confirm the term and conditions on the issued licence.'],
    ['Sterling Advisory fees', 'Professional fees are quoted separately after scope review.'],
  ],
  single: [
    ['Single-state licence', 'Central Rule 87 prescribes the online Form XXI route. Work-specific licences under section 47(2) relate to the concerned work order.'],
  ],
  multiple: [
    ['Multi-state or all-India licence', 'Central Rule 88 uses Form XXI and requires consultation with the concerned state government. The licence issued under this rule is valid for five years.'],
  ],
  sources: [
    oshCode, oshCentralRules, shramSuvidha,
    source('Gazette · appointment of Central registering officers', 'https://www.labour.gov.in/static/uploads/2026/05/4add2e7cca50406251a543cc1c94f11b.pdf#page=4', 'May 2026'),
  ],
};

export const contractLabourGuide = {
  overview: 'Determine whether your establishment needs registration and whether your contractor needs a licence under the Occupational Safety, Health and Working Conditions Code, 2020. CLRA is the familiar legacy term for the former Contract Labour (Regulation and Abolition) Act, 1970.',
  applicability: [
    { label: 'Contract labour threshold', value: '50 or more contract workers on any day in the preceding 12 months for covered establishments or manpower supply contractors. Apply the section 45 exclusions.' },
    { label: 'Establishment registration', value: 'Check section 3 and the applicable definition of establishment separately. The contract labour threshold serves a different purpose from the general establishment threshold.' },
  ],
  sections: [
    {
      title: 'Principal employer and contractor responsibilities',
      items: [
        'The principal employer checks establishment registration and the contractor’s licence, where required. Address statutory welfare responsibilities, wage-payment backstop obligations and restrictions on outsourcing core activity.',
        'A contractor covered by Part I must obtain the applicable licence before supplying or engaging contract labour, comply with the worker limit and licence conditions, and report work orders as required.',
        'Section 45 excludes establishments where work is only intermittent or casual, subject to its statutory tests. Work exceeding 120 days in the preceding year, or seasonal work exceeding 60 days in a year, is not treated as intermittent under that provision.',
      ],
    },
    {
      title: 'Central, state and multi-state routes',
      text: 'Use the appropriate-government test in section 2(1)(d). For instance, specified railways, mines, major ports and central establishments can be in the Central sphere. For state-sphere arrangements, follow the applicable state or UT authority. The Code also provides for a single licence for contractors working in more than one state or throughout India, subject to the prescribed process.',
    },
    {
      title: 'Registration and licensing preparation',
      checklist: true,
      items: [
        'Establishment identity, address, business registration and existing establishment registration details.',
        'Principal employer and contractor particulars, work location and work order, and the maximum number of contract workers.',
        'Workforce records and prior licence, exemption or renewal documents where applicable. Confirm which forms, declarations and security the competent authority currently requires.',
      ],
    },
    {
      title: 'Transition from the former CLRA framework',
      text: 'The OSH Code took effect on 21 November 2025. The final Central Rules were notified on 8 May 2026. During state transitions, compatible former instruments can continue where applicable. A portal may still use legacy CLRA labels. Confirm the operative rule before using a legacy threshold, fee table or form.',
    },
  ],
  faqs: [
    { question: 'Does the principal employer use the contractor’s licence?', answer: 'The principal employer’s establishment registration and the contractor’s licence are different obligations. Confirm each for the establishment and contract.' },
    { question: 'How should the 50-worker threshold be counted?', answer: 'Use the highest relevant contract worker count on any day in the preceding 12 months and apply the tests for the establishment and manpower supply contractor separately.' },
    { question: 'Can one licence cover work in several states?', answer: 'A contractor may use the applicable single-licence route for multi-state or all-India work. Confirm eligibility and distinguish it from the work-specific licence.' },
  ],
  sources: [oshCode, oshCentralRules, stateTransition],
};
