import { jurisdictionRecord, lakshadweepOsh, maharashtraServicesOrder } from './jurisdictions.js';
import { oshCentralRules, oshCode, shramSuvidha, source, stateTransition, verificationDate } from './sources.js';

export const factoryLicenceRegions = {
  AP: jurisdictionRecord('Andhra Pradesh · National Single Window state portal', 'https://www.nsws.gov.in/portal/andhrapradesh'),
  AR: jurisdictionRecord('Arunachal Pradesh Department of Industries · Factories and Boilers', 'https://industries.arunachal.gov.in/factories-and-boilers/about-the-acts'),
  AS: jurisdictionRecord('Assam Chief Inspectorate of Factories · registration and licensing', 'https://ciflabour.assam.gov.in/how-to/apply-for-registrationlicencing'),
  BR: jurisdictionRecord('Bihar Factory Inspectorate', 'https://betastate.bihar.gov.in/labour/factoryinspectorate'),
  CG: jurisdictionRecord('Chhattisgarh Labour Department · factory registration guidance', 'https://shramevjayate.cg.gov.in/RegistrationOfFactory.pdf'),
  GA: jurisdictionRecord('Goa Inspectorate of Factories & Boilers', 'https://www.goa.gov.in/department/inspectorate-of-factories-boilers/', {
    fields: [['Authority', 'Inspectorate of Factories & Boilers. Its service guidance distinguishes plan approval and factory registration or licensing. Confirm current forms and charges.']],
    references: [source('Goa Inspectorate · factory registration and licensing procedure', 'https://ifbgoa.goa.gov.in/sites/default/files/2024-07/PROCEDURE-AND-COMPREHENSIVE-LIST-OF-DOCUMENTS-FOR-REGISTRATION-AND-GRANT-OF-LICENSE-UNDER-HE-FACTORIES-ACT-1948_2.pdf', null, 'Legacy service guidance')],
  }),
  GJ: jurisdictionRecord('Gujarat Industrial Development Corporation · approvals and state portal', 'https://www.gidc.gujarat.gov.in/Pages/Contents/Plug-and-Play'),
  HR: jurisdictionRecord('Haryana Labour Department · official employer portal', 'https://hrylabour.gov.in/'),
  HP: jurisdictionRecord('Himachal Pradesh Online Factory Registration and Inspection System', 'https://ofris.hp.gov.in/Default.aspx'),
  JH: jurisdictionRecord('Jharkhand Labour Department · Shramadhan factory services', 'https://shramadhan.jharkhand.gov.in/login/pls/downloads.action?head_type=1&pg_title=Downloads'),
  KA: jurisdictionRecord('Karnataka labour and factories authorities · National Portal', 'https://www.india.gov.in/category/jobs/subcategory/unorganized-sector/details/website-of-department-of-labour-of-karnataka'),
  KL: jurisdictionRecord('Kerala Department of Factories and Boilers · forms', 'https://fabkerala.gov.in/eng/index.php/downloads/public/forms'),
  MP: jurisdictionRecord('Madhya Pradesh factory registration services', 'https://factory.mponline.gov.in/portal/services/factoryReg/AB_Home.aspx'),
  MH: jurisdictionRecord('Maharashtra Labour Department · factory rules and notices', 'https://labour.maharashtra.gov.in/en/publication/new-labour-code', {
    fields: [
      ['Authority', 'The November 2026 state order lists an Assistant Director or Deputy Director for factory services. Confirm the area office and portal workflow before submitting.'],
      ['Plan approval and licensing', 'The order lists distinct factory services and links licensing checks to the approved building plan, site verification and emergency exits. It identifies records including the plan approval letter, factory sketch and process flow for relevant workflows.'],
    ],
    references: [maharashtraServicesOrder, source('Maharashtra · published draft OSH factory rules', 'https://labour.maharashtra.gov.in/en/labour-code/state-draft-rules-maharashtra-occupational-safety-health-and-working-conditions', null, 'Draft')],
  }),
  MN: jurisdictionRecord('Manipur Directorate of Trade, Commerce and Industries · downloads', 'https://dcimanipur.gov.in/en/download/'),
  ML: jurisdictionRecord('Meghalaya · official forms directory', 'https://meghalaya.gov.in/forms/content/37379'),
  MZ: jurisdictionRecord('Mizoram Labour, Employment, Skill Development and Entrepreneurship', 'https://lesde.mizoram.gov.in/qms'),
  NL: jurisdictionRecord('Nagaland Department of Labour', 'https://labour.nagaland.gov.in/'),
  OD: jurisdictionRecord('Odisha Directorate of Factories and Boilers · e-services', 'https://dfb.odisha.gov.in/e-services', {
    references: [source('Odisha Directorate · published draft OSH rules', 'https://dfb.odisha.gov.in/acts-rules', null, 'Draft')],
  }),
  PB: jurisdictionRecord('Punjab Department of Labour', 'https://punjab.gov.in/government/departments/department-of-labour/'),
  RJ: jurisdictionRecord('Rajasthan Factories and Boilers Department · factory services', 'https://rajfab.rajasthan.gov.in/web/Factories.htm'),
  SK: jurisdictionRecord('Sikkim Labour Department', 'https://labour.sikkim.gov.in/Default'),
  TN: jurisdictionRecord('Tamil Nadu Directorate of Industrial Safety and Health', 'https://dish.tn.gov.in/index.html'),
  TS: jurisdictionRecord('Telangana Labour, Employment, Training and Factories Department', 'https://www.telangana.gov.in/Departments/Labour-Employment-Training-and-Factories/'),
  TR: jurisdictionRecord('Tripura Directorate of Factories and Boilers', 'https://factory.tripura.gov.in/'),
  UP: jurisdictionRecord('Uttar Pradesh Nivesh Mitra · approval checklists', 'https://niveshmitra.up.nic.in/InvAssis.aspx?ID=chklst'),
  UK: jurisdictionRecord('Uttarakhand Labour Department · factory authority starting point', 'https://labour.uk.gov.in/about-department/introduction/'),
  WB: jurisdictionRecord('West Bengal Directorate of Factories', 'https://labour.wb.gov.in/factory/'),
  AN: jurisdictionRecord('Andaman and Nicobar Islands · factory plan and licence service', 'https://serviceonline.gov.in/getServiceDesc.html?backButtonUrl=&grievDefined=0&serviceId=32920001&state=35&tempId=&templStatus='),
  CH: jurisdictionRecord('Chandigarh Labour Department', 'https://chandigarhdistrict.nic.in/labour/'),
  DH: jurisdictionRecord('Dadra and Nagar Haveli and Daman and Diu · approvals and departments', 'https://swp.dddgov.in/departments-and-services'),
  DL: jurisdictionRecord('Delhi Labour Department · Factories Directorate', 'https://labour.delhi.gov.in/labour/factories-directorates'),
  JK: jurisdictionRecord('Jammu and Kashmir · official single-window service list', 'https://ganderbal.nic.in/service/e-services-online/'),
  LA: jurisdictionRecord('Ladakh Labour Department', 'https://ladakh.gov.in/labour-department/'),
  LD: jurisdictionRecord('Lakshadweep Administration · departments', 'https://lakshadweep.gov.in/departments/', {
    fields: [
      ['Local rules', 'The Occupational Safety, Health and Working Conditions (Lakshadweep) Rules, 2025 were published in final form on 27 April 2026.'],
      ['Factory licence and government fee', 'Under Rule 96, the occupier applies using Form 49. The designated authority issues Form 50. Schedule I under Rule 149 supplies the fee, with a differential where an establishment registration fee already applies.'],
      ['Amendment and renewal', 'Rules 97–98 use Form 49. The licence is renewed in Form 52. Apply at least 30 days before expiry for renewal, subject to the prescribed period and fee. Confirm the plan approval and inspection workflow with the authority.'],
    ],
    references: [lakshadweepOsh],
  }),
  PY: jurisdictionRecord('Puducherry Directorate of Industries and Commerce · Industrial Guidance Bureau', 'https://industry.py.gov.in/industrial-guidance-bureau-igb'),
};

export const centralFactoryLicence = {
  status: 'Central Code and registration pathway verified · factory licence details need authority confirmation',
  effective: '8 May 2026',
  verifiedOn: verificationDate,
  fields: [
    ['Applicable legislation', 'OSH Code sections 2, 3, 79–85 and 119, with the applicable rules and notifications. The correct authority depends on the establishment and approval.'],
    ['Registration portal', 'Use Shram Suvidha or the designated portal for Central-sphere establishment registration where applicable. A registration acknowledgement does not authorise factory operations.'],
    ['Plan approval and licence', 'Confirm the competent authority, application forms, inspection, applicable fees and the licence term before filing. State-specific thresholds and fee schedules require their own authority check.'],
  ],
  sources: [oshCode, oshCentralRules, shramSuvidha],
};

export const factoryLicenceGuide = {
  overview: 'Get support assessing whether your manufacturing premises need factory plan approval, establishment registration and an industrial factory licence. The Occupational Safety, Health and Working Conditions Code, 2020 and applicable local rules govern the filing route.',
  applicability: [
    { label: 'Manufacturing with power', value: 'National factory definition: 20 or more workers and a manufacturing process carried on or ordinarily carried on with power.' },
    { label: 'Manufacturing without power', value: 'National factory definition: 40 or more workers and a manufacturing process carried on or ordinarily carried on without power.' },
    { label: 'How to count', value: 'Consider any day in the preceding 12 months and all shifts or relays. Check the actual manufacturing process, including activities such as making, processing, repairing or packing where the Code definition applies.' },
    { label: 'Local or hazardous activity', value: 'A different pre-commencement state threshold may prevail until amended. Notified hazardous or life-threatening activities and provisions applying to specified smaller premises can affect coverage.' },
  ],
  sections: [
    {
      title: 'Factory building and layout plan approval',
      text: 'Under section 79, the appropriate government can prescribe plans and specifications and require prior permission for the site, construction or extension of a factory. Confirm local requirements before committing to construction or changing the layout. Hazardous processes may also require site appraisal and occupier disclosures under sections 83–85.',
    },
    {
      title: 'Establishment registration and factory licence',
      ordered: true,
      items: [
        'Confirm the applicable government, worker count, use of power, manufacturing process and notified exceptions. Chapter II establishment registration can apply at 10 workers even where the factory licensing threshold is higher.',
        'Secure any required site or layout approval. Keep the approval reference and verify any conditions on the plans.',
        'Complete establishment registration if required and submit the separate licence application to the prescribed authority. Confirm whether the jurisdiction provides any common or integrated application.',
        'Respond to scrutiny and any site inspection. Verify whether the licence is issued and which worker, power, process and premises details it authorises before commencing licensed operations.',
      ],
    },
    {
      title: 'Documents to prepare',
      text: 'These are preparation items. Submit the checklist and form prescribed for the specific site, process and jurisdiction.',
      checklist: true,
      items: [
        'Entity and occupier or manager documents, authorisation, ownership or lease evidence and factory address proof.',
        'Site and building drawings showing machinery layout, ventilation, sanitation, access and emergency exits, as applicable.',
        'Manufacturing process and flow, machinery and installed power, maximum workers, shift details and proposed operations.',
        'Approved plan or prior licence where applicable, and relevant fire, pollution, hazardous-process or boiler records if independently required.',
      ],
    },
    {
      title: 'Inspection, government fees and licence changes',
      items: [
        'Follow the local procedure for document scrutiny, inspection or verification. Rectify observations and retain the inspection and approval records.',
        'Check the applicable fee schedule and its inputs, which may include worker strength, installed power, licence term and application type. Sterling Advisory professional fees are quoted separately.',
        'Review the validity on the issued licence, the renewal window and any changes that require an amendment, including occupier, process, maximum workers, capacity, power or layout as applicable.',
      ],
    },
    {
      title: 'State rules and transition',
      text: 'The OSH Code has been in force since 21 November 2025. Section 2(1)(w) preserves qualifying state worker thresholds from immediately before commencement until amendment. Confirm whether a final state rule, a compatible saved instrument, or a later notification controls the approval.',
    },
  ],
  faqs: [
    { question: 'Can I begin operating once the building plan is approved?', answer: 'Plan approval concerns the site or building proposal. Confirm establishment registration, the factory licence and other applicable operating approvals before starting licensed operations.' },
    { question: 'Can my unit be covered below 20 workers with power?', answer: 'Yes. A prevailing state threshold, an establishment registration obligation or a notification concerning the premises or hazardous activity can change the result.' },
    { question: 'When is a change to the layout or capacity an amendment?', answer: 'Check the local approval conditions and rules before changing the plans, worker limit, installed power, occupier or manufacturing process.' },
  ],
  sources: [oshCode, oshCentralRules, stateTransition],
};
