import { shramSuvidha, socialSecurityCode, socialSecurityRules, source } from './sources.js';

const pfScheme = source(
  'Employees’ Provident Funds Scheme, 2026 · G.S.R. 525(E), membership, payments and returns',
  'https://pdunass.epfo.gov.in/wp-content/uploads/pdunass-documents/research/e-resources/labour-codes/schemes-2026/epf-scheme-2026.pdf',
  '1 July 2026',
);
const pfCeiling = source(
  'EPFO implementation guidance on Gazette notification S.O. 5109(E)',
  'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2313829&lang=2&reg=48',
  '17 September 2026',
);
const esiCeiling = source(
  'ESI wage ceiling · Gazette notification S.O. 6339(E)',
  'https://egazette.gov.in/WriteReadData/2026/278112.pdf#page=2',
  '21 November 2026',
);
const esiRegulations = source(
  'Employees’ State Insurance (General) Regulations, 2026 · employer and employee registration, payments and reporting',
  'https://egazette.gov.in/WriteReadData/2026/278125.pdf#page=117',
  '21 November 2026',
);

export const socialSecurityGuides = {
  'epf-registration': {
    overview: 'Register your establishment with the Employees’ Provident Fund Organisation (EPFO), enrol eligible employees, and set up monthly provident fund reporting. EPF provides retirement savings. Pension and deposit-linked insurance are governed by their own scheme conditions.',
    applicability: [
      { label: 'Establishment threshold', value: 'Generally 20 or more employees under Chapter III and the First Schedule of the Code on Social Security, 2020.' },
      { label: 'Employee wage ceiling', value: '₹25,000 per month in statutory wages for mandatory entry, effective 17 September 2026. Confirm previous membership before treating an employee above the ceiling as excluded.' },
    ],
    sections: [
      {
        title: 'Mandatory and voluntary coverage',
        items: [
          'Count qualifying employees at establishment level, including relevant workers employed through contractors. Chapter III exclusions and approved exemptions can affect coverage. Coverage ordinarily continues if headcount later falls below 20.',
          'Below the threshold, the employer and a majority of employees can agree to coverage. An application goes to the Central Provident Fund Commissioner, who may apply Chapter III by notification.',
          'For an existing member, a pay rise above the ceiling does not end membership. Review earlier membership and any final settlement. Above-ceiling entry or higher-wage contribution is subject to the applicable joint request and scheme conditions. Higher employee contributions and voluntary establishment coverage are separate options.',
        ],
      },
      {
        title: 'Employer and employee contributions',
        text: 'Under paragraph 18(2) of the EPF Scheme, the usual rate is 12% each of applicable wages for employer and employee, with 10% for notified classes of establishments. The employer’s share is allocated across EPF and, for eligible members, the pension scheme. EDLI contributions and applicable administration charges are separate employer obligations. Use the statutory wage definition and confirm the contribution basis for existing higher-wage arrangements.',
      },
      {
        title: 'Key benefits',
        items: [
          'Provident fund savings, with transfers and withdrawals subject to scheme rules.',
          'Pension for eligible members and their beneficiaries under the Employees’ Pension Scheme.',
          'Deposit-linked insurance for eligible beneficiaries under EDLI.',
        ],
      },
      {
        title: 'Documents required',
        text: 'Prepare these records and check the portal’s checklist for your legal constitution and filing route.',
        checklist: true,
        items: [
          'Entity PAN and constitution record, such as certificate of incorporation, partnership deed or business registration.',
          'Establishment address proof and business bank evidence.',
          'Authorised signatory identity and authority, and electronic signature credentials when required.',
          'Employee roster, joining dates, wage records, Aadhaar and existing UAN or prior membership declarations.',
        ],
      },
      {
        title: 'Registration procedure',
        ordered: true,
        items: [
          'Confirm the coverage date and check for an existing establishment code, including one allotted during MCA incorporation.',
          'Use the applicable establishment registration route and complete entity, bank, workforce and signatory details. Retain the acknowledgement and establishment code.',
          'Activate the employer account. Link existing UANs, enrol eligible new employees and complete the applicable identity checks.',
          'Set up contributions, review contractor coverage and prepare the first Electronic Challan-cum-Return (ECR).',
        ],
      },
      {
        title: 'Post-registration compliance',
        items: [
          'File the ECR and remit monthly contributions and applicable charges within 15 days of the close of the wage month, subject to any official extension.',
          'File the initial consolidated Form V within 15 days of the scheme applying to the establishment. Report new members and transfers electronically within 15 days of each month-end under paragraph 24.',
          'Maintain payroll, deductions, joining and exit dates, and verification records. Reconcile the ECR with payroll and retain payment receipts.',
          'Check contractor registration and contributions. Submit applicable contractor records and seek review of arrears or past periods with an eligibility change.',
        ],
      },
      {
        title: 'Fees and turnaround',
        text: 'Confirm any government charge through the filing portal. Statutory contributions and administration charges are ongoing employer obligations. Sterling Advisory quotes professional fees separately after reviewing the scope.',
      },
    ],
    faqs: [
      { question: 'Is the employee wage ceiling the same as the establishment threshold?', answer: 'No. The 20-employee test determines establishment coverage. The ₹25,000 test and prior membership determine how an individual is treated under the scheme.' },
      { question: 'What if a new employee already has a UAN?', answer: 'Retrieve and link the existing UAN and verify the member’s prior status. Creating another UAN can complicate the employee’s service history.' },
      { question: 'Can a business with fewer than 20 employees apply?', answer: 'Yes. The voluntary route requires employer and majority employee agreement and a notification from the Central Provident Fund Commissioner.' },
    ],
    sources: [
      socialSecurityCode, socialSecurityRules, pfScheme, pfCeiling, shramSuvidha,
      source('EPFO Unified Employer Portal · UAN and ECR', 'https://unifiedportal-emp.epfindia.gov.in/epfo/'),
    ],
  },
  'esic-registration': {
    overview: 'Register your establishment and enrol eligible employees in Employees’ State Insurance (ESI), administered by the Employees’ State Insurance Corporation (ESIC). The scheme provides medical care and qualifying cash benefits for insured employees and eligible dependants.',
    applicability: [
      { label: 'Establishment threshold', value: 'Generally 10 or more persons, except a seasonal factory. A notified hazardous or life-threatening occupation may be covered with one employee. Check the implementation notification where the establishment operates.' },
      { label: 'Employee wage ceilings', value: '₹21,000 per month generally and ₹25,000 per month for eligible persons with disabilities. S.O. 6339(E) applies from 21 November 2026.' },
    ],
    sections: [
      {
        title: 'Mandatory and voluntary coverage',
        items: [
          'Determine the establishment’s coverage and its notified territorial implementation date. Identify eligible direct and contractor employees separately from the establishment headcount test.',
          'The employer and a majority of employees may agree to voluntary coverage, subject to a notification by the ESIC Director General. Plantations have a separate opt-in provision subject to the statutory conditions.',
          'An employee whose wages exceed the applicable ceiling during a contribution period ordinarily remains covered until that contribution period ends. Assess wages under section 2(88) of the Code.',
        ],
      },
      {
        title: 'Employer and employee contributions',
        text: 'The employer pays 3.25% and the employee pays 0.75% of applicable wages under rule 19. Rule 20 exempts the employee share where average daily wages are up to ₹176. The employer share still applies, subject to statutory relief, including the separate provisions for qualifying employees with disabilities.',
      },
      {
        title: 'Key benefits',
        items: [
          'Medical care for insured persons and eligible family members.',
          'Sickness and maternity benefits where qualifying conditions are met.',
          'Employment injury, disablement, dependants’ and funeral benefits where applicable.',
        ],
      },
      {
        title: 'Documents required',
        text: 'Confirm the current portal checklist for the establishment and employee registration.',
        checklist: true,
        items: [
          'Entity PAN, constitution or registration record and establishment address proof.',
          'Bank account evidence, authorised signatory details and establishment commencement and coverage information.',
          'Employee roster, joining dates, wage and contractor records.',
          'Aadhaar and other required insured-person particulars, existing insurance numbers, and family or nominee details as applicable.',
        ],
      },
      {
        title: 'Registration procedure',
        ordered: true,
        items: [
          'Confirm establishment and territorial coverage and check whether an employer code already exists, including through MCA incorporation.',
          'Complete the applicable online employer registration and retain the employer code.',
          'Register each new eligible employee before or on the date they take up employment, or add the employee using the existing insurance number. Follow the identity validation process on the portal.',
          'Set up wage-period contributions and check which contractor employees must be included in the establishment’s compliance records.',
        ],
      },
      {
        title: 'Post-registration compliance',
        items: [
          'File Form 2 monthly returns within 15 days of month-end under regulation 16. The regulation also sets a 45-day contribution-period backstop and a 15-day deadline after permanent closure.',
          'Pay contributions within 15 days of the last day of the calendar month in which they fall due under regulation 19. On permanent closure, clear contributions within 15 days of closure.',
          'Maintain employee, contractor, attendance, wage and payment records and keep insurance details current.',
          'Report employment injuries using the prescribed reporting process and check the applicable accident reporting deadline and escalation requirements.',
        ],
      },
      {
        title: 'Fees and turnaround',
        text: 'Confirm any government charge through the official filing route. Statutory contributions are ongoing payroll obligations. Sterling Advisory quotes professional fees separately after reviewing the scope.',
      },
    ],
    faqs: [
      { question: 'Can ESI apply below 10 persons?', answer: 'Yes. Notified hazardous or life-threatening occupations can be covered with one employee, and voluntary coverage can apply by notification when the legal conditions are met.' },
      { question: 'Does an existing insured employee need a new insurance number?', answer: 'Use the employee’s existing insurance number and add the employment details on the portal.' },
      { question: 'What happens if wages rise above the ceiling during a contribution period?', answer: 'The employee ordinarily remains covered and contributions continue until that contribution period ends.' },
    ],
    sources: [
      socialSecurityCode, socialSecurityRules, esiCeiling, esiRegulations, shramSuvidha,
      source('Ministry of Labour and Employment · FAQ on wage and contribution-period treatment', 'https://www.labour.gov.in/static/uploads/2026/11/da640b1558a315e81e22ce5ac12f463f.pdf#page=25'),
      source('Employees’ State Insurance Corporation', 'https://esic.gov.in/'),
    ],
  },
};
