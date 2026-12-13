import React, { useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCircle2, ArrowRight, FileText, Clock, CreditCard,
  ShieldAlert, Building2, Calculator, ShieldCheck, Scale,
  Landmark, BarChart2, Users, Award, TrendingUp, Star,
  Phone, MessageCircle, ChevronRight, CheckCircle, Plus, Minus, ChevronDown
} from 'lucide-react';
import { getServiceBySlug, serviceCategories } from '../../data/services';
import { resolveJurisdictionDetails } from '../../data/regulatory/jurisdictionSelectorHelper';
import JurisdictionSelector from '../../components/services/JurisdictionSelector';
import ZedTierCards from '../../components/services/ZedTierCards';
import RcmcCouncilFinder from '../../components/services/RcmcCouncilFinder';
import DocumentChecklist from '../../components/services/DocumentChecklist';
import HandledByTeamSection from '../../components/services/HandledByTeamSection';

const MCA_IDENTITY_PROOF_DOC = {
  id: 'mca-id-proof',
  name: 'Identity Proof of Directors (Any One)',
  hasSubtypes: true,
  hint: 'Accepted MCA SPICe+ Identity Proofs (in addition to PAN):',
  subtypes: [
    'Voter ID Card',
    'Passport (mandatory for foreign nationals)',
    'Driving Licence',
    'Aadhaar Card (used for e-KYC / DSC / DIN)'
  ]
};

const MCA_ADDRESS_PROOF_DOC = {
  id: 'mca-res-address',
  name: 'Residential Address Proof of Directors (≤ 2 Months Old)',
  hasSubtypes: true,
  hint: 'Any one of the following in the individual’s name (not older than 2 months):',
  subtypes: [
    'Bank Statement',
    'Electricity Bill',
    'Telephone or Mobile Bill'
  ]
};

const MCA_REGISTERED_OFFICE_DOC = {
  id: 'mca-reg-office',
  name: 'Proof of Registered Office Address',
  hasSubtypes: true,
  groups: [
    {
      label: 'Rented / Leased Premises',
      items: [
        'Valid Rent / Lease Agreement',
        'Recent Utility Bill (Electricity / Water / Gas ≤ 2 months old) matching exact address',
        'Signed No Objection Certificate (NOC) from Property Owner'
      ]
    },
    {
      label: 'Shared / Director-Owned / Consent-Based Premises',
      items: [
        'Signed Consent Letter / NOC from Property Owner',
        'Recent Utility Bill (Electricity / Water / Gas ≤ 2 months old) in Owner’s name',
        'Registered Sale Deed or Property Tax Receipt in Owner’s name (where applicable)'
      ]
    }
  ]
};

const MCA_CORPORATE_SUBSCRIBER_DOC = {
  id: 'mca-corp-subscriber',
  name: 'Corporate / Foreign Subscriber Docs (Conditional)',
  hasSubtypes: true,
  groups: [
    {
      label: 'Indian Corporate Shareholder / Partner',
      items: [
        'Certificate of Incorporation & MoA/AoA',
        'Board Resolution authorising investment & signatory',
        'Authorised Representative PAN & Identity Proof'
      ]
    },
    {
      label: 'Foreign Corporate / National (If Applicable)',
      items: [
        'Foreign Certificate of Incorporation & Charter Documents',
        'Notarised, Apostilled (Hague) or Consularised copies',
        'Certified English Translation (if not in English)'
      ]
    }
  ]
};

const MCA_FOREIGN_SUBSIDIARY_DOC = {
  id: 'mca-foreign-subsidiary-optional',
  name: 'Foreign Subsidiary in India Documents (Optional)',
  hasSubtypes: true,
  hint: 'Additional documents required only if incorporating as an Indian subsidiary of a foreign parent company:',
  subtypes: [
    'Foreign Parent Company Certificate of Incorporation & Charter Documents (MoA / AoA / Bylaws)',
    'Foreign Parent Company\'s Board Resolution (Authorising Subsidiary & Signatory) and NOC for Name Reservation',
    'Foreign Director / Authorised Signatory Passport & Foreign Address Proof',
    'PAN Undertaking for Foreign Applicants, wherever applicable',
    'Business Visa / OCI Card along with Arrival Stamps, wherever applicable',
    'Duly Authenticated MoA & AoA of the Proposed Indian Subsidiary',
    'Notarisation, Apostille (Hague) or Consularisation of Foreign Documents (+ Certified English Translation, if applicable)',
    'Government Approval for Foreign Investment, wherever applicable (and Sectoral FDI Route / Shareholding Details)'
  ]
};

const UDYAM_THRESHOLDS_ITEM = {
  id: 'udyam-composite-thresholds',
  name: 'Composite MSME classification thresholds:',
  table: {
    headers: ['Category', 'Investment Limit', 'Turnover Limit'],
    rows: [
      ['Micro', '≤ ₹2.5 crore', '≤ ₹10 crore'],
      ['Small', '≤ ₹25 crore', '≤ ₹100 crore'],
      ['Medium', '≤ ₹125 crore', '≤ ₹500 crore']
    ],
    note: 'Export turnover is excluded from turnover calculation.'
  }
};

const UDYAM_SELF_DECL_ITEM = {
  id: 'udyam-self-decl',
  name: 'Information Required for Self-Declaration (No Uploads Needed)',
  hasSubtypes: true,
  hint: 'Udyam is a 100% online self-declaration portal — no document scans are uploaded:',
  subtypes: [
    'GSTIN (if applicable), Bank Account Number & IFSC Code',
    'NIC Activity Classification Code & Number of Employees',
    'Plant & Machinery Investment & Turnover figures (auto-fetched where ITR/GST linked)'
  ]
};

const BANK_ACCOUNT_PROOF_DOC = {
  id: 'bank-account-proof',
  name: 'Bank Account Proof (Any One)',
  hasSubtypes: true,
  hint: 'Any one of the following showing entity/account holder name & IFSC:',
  subtypes: [
    'Cancelled Cheque (with pre-printed account holder name)',
    'Recent Bank Statement',
    'First Page of Bank Passbook'
  ]
};

const BUSINESS_PREMISES_DOC = {
  id: 'business-premises-proof',
  name: 'Business Premises Address Proof',
  hasSubtypes: true,
  groups: [
    {
      label: 'Owned Premises',
      items: ['Property Ownership Deed / Municipal Tax Receipt', 'Recent Utility Bill (Electricity / Water)']
    },
    {
      label: 'Rented / Leased Premises',
      items: ['Valid Rent / Lease Agreement', 'Owner Utility Bill & Signed NOC (where required)']
    },
    {
      label: 'Consent-Based / Shared Premises',
      items: ['Consent Letter from Premises Owner', 'Supporting Utility Bill / Ownership Proof']
    }
  ]
};

const FADE_UP = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } }
};

const categoryIconMap = {
  Landmark, BarChart2, Users, Shield: ShieldCheck, CheckCircle2, TrendingUp,
};

const serviceContent = {
  'proprietorship-setup': {
    overview: 'A Sole Proprietorship is a business owned and managed by one person. It is commonly chosen by shop owners, freelancers, consultants, online sellers, and other small businesses. There is no separate registration for a Sole Proprietorship in India. Depending on your business, registrations such as GST, Udyam (MSME), FSSAI, or Shops & Establishments may be required to operate legally.',
    features: [
      'Single owner business',
      'Easy to start and manage',
      'Complete control over business',
      'Minimal compliances',
      'Suitable for small businesses and professionals',
      'No separate legal entity'
    ],
    eligibility: [
      'Natural persons who are Indian citizens (resident in India or eligible NRIs subject to FEMA rules) and at least 18 years old.',
      'Suitable for single-owner businesses with no separate legal entity requirement and unlimited personal liability.',
      'Voluntary setup with no central incorporation mandate; specific licences (GST, Shops & Establishments, Trade Licence) apply based on turnover, premises, or activity.',
      'Business activity must be lawful and not restricted to corporate or regulated entity structures.'
    ],
    clientDocuments: [
      'PAN Card of Proprietor',
      'Aadhaar Card of Proprietor',
      'Passport-size Photograph',
      'Mobile Number & Email ID',
      BUSINESS_PREMISES_DOC,
      BANK_ACCOUNT_PROOF_DOC
    ],
    whyUs: [
      'Udyam (MSME) Registration & Central Priority Certificate Allocation',
      'GST Identification Number (GSTIN) Registration & Jurisdictional Setup',
      'Shops & Establishment Act (State Municipal / Gumasta) Commercial Licensing',
      'Bank Current Account Onboarding Documentation & RBI KYC Advisory'
    ],
  },
  'partnership-firm-registration': {
    overview: 'A Partnership Firm is a business where two or more people come together to run a business and share its profits and losses. The rights and responsibilities of the partners are defined in a Partnership Deed. The partnership may be registered with the Registrar of Firms under the Indian Partnership Act, 1932, to obtain legal recognition.',
    features: [
      'Owned by two or more partners',
      'Governed by a Partnership Deed',
      'Shared profits and responsibilities',
      'Simple business structure',
      'Registration is optional under law',
      'Suitable for family businesses and small enterprises'
    ],
    eligibility: [
      'Minimum two partners (maximum 50 partners).',
      'Partners can be individuals or eligible legal entities.',
      'Registration with State Registrar of Firms is optional under Sec 58 but required for legal enforceability under Sec 69.'
    ],
    clientDocuments: [
      'PAN Card & Aadhaar Card of all Partners',
      'Passport-size Photographs & Witness Identity Details',
      'Mobile Number & Email ID',
      BUSINESS_PREMISES_DOC,
      {
        id: 'partnership-deed-info',
        name: 'Partnership Deed Information (Drafted by Our Team)',
        hasSubtypes: true,
        hint: 'Information required to prepare the Partnership Deed:',
        subtypes: [
          'Proposed firm name & principal business activity',
          'Capital contribution & profit-sharing ratio of each partner',
          'Rights, duties & bank signatory powers'
        ]
      }
    ],
    whyUs: ['Custom constitutional partnership deed drafting', 'State-specific Registrar of Firms representation', 'Corporate PAN & TAN allocation', 'Retainer-led statutory follow-up'],
  },
  'llp-registration': {
    overview: 'A Limited Liability Partnership (LLP) is a business structure where two or more people own and manage a business together. Unlike a Partnership Firm, an LLP is a separate legal entity, meaning it can own property, enter into contracts, and continue to exist in its own name. LLP registration legally incorporates the business under the LLP Act, 2008.',
    features: [
      'Separate legal entity',
      'Limited liability for partners',
      'Perpetual succession',
      'Flexible management structure',
      'Suitable for professionals and businesses',
      'Can own property and assets'
    ],
    eligibility: [
      'Minimum two Partners and at least two Designated Partners (at least one Designated Partner must be resident in India for 120+ days in the financial year).',
      'No upper limit on the total number of partners.',
      'Body corporates (Indian or foreign companies/LLPs) can be partners, while Designated Partners must be individuals.',
      'Mandatory LLP Act, 2008 registration to operate with limited liability; a physical registered office address in India is required.',
      'Foreign investment is permitted under automatic/approval routes subject to sector-specific FDI norms.'
    ],
    clientDocuments: [
      'PAN Card of all Partners (mandatory for Indian nationals)',
      { ...MCA_IDENTITY_PROOF_DOC, name: 'Identity Proof of Partners (Any One)', hint: 'Accepted MCA FiLLiP Identity Proofs (in addition to PAN):' },
      { ...MCA_ADDRESS_PROOF_DOC, name: 'Residential Address Proof of Partners (≤ 2 Months Old)' },
      'Passport-size Photographs, Mobile Number & Email ID',
      MCA_REGISTERED_OFFICE_DOC,
      MCA_CORPORATE_SUBSCRIBER_DOC
    ],
    whyUs: ['Class 3 DSC and Designated Partner DIN allocation', 'Precision MCA FiLLiP statutory filing', 'LLP Agreement constitutional drafting', 'Permanent annual ROC compliance tracking'],
  },
  'private-limited-company': {
    overview: 'A Private Limited Company is a business structure that has a separate legal identity from its owners. This allows the company to own property, enter into contracts, open bank accounts, and continue to exist even if its shareholders or directors change. It is commonly chosen by startups, growing businesses, manufacturers, traders, and businesses planning to raise investment.',
    features: [
      'Separate legal entity',
      'Limited liability for shareholders',
      'Perpetual succession',
      'Better business credibility',
      'Ownership through shares',
      'Suitable for startups and growing businesses'
    ],
    eligibility: [
      'Minimum two Directors and two Shareholders (maximum 200 shareholders under Section 2(68) of the Companies Act, 2013); the same two individuals can act as both.',
      'At least one Director must be resident in India for at least 182 days in the financial year (Section 149(3)).',
      'Proposed directors must be individuals aged 18+ years (not disqualified under the Companies Act) eligible for DIN and Class 3 DSC.',
      'Body corporates and NRIs/foreign nationals may hold shares subject to FDI norms.',
      'Registered office address in India.'
    ],
    clientDocuments: [
      'PAN Card of all Directors & Subscribers',
      MCA_IDENTITY_PROOF_DOC,
      MCA_ADDRESS_PROOF_DOC,
      'Passport-size Photographs, Mobile Number & Email ID',
      MCA_REGISTERED_OFFICE_DOC,
      MCA_CORPORATE_SUBSCRIBER_DOC,
      MCA_FOREIGN_SUBSIDIARY_DOC
    ],
    whyUs: ['Complete SPICe+ constitutional incorporation', 'Memorandum & Articles (MoA & AoA) drafting', 'Director Identification Number (DIN) & DSC allocation', 'Statutory bank account opening authorization'],
  },
  'public-limited-company': {
    overview: 'A Public Limited Company under the Companies Act, 2013 offers a separate legal identity, limited liability, and structured equity participation for larger enterprises. While not every Public Limited Company is stock-exchange listed, it supports broader share ownership and capital raising subject to applicable corporate and securities regulations.',
    features: [
      'Separate legal entity with perpetual succession',
      'Limited liability for all shareholders',
      'Minimum seven members & three directors',
      'Wider share transferability & equity participation',
      'Capital-raising readiness subject to regulations',
      'Structured board governance & statutory compliance'
    ],
    eligibility: [
      'Minimum seven members (shareholders).',
      'Minimum three directors.',
      'At least one director must be resident in India for at least 182 days in the financial year (Section 149(3)).',
      'Proposed directors must be individuals aged 18+ years (not disqualified under the Companies Act) eligible for DIN and Class 3 DSC.',
      'Registered office address in India.'
    ],
    clientDocuments: [
      'PAN Card of all Directors & Subscribers',
      MCA_IDENTITY_PROOF_DOC,
      MCA_ADDRESS_PROOF_DOC,
      MCA_REGISTERED_OFFICE_DOC,
      MCA_CORPORATE_SUBSCRIBER_DOC,
      MCA_FOREIGN_SUBSIDIARY_DOC,
      'Proposed Company Names, Business Activity & Shareholding Details'
    ],
    whyUs: ['SPICe+ public company incorporation', 'MoA & AoA constitutional drafting', 'DSC & DIN allocation for directors', 'Post-incorporation statutory setup'],
  },
  'opc-registration': {
    overview: 'A One Person Company (OPC) is a type of company that can be incorporated by a single individual. Unlike a Sole Proprietorship, an OPC is a separate legal entity, which means the company and its owner are treated as different legal persons. It is suitable for individuals who want to run a business on their own while operating through a registered company under the Companies Act, 2013.',
    features: [
      'Single owner company',
      'Separate legal entity',
      'Limited liability of the member',
      'Perpetual succession',
      'Owned and managed by one person',
      'Incorporated under the Companies Act, 2013'
    ],
    eligibility: [
      'One natural person who is an Indian citizen (resident in India ≥ 120 days or NRI per 2021 Rules).',
      'One eligible nominee (Indian citizen) must be appointed at incorporation.',
      'A registered office address in India is required.'
    ],
    clientDocuments: [
      'PAN Card of Sole Director & Nominee',
      { ...MCA_IDENTITY_PROOF_DOC, name: 'Identity Proof of Sole Director & Nominee' },
      { ...MCA_ADDRESS_PROOF_DOC, name: 'Residential Address Proof of Sole Director & Nominee (≤ 2 Months Old)' },
      'Nominee Consent (Form INC-3) & Passport-size Photographs',
      MCA_REGISTERED_OFFICE_DOC
    ],
    whyUs: ['Complete MCA incorporation execution', 'Statutory nominee identification drafting', 'Director DIR-3 KYC compliance', 'Annual statutory filing roadmap'],
  },
  'section-8-company': {
    overview: 'A Section 8 Company is a company formed to promote charitable, educational, social, religious, environmental, sports, research, or similar non-profit objectives. Unlike a regular company, its profits cannot be distributed to its members and must be used only to achieve the company\'s objectives. It is registered under the Companies Act, 2013 and is commonly used by NGOs, charitable organisations, educational institutions, and social welfare organisations.',
    features: [
      'Non-profit company structure',
      'Separate legal entity',
      'Limited liability of members',
      'Perpetual succession',
      'Profits are used only for the company\'s objectives',
      'Registered under the Companies Act, 2013'
    ],
    eligibility: [
      'Minimum two Directors and two Members (no profit distribution to members).',
      'Formed for charitable, educational, social, environmental, or similar non-profit objects.',
      'A registered office address in India is required.',
      '12AB, 80G, CSR-1, NGO Darpan & FCRA are separate post-incorporation registrations.'
    ],
    clientDocuments: [
      'PAN Card of all Directors & Subscribers',
      MCA_IDENTITY_PROOF_DOC,
      MCA_ADDRESS_PROOF_DOC,
      'Passport-size Photographs, Mobile Number & Email ID',
      MCA_REGISTERED_OFFICE_DOC,
      {
        id: 'sec8-objects-financials',
        name: 'Non-Profit Objects & 3-Year Income/Expenditure Estimate',
        hasSubtypes: true,
        hint: 'Required for Section 8 Licence (INC-12 / SPICe+) — INC-14/15 prepared by our team:',
        subtypes: [
          'Detailed statement of charitable/non-profit objects',
          'Estimated annual income & expenditure for next 3 years',
          'Declaration of non-profit application (INC-14 & INC-15 prepared by team)'
        ]
      }
    ],
    whyUs: ['Section 8 statutory license procurement', '12A & 80G tax exemption structuring', 'FCRA eligibility advisory', 'Annual non-profit statutory audit retainers'],
  },
  'trust-registration': {
    overview: 'A Trust is a legal arrangement where a person (known as the Settlor) transfers property or assets to one or more Trustees, who manage them for the benefit of a person, family, community, or charitable purpose. The terms of the trust are set out in a Trust Deed. Trusts are commonly formed for charitable, religious, educational, or family purposes.',
    features: [
      'Created through a Trust Deed',
      'Managed by one or more Trustees',
      'Can hold property and other assets',
      'Suitable for charitable, religious, educational, and family purposes',
      'Clearly defines the powers and responsibilities of Trustees',
      'Legally recognised under the applicable law'
    ],
    eligibility: [
      'A Settlor and minimum two Trustees (varies by state public trust laws).',
      'Lawful charitable, religious, educational, or private trust objective with initial corpus.',
      'Governed by the Indian Trusts Act, 1882 (private) or applicable State Public Trust Act.',
      '12AB, 80G, CSR-1, NGO Darpan & FCRA are separate post-registration filings.'
    ],
    clientDocuments: [
      'PAN & Identity Proof of Settlor and Trustees',
      'Residential Address Proof of Settlor, Trustees & Two Witnesses',
      'Passport-size Photographs, Mobile Number & Email ID',
      {
        id: 'trust-premises-proof',
        name: 'Trust Registered Office Address Proof',
        hasSubtypes: true,
        groups: [
          {
            label: 'Settlor / Trustee Owned Premises',
            items: [
              'Property Ownership Deed / Municipal Tax Receipt in Settlor or Trustee’s name',
              'Recent Utility Bill (Electricity / Water)',
              'Signed Consent / NOC (where not settled as trust property)'
            ]
          },
          {
            label: 'Rented / Leased Premises',
            items: [
              'Valid Rent / Lease Agreement',
              'Owner Utility Bill & Signed NOC (where required)'
            ]
          },
          {
            label: 'Consent-Based / Shared Premises',
            items: [
              'Consent Letter from Premises Owner',
              'Supporting Utility Bill / Ownership Proof'
            ]
          }
        ]
      },
      {
        id: 'trust-deed-details',
        name: 'Trust Deed Details (Drafted by Our Team)',
        hasSubtypes: true,
        hint: 'Information required to draft the Trust Deed:',
        subtypes: [
          'Proposed trust name & charitable/private objectives',
          'Settlor, trustee & beneficiary particulars',
          'Initial corpus / trust property & management provisions'
        ]
      }
    ],
    whyUs: ['Fiduciary trust deed drafting by specialized counsel', 'Sub-registrar jurisdictional representation', '12A & 80G tax exemption filings', 'Multi-state charitable trust compliance'],
  },
  'society-registration': {
    overview: 'A Society is an association of people who come together to work towards a charitable, educational, cultural, scientific, literary, religious, sports, or social objective. It is commonly formed by NGOs, schools, colleges, clubs, Resident Welfare Associations (RWAs), and other non-profit organisations. Society registration gives the organisation legal recognition under the applicable law.',
    features: [
      'Formed by a group of individuals',
      'Managed by a governing body',
      'Suitable for non-profit organisations',
      'Separate legal identity for the registered society',
      'Can own property in its name',
      'Registered under the applicable law'
    ],
    eligibility: [
      'Minimum seven members under the Societies Registration Act, 1860 (varies by state Act).',
      'Lawful charitable, educational, cultural, scientific, or RWA non-profit objective.',
      'A registered office address and appointed governing body.',
      '12AB, 80G, CSR-1, NGO Darpan & FCRA are separate post-registration filings.'
    ],
    clientDocuments: [
      'PAN & Identity Proof of all Founding Members',
      'Passport-size Photographs, Mobile Number & Email ID',
      BUSINESS_PREMISES_DOC,
      {
        id: 'society-governance-info',
        name: 'Governing Body List & Society MoA/Rules (Drafted by Team)',
        hasSubtypes: true,
        hint: 'Required for Registrar of Societies filing:',
        subtypes: [
          'Proposed society name & non-profit objectives',
          'Governing body designations (President, Secretary, Treasurer) & consent affidavits',
          'Memorandum of Association & Rules and Regulations (prepared by our team)'
        ]
      }
    ],
    whyUs: ['Constitutional memorandum & rules drafting', 'Registrar of Societies statutory filing', 'Governing body compliance advisory', 'Annual list of governing body filings'],
  },
  'gst-registration': {
    overview: 'Goods and Services Tax (GST) is an indirect tax applicable to the supply of most goods and services in India. Businesses that meet the conditions prescribed under GST law are required to obtain GST registration. Once registered, the business receives a GST Identification Number (GSTIN), which is used for GST compliance and other business transactions.',
    features: [
      'GST Invoicing & Tax Collection',
      'Inter-State Trade & Pan-India Supply',
      'Claim Tax Credit on Purchases (ITC)',
      'Separate Registration Required Per State',
      'Sell on E-Commerce & Marketplaces'
    ],
    eligibility: [
      'Service Providers with annual aggregate turnover exceeding ₹20 Lakh (₹10 Lakh for Special Category States).',
      'Suppliers of Goods with annual aggregate turnover exceeding ₹40 Lakh (₹20 Lakh for Special Category States, subject to state opt-ins).',
      'E-commerce operators and taxable suppliers through e-commerce (subject to notified intra-state goods exemptions).',
      'Businesses applying for voluntary GST registration or undergoing Aadhaar authentication.'
    ],
    clientDocuments: [
      'PAN Card',
      'Aadhaar Card',
      'Passport-size Photograph',
      'Mobile Number & Email ID',
      'Business Address Proof',
      'Bank Account Details',
      'Business Constitution Details (Proprietorship, Partnership, LLP or Company)'
    ],
    clientDocumentsByConstitution: {
      'sole-proprietorship': {
        label: 'Sole Proprietorship (Individual)',
        documents: [
          { name: 'PAN Card of the Proprietor' },
          { name: 'Aadhaar Card of the Proprietor' },
          { name: 'Passport-size Photograph of the Proprietor' },
          {
            name: 'Proof of Principal Place of Business',
            hasSubtypes: true,
            hint: 'Any one of the following valid documents:',
            subtypes: [
              'Electricity Bill / Water Bill / Property Tax Receipt (Recent, < 2 months old)',
              'Rent Agreement / Lease Deed (If rented/leased premises)',
              'No Objection Certificate (NOC) from Property Owner',
              'Consent Letter from Property Owner (If premises owned by family member / relative)',
              'Municipal Khata Copy / Property Ownership Deed (If self-owned)'
            ]
          },
          { name: 'Bank Account Proof (Cancelled Cheque, Bank Statement, or First Page of Passbook)' }
        ]
      },
      'partnership-firm': {
        label: 'Partnership Firm',
        documents: [
          { name: 'PAN Card of the Partnership Firm' },
          { name: 'Partnership Deed (Registered or Notarized)' },
          { name: 'PAN Card & Aadhaar Card of all Partners' },
          { name: 'Passport-size Photographs of all Partners & Authorized Signatory' },
          { name: 'Letter of Authorization / Resolution in favor of Authorized Signatory' },
          {
            name: 'Proof of Principal Place of Business',
            hasSubtypes: true,
            hint: 'Any one of the following valid documents:',
            subtypes: [
              'Electricity Bill / Utility Bill (< 2 months old)',
              'Rent Agreement / Lease Deed executed in the name of the Firm or Partner',
              'No Objection Certificate (NOC) from Property Owner',
              'Property Ownership Proof / Municipal Tax Receipt (If property is owned)'
            ]
          },
          { name: 'Bank Account Proof of Firm (Cancelled Cheque or Bank Statement showing Firm Name)' }
        ]
      },
      'llp': {
        label: 'Limited Liability Partnership (LLP)',
        documents: [
          { name: 'PAN Card of the LLP' },
          { name: 'Certificate of Incorporation (CoI) issued by MCA' },
          { name: 'LLP Agreement (Executed & Approved)' },
          { name: 'PAN & Aadhaar Cards of Designated Partners' },
          { name: 'Passport-size Photographs of Designated Partners & Authorized Signatory' },
          { name: 'Board Resolution / Power of Attorney for Designated Partner' },
          {
            name: 'Proof of Principal Place of Business',
            hasSubtypes: true,
            hint: 'Any one of the following valid documents:',
            subtypes: [
              'Recent Utility Bill (Electricity, Water, Gas < 2 months old)',
              'Rent / Lease Agreement executed in the legal name of the LLP',
              'No Objection Certificate (NOC) from Property Owner in favor of the LLP'
            ]
          },
          { name: 'Bank Account Proof of LLP (Cancelled Cheque or Bank Statement in LLP Name)' }
        ]
      },
      'private-limited-company': {
        label: 'Private Limited Company / OPC / Public Ltd',
        documents: [
          { name: 'PAN Card of the Company' },
          { name: 'Certificate of Incorporation (CoI) issued by MCA' },
          { name: 'Memorandum of Association (MoA) & Articles of Association (AoA)' },
          { name: 'PAN & Aadhaar Cards of all Directors' },
          { name: 'Passport-size Photographs of Directors & Authorized Signatory' },
          { name: 'Board Resolution authorizing Signatory with Digital Signature (DSC)' },
          {
            name: 'Proof of Principal Place of Business',
            hasSubtypes: true,
            hint: 'Any one of the following valid documents:',
            subtypes: [
              'Recent Utility Bill (Electricity, Water, Municipal Receipt < 2 months old)',
              'Rent / Lease Agreement executed in the Company’s legal name',
              'No Objection Certificate (NOC) from Property Owner for commercial operations',
              'Ownership Title Deed / Municipal Tax Receipt (If property is owned by the Company)'
            ]
          },
          { name: 'Bank Account Proof of Company (Rule 10A: within 30 days of grant or before GSTR-1)' }
        ]
      },
      'huf': {
        label: 'Hindu Undivided Family (HUF)',
        documents: [
          { name: 'PAN Card of the HUF' },
          { name: 'PAN Card, Aadhaar Card & Photograph of the Karta' },
          BUSINESS_PREMISES_DOC,
          { name: 'Bank Account Proof of HUF (Rule 10A: within 30 days of grant or before GSTR-1)' }
        ]
      },
      'trust-society-sec8': {
        label: 'Trust / Society / Section 8 Company',
        documents: [
          { name: 'PAN Card of the Trust / Society / Section 8 Company' },
          { name: 'Registration Certificate (Trust Deed / Society Cert / CoI & Sec 8 Licence)' },
          { name: 'PAN, Aadhaar & Photographs of Trustees / Managing Committee / Directors' },
          { name: 'Resolution / Authorisation Letter for Authorised Signatory' },
          BUSINESS_PREMISES_DOC,
          { name: 'Bank Account Proof (Rule 10A: within 30 days of grant or before GSTR-1)' }
        ]
      }
    },
    whyUs: ['Aadhaar verification and officer representation', 'Pan-India multi-jurisdictional filings', 'Principal Place of Business structuring', 'Ongoing monthly & quarterly return retainers'],
  },
  'gst-amendment': {
    overview: 'If there is any change in your GST registration details, such as your business name, address, mobile number, email ID, authorised signatory, or other registration details, the information should be updated on the GST portal. A GST Amendment helps keep your registration details accurate and up to date.',
    features: [
      'Update GST registration details',
      'Add or update business locations',
      'Change authorised signatory',
      'Update contact details',
      'Online amendment process',
      'Helps maintain accurate GST records'
    ],
    eligibility: [
      'Applicant must hold an active GSTIN (registered person under the CGST/SGST Act).',
      'Mandatory under Rule 19 within 15 days of any change in registration particulars (trade name, principal/additional place of business, authorised signatory, partners/directors, or contact details).',
      'Core field amendments (trade name, principal place, partners/directors) require tax officer approval; non-core fields (email, mobile, bank details) auto-update on portal.'
    ],
    clientDocuments: [
      'Active GSTIN & Existing Registration Certificate',
      {
        id: 'gst-amendment-type',
        name: 'Supporting Proof for Amendment Type',
        hasSubtypes: true,
        groups: [
          {
            label: 'Core Field Amendment (REG-14 — Officer Approval)',
            items: [
              'Change in Legal Name: Amended PAN / CoI / Partnership Deed',
              'Principal / Additional Place of Business: New Premises Ownership/Rent + NOC',
              'Addition/Deletion of Partners or Directors: Resolution & KYC'
            ]
          },
          {
            label: 'Non-Core Field Amendment (Auto-Approved)',
            items: [
              'Authorised Signatory / Bank Account / Contact / HSN-SAC updates'
            ]
          }
        ]
      },
      'Authorisation Letter / Board Resolution (where signatory changes)'
    ],
    whyUs: ['Rapid jurisdictional amendment filings', 'Pre-cancellation liability audits', 'Final GSTR-10 statutory return filing', 'Authority notice representation'],
  },
  'pan-tan-tds-services': {
    overview: 'A Permanent Account Number (PAN) is a 10-digit alphanumeric identifier issued by the Income Tax Department under Section 139A. A Tax Deduction and Collection Account Number (TAN) is a 10-digit identifier required under Section 203A by persons and businesses liable to deduct or collect tax at source.',
    features: [
      'PAN allotment & correction (Form 49A / 49AA)',
      'PAN for individuals, entities & foreign nationals',
      'Lifetime PAN validity across India',
      'TAN allotment & correction (Form 49B)',
      'Required for employers & tax deductors',
      'End-to-end NSDL / UTIITSL filing support'
    ],
    sectionsByTab: {
      pan: {
        label: 'PAN Registration (Form 49A / 49AA)',
        eligibility: [
          'Mandatory under Section 139A of the Income-tax Act, 1961 for persons with taxable income, businesses/professions with turnover exceeding ₹5 lakh, and entities entering specified financial transactions.',
          'Available to individuals, HUFs, partnership firms, LLPs, companies, trusts, societies, and foreign nationals/entities with Indian tax or investment obligations.',
          'Form 49A applies to Indian citizens and Indian-registered entities; Form 49AA applies to foreign citizens and foreign entities.',
          'Holding more than one PAN is prohibited and attracts penalty under Section 272B.'
        ],
        clientDocuments: [
          {
            id: 'pan-id-address',
            name: 'Identity, Address & Date of Birth Proof (Any One)',
            hasSubtypes: true,
            groups: [
              {
                label: 'Indian Individuals / HUFs (Form 49A)',
                items: ['Aadhaar Card, Passport, Voter ID, or Driving Licence']
              },
              {
                label: 'Indian Companies / LLPs / Firms / Trusts (Form 49A)',
                items: ['Certificate of Incorporation, LLP Registration, Partnership Deed, or Trust Deed']
              },
              {
                label: 'Foreign Citizens / Foreign Entities (Form 49AA)',
                items: ['Passport / OCI Card / Apostilled or Consularised Foreign Registration & Address Proof']
              }
            ]
          },
          'Two Passport-size Photographs (for Individual / HUF PAN)',
          'Mobile Number & Email ID'
        ]
      },
      tan: {
        label: 'TAN Registration (Form 49B)',
        eligibility: [
          'Mandatory under Section 203A of the Income-tax Act, 1961 for any person or entity liable to deduct tax at source (TDS) or collect tax at source (TCS).',
          'Required by employers paying taxable salaries and businesses making specified payments (rent, contractor, professional fees, commission) above statutory thresholds.',
          'Not required for individuals/HUFs deducting TDS solely on property purchase (Sec 194-IA), rent ≥ ₹50,000/month (Sec 194-IB), or specified personal payments (Sec 194M), where PAN is used.',
          'Applicant must already hold a valid PAN before applying for TAN.'
        ],
        clientDocuments: [
          'Valid PAN Card of the Applicant / Entity (mandatory prerequisite for Form 49B)',
          {
            id: 'tan-entity-proof',
            name: 'Business / Entity Registration Proof (If Applicable)',
            hasSubtypes: true,
            hint: 'Required for non-individual deductors:',
            subtypes: [
              'Certificate of Incorporation / LLP Registration / Partnership Deed / Trust Deed',
              'Proprietorship Business Proof (GST / Shops & Establishments / Udyam, if applicable)'
            ]
          },
          'Registered Office / Business Address & Authorised Signatory Details',
          'Mobile Number & Email ID'
        ]
      }
    },
    whyUs: ['PAN Form 49A / 49AA filing', 'TAN Form 49B allotment', 'Name & detail correction applications', 'Entity & NRI documentation support'],
  },
  'professional-tax': {
    overview: 'Professional Tax is a tax levied by certain State Governments on professions, trades, employment, and businesses. The requirement to obtain Professional Tax registration depends on the laws of the respective state. Employers and, in some states, professionals and businesses may be required to register and comply with the applicable provisions.',
    features: [
      'State-specific registration',
      'Applicable in notified states',
      'Online registration in many states',
      'Separate registration and enrolment where applicable',
      'Helps comply with state tax laws',
      'Applicable to eligible employers and businesses'
    ],
    eligibility: [
      'Applicable only in states/UTs that levy Professional Tax under Article 276 of the Constitution (such as Maharashtra, Karnataka, West Bengal, Tamil Nadu, Gujarat, Telangana, and Andhra Pradesh).',
      'Employers paying salaries above the state-prescribed exemption threshold must obtain a PTRC (deduction/remittance) registration.',
      'Self-employed professionals, directors, partners, and businesses above state thresholds must obtain a PTEC (entity/individual) enrolment.',
      'Exemption thresholds, slab rates, and employee-count rules vary by state legislation; not applicable in non-levying states (e.g., Delhi, Haryana, UP).'
    ],
    clientDocuments: [
      'PAN Card & Aadhaar Card of Proprietor / Partners / Directors',
      'Business Registration Proof (CoI / Partnership Deed / Shops Act)',
      BUSINESS_PREMISES_DOC,
      {
        id: 'pt-enrolment-type',
        name: 'PTEC vs PTRC Information (State-Specific)',
        hasSubtypes: true,
        hint: 'Depending on whether enrolment is for entity/professionals (PTEC) or employers (PTRC):',
        subtypes: [
          'Employee Salary Register & Headcount (for Employer PTRC)',
          'Cancelled Cheque & Signatory Details (where required by state portal)'
        ]
      }
    ],
    whyUs: ['State-specific Employer & Employee PT Enrolment', 'Monthly salary deduction matrix setup', 'Statutory monthly & annual return filing', 'Multi-state enterprise compliance'],
  },

  'epf-registration': {
    overview: 'Employees’ Provident Fund (EPF) Registration enrols your establishment with the EPFO under the Code on Social Security, 2020 and the EPF Scheme, 2026. It enables compliant provident fund, pension (EPS), and deposit-linked insurance (EDLI) coverage for eligible employees, supported by structured monthly Electronic Challan-cum-Return (ECR) filings.',
    features: [
      'Mandatory at 20+ qualifying employees',
      '₹25,000/month statutory wage ceiling (Basic + DA)',
      '12% employer & 12% employee standard contribution (10% for notified classes)',
      'Voluntary coverage below 20 with majority employee consent',
      'Covers EPF, EPS pension & EDLI insurance benefits',
      'UAN linking & monthly ECR filing'
    ],
    eligibility: [
      'Establishments employing 20 or more qualifying employees (including relevant contractor workers), subject to statutory exclusions.',
      'Employees earning up to ₹25,000/month in statutory wages (Basic + DA), or existing EPF members regardless of pay rise.',
      'Establishments with fewer than 20 employees opting for voluntary coverage by employer and majority employee agreement.'
    ],
    clientDocuments: [
      'Entity PAN & Constitution Proof (CoI / Partnership Deed / Registration)',
      'Establishment Address Proof & Business Bank Evidence',
      'Authorised Signatory Identity, Authority & DSC (where required)',
      'Employee Roster, Joining Dates & Statutory Wage Records',
      'Employee Aadhaar & Existing UAN / Prior Membership Details'
    ],
    whyUs: ['EPFO establishment code & Shram Suvidha setup', 'Existing UAN linking & KYC verification', 'Monthly ECR & Form V compliance structuring', 'Contractor contribution & inspection readiness'],
  },
  'esic-registration': {
    overview: 'Employees’ State Insurance (ESI) Registration enrols your establishment and eligible employees with the ESIC under the Code on Social Security, 2020. It provides comprehensive medical care for insured employees and dependants alongside sickness, maternity, disablement, and employment-injury cash benefits, backed by monthly contribution and Form 2 compliance.',
    features: [
      'Mandatory at 10+ persons (1+ in notified hazardous occupations)',
      '₹21,000/month wage ceiling (₹25,000 for persons with disabilities)',
      '3.25% employer & 0.75% employee standard contribution',
      'Medical care for insured persons & eligible family members',
      'Sickness, maternity, disablement & injury cash benefits',
      'Monthly return filing'
    ],
    eligibility: [
      'Establishments employing 10 or more persons (excluding seasonal factories) in notified areas, or 1+ employee in notified hazardous occupations.',
      'Employees earning up to ₹21,000/month (₹25,000/month for eligible persons with disabilities).',
      'Establishments opting for voluntary coverage with employer and majority employee agreement, subject to ESIC notification.'
    ],
    clientDocuments: [
      'Entity PAN & Constitution / Establishment Registration Record',
      'Establishment Address Proof & Business Bank Account Evidence',
      'Authorised Signatory Details & Date of Commencement',
      'Employee Roster, Joining Dates, Wage & Contractor Records',
      'Employee Aadhaar, Existing Insurance Numbers & Family/Nominee Details'
    ],
    whyUs: ['ESIC employer code & territorial applicability review', 'Employee IP number mapping & validation', 'Monthly Form 2 & contribution calculation setup', 'Contractor & accident-reporting compliance advisory'],
  },
  'lin-registration': {
    overview: 'A Labour Identification Number (LIN) is a unique number issued through the Shram Suvidha Portal. It helps identify an establishment under various labour laws and simplifies communication and compliance with labour authorities.',
    features: [
      'Unified identifier on Shram Suvidha Portal',
      'Covers applicable Central Labour Laws',
      'Single login for establishment returns',
      'Simplifies inspection & compliance tracking'
    ],
    eligibility: [
      'Establishments covered under Central or State labour laws administered on the Ministry of Labour & Employment Shram Suvidha Portal (EPFO, ESIC, CLRA, BOCW, Inter-State Migrant Workmen).',
      'Mandatory prerequisite for unified Shram Suvidha registrations, consolidated annual labour return filings, and transparent inspection tracking.',
      'Applicant must hold a valid Business PAN and active physical establishment premises in India.'
    ],
    clientDocuments: [
      'Entity PAN & Constitution Proof (CoI / Partnership Deed / Registration)',
      BUSINESS_PREMISES_DOC,
      'Authorised Signatory Identity, PAN & Contact Details',
      'Existing Labour Registration Codes (EPF / ESIC / CLRA, if held)'
    ],
    whyUs: ['Unified Shram Suvidha allocation', 'Multi-law statutory mapping', 'Inspection readiness audits', 'Annual consolidated labour returns'],
  },
  'shops-establishments': {
    overview: 'Shops & Establishments Registration is required for shops, offices, restaurants, cafes, salons, clinics, warehouses, startups, and other commercial establishments, as prescribed under the applicable state law. It provides legal recognition to the business establishment and helps comply with state labour regulations.',
    features: [
      'Legal recognition of the establishment',
      'State-specific registration',
      'Applicable to commercial establishments',
      'Online registration in many states',
      'Helps comply with labour laws',
      'Required under the applicable state law'
    ],
    eligibility: [
      'Mandatory under the respective State Shops and Commercial Establishments Act for retail shops, offices, restaurants, clinics, warehouses, IT/ITES units, and commercial establishments.',
      'Application is typically required within 30 days of commencing business operations, even for sole proprietors without employees in many states (worker-count thresholds vary by state; e.g., Maharashtra exempts < 10 workers from full registration, requiring only Intimation).',
      'Each physical branch or outlet within a state/municipality generally requires its own establishment registration.'
    ],
    clientDocuments: [
      'PAN Card & Aadhaar Card of Proprietor / Authorised Signatory',
      BUSINESS_PREMISES_DOC,
      'Passport-size Photograph & Signboard Photo (where required by state)',
      'Employee Headcount, Commencement Date & Nature of Business Details'
    ],
    whyUs: ['Pan-India state municipal licensing', 'Commercial electricity & water tariff conversion advisory', 'Intimation of commencement filings', 'Renewal & amendment lifecycle management'],
  },
  'trade-licence': {
    overview: 'A Trade Licence is issued by the local Municipal Corporation or local authority to allow eligible businesses to carry on specific business activities within its jurisdiction. It is commonly required for businesses such as restaurants, salons, bakeries, retail shops, warehouses, clinics, and other businesses, depending on local municipal rules.',
    features: [
      'Issued by the local authority',
      'Applicable to specified businesses',
      'Location-specific licence',
      'Helps comply with municipal regulations',
      'Online application in many cities'
    ],
    eligibility: [
      'Mandatory under the applicable Municipal Corporation / Municipality Act for notified trades, retail outlets, restaurants, salons, clinics, warehouses, and manufacturing/storage units.',
      'Must be obtained prior to commencing commercial operations from premises located within the municipal jurisdiction.',
      'Premises must comply with local zoning/land-use norms; residential premises generally cannot obtain a Trade Licence unless permitted for notified household/professional trades.',
      'Exemptions apply to certain non-notified service offices or small trades depending on the city municipal bye-laws.'
    ],
    clientDocuments: [
      'PAN Card & Identity Proof of Applicant / Authorised Signatory',
      BUSINESS_PREMISES_DOC,
      'Passport-size Photograph & Premises Site Plan (where required)',
      {
        id: 'trade-licence-nocs',
        name: 'Activity-Specific NOCs (Conditional)',
        hasSubtypes: true,
        hint: 'Required only for notified trades or municipal categories:',
        subtypes: [
          'Property Tax Receipt / Occupancy Certificate',
          'Fire / Health / Pollution NOC (for food, medical, or hazardous trades)'
        ]
      }
    ],
    whyUs: ['Local municipal corporation liaising', 'Health & sanitation NOC integration', 'Zoning law compliance checks', 'Multi-outlet municipal licensing strategy'],
  },
  'clra-registration': {
    overview: 'Contract Labour Registration & Licensing (CLRA) covers principal employer establishment registration and contractor licensing under the Occupational Safety, Health and Working Conditions Code, 2020 and applicable Central or State rules. Confirming the appropriate government jurisdiction and worker threshold before engaging contract labour helps prevent statutory non-compliance.',
    features: [
      'Principal employer & contractor obligations assessed separately',
      '50+ contract worker threshold (subject to Sec 45 exclusions)',
      'Central vs State/UT appropriate-government mapping',
      'Single-state & multi-state contractor licence routes',
      'Work-order reporting & renewal tracking',
      'Transition alignment from legacy CLRA forms'
    ],
    eligibility: [
      'Select your applicable government and State/UT above to view tailored eligibility criteria.'
    ],
    clientDocuments: [
      'Select your applicable government and State/UT above to view required documents.'
    ],
    whyUs: ['Central & State sphere jurisdiction mapping', 'Principal employer & contractor filings', 'Security/bank guarantee advisory', 'Ongoing renewal & work-order compliance'],
  },
  'factory-licence': {
    overview: 'Industrial Factory Licence covers factory building plan approval, establishment registration, and operating licence under the Occupational Safety, Health and Working Conditions Code, 2020 and applicable State factory rules. Thresholds depend on manufacturing activity, use of power, worker strength, and the controlling state or central authority.',
    features: [
      '20+ workers (with power) or 40+ workers (without power) baseline',
      'Prior factory building & layout plan approval support',
      'Distinct establishment registration & operating licence',
      'State-specific threshold & hazardous-process checks',
      'Site inspection & scrutiny readiness support',
      'Licence amendments & timely renewal filings'
    ],
    eligibility: [
      'Select your applicable government and State/UT above to view tailored eligibility criteria.'
    ],
    clientDocuments: [
      'Select your applicable government and State/UT above to view required documents.'
    ],
    whyUs: ['Factory plan approval & layout vetting', 'State Factories Directorate filings', 'Inspection & safety compliance readiness', 'Capacity, power & occupier amendments'],
  },
  'trademark-registration': {
    overview: 'A Trademark is a unique brand name, logo, slogan, symbol, or tagline that helps customers identify your business or products. Trademark registration gives you the exclusive legal right to use your trademark and helps protect your brand from unauthorized use by others.',
    features: [
      'Protects your brand identity',
      'Exclusive rights over the registered trademark',
      'Can be renewed from time to time',
      'Applicable across India',
      'Helps protect against unauthorized use',
      'Registered under the Trade Marks Act, 1999'
    ],
    eligibility: [
      'Any person (individual, proprietorship, firm, LLP, company, trust, society, or joint applicant) claiming to be the proprietor of a trademark used or proposed to be used (Section 18, Trade Marks Act, 1999).',
      'Voluntary registration; however, registration is required for statutory infringement remedies (passing-off remains available for unregistered marks).',
      'Mark must be distinctive and capable of graphical representation, not descriptive, generic, or deceptive (Section 9 absolute grounds).',
      'Mark must not conflict with identical or deceptively similar earlier registered/pending marks in the relevant Nice class (Section 11 relative grounds).',
      '50% government fee concession applies to individuals, Startups (DPIIT-recognised), and Small Enterprises (valid Udyam certificate).'
    ],
    clientDocuments: [
      'PAN Card & Identity Proof of Applicant / Signatory',
      'Brand Name, Wordmark or Logo Asset (JPEG)',
      'Nature of Goods/Services (for Nice Class Selection)',
      {
        id: 'tm-conditional',
        name: 'Fee Concession & Prior Use Docs (Conditional)',
        hasSubtypes: true,
        groups: [
          {
            label: '50% Govt Fee Rebate (MSME / Startup)',
            items: ['Valid Udyam Registration or DPIIT Startup Certificate']
          },
          {
            label: 'Claiming Prior Use Date',
            items: ['User Affidavit + Supporting Invoices / Domain / Packaging Evidence']
          },
          {
            label: 'Prepared by Our Team',
            items: ['Form TM-48 (Power of Attorney) for e-filing']
          }
        ]
      }
    ],
    whyUs: ['Pre-filing trademark viability search', 'Class-wise classification advisory', 'Objection reply & hearing representation', 'Trademark watch & infringement advisory'],
  },
  'copyright-registration': {
    overview: 'Copyright protects original creative works such as books, music, software, photographs, videos, artwork, website content, and other creative content. Copyright registration serves as legal evidence of ownership and helps protect your work against unauthorized copying or use.',
    features: [
      'Protects original creative works',
      'Legal evidence of ownership',
      'Applicable to various creative works',
      'Registered under the Copyright Act, 1957',
      'Helps protect against unauthorized copying'
    ],
    eligibility: [
      'Original authors, creators, assignees, legal representatives, or businesses (individuals or entities) owning copyright in an original work under the Copyright Act, 1957.',
      'Voluntary registration (copyright subsists automatically upon creation), but registration provides prima facie legal evidence of ownership in enforcement proceedings.',
      'Eligible categories include original literary, dramatic, musical, artistic works, cinematograph films, sound recordings, and computer software.',
      'Only original expression is protected — ideas, procedures, methods of operation, or mathematical concepts are excluded.',
      'For artistic works used or capable of being used on goods, a Form TM-C clearance certificate from the Trade Marks Registry is mandatory.'
    ],
    clientDocuments: [
      'Identity & Address Proof of Applicant / Author',
      'Copy of the Original Work (or Source/Object Code Extract for Software)',
      {
        id: 'copyright-conditional',
        name: 'NOC & TM Search Certificate (Conditional)',
        hasSubtypes: true,
        hint: 'Required under specific categories (PoA prepared by our team):',
        subtypes: [
          'NOC from Author / Publisher / Employer (if applicant differs from author)',
          'Form TM-C Search Certificate (mandatory for artistic works used on goods)'
        ]
      }
    ],
    whyUs: ['Diary number allotment tracking', 'Work-specific class determination', 'Copyright Board hearing representation', 'NOC & deed of assignment drafting'],
  },
  'design-registration': {
    overview: 'A Design Registration protects the unique shape, pattern, configuration, or appearance of a product. It protects only the way a product looks and does not protect how the product works or functions. It is commonly used for products with a unique visual design.',
    features: [
      'Protects the visual appearance of a product',
      'Exclusive rights over the registered design',
      'Registered under the Designs Act, 2000',
      'Helps prevent unauthorized copying of the design',
      'Applicable to eligible industrial designs'
    ],
    eligibility: [
      'Any person (individual, proprietorship, firm, LLP, company, or legal representative) claiming to be the proprietor of a new or original industrial design (Section 5, Designs Act, 2000).',
      'Design must be new or original, not previously published in India or abroad prior to the filing/priority date (Section 4).',
      'Design must be significantly distinguishable from known designs or combinations of known designs and must not contain scandalous or obscene matter.',
      'Protects only visual features (shape, configuration, pattern, ornament, or composition of lines/colours) applied to an article — not functional, mechanical, or artistic-only works.',
      '50% government fee rebate applies to natural persons, Startups (DPIIT-recognised), and Small Entities (valid Udyam certificate).'
    ],
    clientDocuments: [
      'Identity & Address Proof of Applicant',
      'Representation Sheets (Drawings / Photos from All Perspectives)',
      'Product Details & Locarno Class Information',
      {
        id: 'design-conditional',
        name: 'Small Entity / Priority Docs (Conditional)',
        hasSubtypes: true,
        hint: 'Applicable if claiming fee rebate or convention priority (Form 21 PoA prepared by team):',
        subtypes: [
          'Udyam / DPIIT Startup Certificate (for reduced government fee)',
          'Certified Priority Document (if claiming foreign convention priority)'
        ]
      }
    ],
    whyUs: ['Representation before the Controller of Designs', 'Drawing & perspective view formatting', 'Design novelty & prior art searches', 'Infringement notice drafting'],
  },
  'patent-filing': {
    overview: 'A Patent protects a new invention or process that is novel, useful, and capable of industrial application. It gives the inventor exclusive rights over the invention for a limited period, subject to the provisions of the Patents Act, 1970. Patent registration helps protect eligible inventions from being made, used, or sold without permission.',
    features: [
      'Protects eligible inventions',
      'Exclusive rights over the patented invention',
      'Registered under the Patents Act, 1970',
      'Applicable to products and processes',
      'Helps protect intellectual property'
    ],
    eligibility: [
      'True and first inventor(s), their assignee(s), or legal representative(s) — including individuals, startups, companies, LLPs, and research institutions (Section 6, Patents Act, 1970).',
      'Invention must satisfy all three patentability criteria under Section 2(1)(j): novelty (not disclosed anywhere globally), inventive step (non-obvious), and industrial applicability.',
      'Must not fall under non-patentable subject matter under Sections 3 & 4 (such as abstract discoveries, business methods, algorithms per se, traditional knowledge, or atomic energy).',
      'Application must be filed before public disclosure/commercial use of the invention (subject to limited statutory grace periods).',
      'Reduced official fee slabs (80% concession) apply to natural persons, Startups (DPIIT-recognised), Small Entities (Udyam), and eligible educational institutions via Form 28.'
    ],
    clientDocuments: [
      'Identity & Address Proof of Applicant & Inventors',
      'Invention Disclosure (Technical Description, Claims & Prior Art)',
      'Technical Drawings or Flowcharts (if applicable)',
      {
        id: 'patent-conditional',
        name: 'Fee Rebate & Authorisation Docs (Conditional)',
        hasSubtypes: true,
        hint: 'Applicable for reduced fee slabs (Form 26 PoA & Forms 1/2/3/5 prepared by team):',
        subtypes: [
          'Form 28 with Udyam / DPIIT Startup / Educational Institution Proof',
          'Assignment Deed (if applicant differs from inventor)'
        ]
      }
    ],
    whyUs: ['Provisional & complete specification drafting', 'Global prior art searches', 'Patent cooperation treaty (PCT) filings', 'FER (First Examination Report) defense'],
  },
  'udyam-registration': {
    overview: 'Udyam Registration is the official registration for Micro, Small, and Medium Enterprises (MSMEs) in India. It helps eligible businesses obtain recognition as an MSME under the Ministry of Micro, Small and Medium Enterprises. Manufacturers, traders, and service providers can apply if they meet the prescribed eligibility criteria.',
    features: [
      'Official MSME registration',
      'Online registration process',
      'Issued by the Government of India',
      'Applicable to eligible businesses',
      'Permanent registration number',
      'Digital registration certificate'
    ],
    eligibility: [
      'Manufacturing, service, and eligible retail/wholesale trading enterprises across Proprietorships, Partnerships, LLPs, Companies, OPCs, HUFs, Societies, and Trusts.',
      'Voluntary registration under the MSMED Act, 2006 (mandatory in practice to avail MSME priority sector lending, tender/EMD exemptions, delayed-payment protection, and government subsidies).',
      UDYAM_THRESHOLDS_ITEM,
      'Enterprise must meet the above investment and turnover criteria, and provide a valid Business PAN along with the authorised signatory’s Aadhaar-linked mobile number.'
    ],
    eligibilityByConstitution: {
      'sole-proprietorship': [
        'Individual proprietor running a manufacturing, service, or eligible retail/wholesale trading enterprise.',
        'Voluntary registration under the MSMED Act, 2006 (required in practice for MSME priority lending, tender/EMD exemptions, and subsidies).',
        UDYAM_THRESHOLDS_ITEM,
        'Proprietor’s individual PAN and Aadhaar-linked mobile number are mandatory.'
      ],
      'partnership-firm': [
        'Registered or unregistered Partnership Firm engaged in manufacturing, service, or eligible retail/wholesale trading.',
        'Voluntary registration under the MSMED Act, 2006 (required in practice for MSME priority lending, tender/EMD exemptions, and subsidies).',
        UDYAM_THRESHOLDS_ITEM,
        'Partnership Firm’s separate PAN and the Managing Partner’s Aadhaar-linked mobile number are mandatory.'
      ],
      'llp': [
        'Limited Liability Partnership (LLP) incorporated under the LLP Act, 2008 engaged in manufacturing, service, or eligible retail/wholesale trading.',
        'Voluntary registration under the MSMED Act, 2006 (required in practice for MSME priority lending, tender/EMD exemptions, and subsidies).',
        UDYAM_THRESHOLDS_ITEM,
        'LLP’s entity PAN and a Designated Partner’s Aadhaar-linked mobile number are mandatory.'
      ],
      'private-limited-company': [
        'Private Limited, Public Limited, or One Person Company (OPC) incorporated under the Companies Act, 2013 engaged in manufacturing, service, or eligible trading.',
        'Voluntary registration under the MSMED Act, 2006 (required in practice for MSME priority lending, tender/EMD exemptions, and subsidies).',
        UDYAM_THRESHOLDS_ITEM,
        'Company’s separate PAN and an Authorised Director’s Aadhaar-linked mobile number are mandatory.'
      ],
      'huf': [
        'Hindu Undivided Family (HUF) engaged in manufacturing, service, or eligible retail/wholesale trading.',
        'Voluntary registration under the MSMED Act, 2006 (required in practice for MSME priority lending, tender/EMD exemptions, and subsidies).',
        UDYAM_THRESHOLDS_ITEM,
        'HUF’s separate PAN and the Karta’s Aadhaar-linked mobile number are mandatory.'
      ],
      'society-trust': [
        'Registered Society, Trust, or Co-operative Society engaged in eligible manufacturing, service, or retail/wholesale trading activities.',
        'Voluntary registration under the MSMED Act, 2006 (required in practice for MSME priority lending, tender/EMD exemptions, and subsidies).',
        UDYAM_THRESHOLDS_ITEM,
        'Entity’s PAN and an Authorised Signatory’s Aadhaar-linked mobile number are mandatory.'
      ]
    },
    clientDocumentsByConstitution: {
      'sole-proprietorship': {
        label: 'Sole Proprietorship',
        documents: [
          'Aadhaar Card (Mobile-Linked for OTP) of Proprietor',
          'Individual PAN Card of Proprietor (mandatory for Udyam API verification)',
          UDYAM_SELF_DECL_ITEM
        ]
      },
      'partnership-firm': {
        label: 'Partnership Firm',
        documents: [
          'Aadhaar Card (Mobile-Linked for OTP) of Managing Partner',
          'PAN Card of the Partnership Firm (mandatory for Udyam API verification)',
          'Partnership Deed & Partner Particulars (for entity details)',
          UDYAM_SELF_DECL_ITEM
        ]
      },
      'llp': {
        label: 'Limited Liability Partnership (LLP)',
        documents: [
          'Aadhaar Card (Mobile-Linked for OTP) of Designated Partner',
          'PAN Card of the LLP (mandatory for Udyam API verification)',
          'LLP Certificate of Incorporation / LLPIN Details',
          UDYAM_SELF_DECL_ITEM
        ]
      },
      'private-limited-company': {
        label: 'Private / Public Limited Company / OPC',
        documents: [
          'Aadhaar Card (Mobile-Linked for OTP) of Authorised Director',
          'PAN Card of the Company (mandatory for Udyam API verification)',
          'Certificate of Incorporation (CIN) Details',
          UDYAM_SELF_DECL_ITEM
        ]
      },
      'huf': {
        label: 'Hindu Undivided Family (HUF)',
        documents: [
          'Aadhaar Card (Mobile-Linked for OTP) of Karta',
          'PAN Card of the HUF (mandatory for Udyam API verification)',
          UDYAM_SELF_DECL_ITEM
        ]
      },
      'society-trust': {
        label: 'Society / Trust / Co-operative',
        documents: [
          'Aadhaar Card (Mobile-Linked for OTP) of Authorised Signatory',
          'PAN Card of the Society / Trust (mandatory for Udyam API verification)',
          'Registration Certificate / Trust Deed Details',
          UDYAM_SELF_DECL_ITEM
        ]
      }
    },
    whyUs: ['Aadhaar/PAN API integration', 'NIC code optimization for maximum scheme eligibility', 'Priority sector lending classification advisory', 'MSME Samadhaan delayed payment support'],
  },
  'gem-registration': {
    overview: 'The Government e-Marketplace (GeM) is an online platform where government departments and public sector organisations purchase goods and services. GeM Registration allows eligible businesses to list their products or services and participate in government procurement through the GeM portal.',
    features: [
      'Government e-procurement platform',
      'Sell goods and services to government buyers',
      'Online registration process',
      'Product and service listing',
      'Access to government procurement opportunities'
    ],
    eligibility: [
      'Any legally established Indian business entity (Proprietorship, Partnership, LLP, Company, OPC, Trust, Society, or Cooperative) selling goods or services.',
      'Voluntary seller onboarding; mandatory for suppliers intending to bid or sell directly to Central/State Government departments, PSUs, and autonomous bodies via GeM.',
      'Applicant must hold a valid Business PAN, active bank account, and Aadhaar-linked mobile of the primary authorised signatory.',
      'OEM Panel requires brand/trademark ownership or manufacturing capability; Resellers require valid brand authorisation from the OEM; QCI Vendor Assessment or Caution Money applies based on category/turnover.'
    ],
    clientDocuments: [
      'PAN Card & Aadhaar Card of Authorised Signatory',
      'Business Registration Proof (Udyam / CoI / Partnership Deed / GSTIN)',
      BANK_ACCOUNT_PROOF_DOC,
      {
        id: 'gem-conditional',
        name: 'OEM / Reseller & Assessment Docs (Conditional)',
        hasSubtypes: true,
        hint: 'Required depending on seller category on GeM:',
        subtypes: [
          'Trademark / Brand Ownership Proof (for OEM Panel)',
          'Brand Authorisation Letter (for Resellers)',
          'ITR / Financial Statements & Caution Money / QCI Vendor Assessment (where applicable)'
        ]
      }
    ],
    whyUs: ['OEM vs Reseller panel structuring', 'Direct purchase & L1 bidding advisory', 'Caution money & vendor assessment facilitation', 'Catalogue mapping and listing'],
  },
  'nsic-registration': {
    overview: 'National Small Industries Corporation (NSIC) Single Point Registration Scheme (SPRS) enlistment enables eligible Micro and Small Enterprises (MSEs) in manufacturing and services to participate in Central Government and CPSE tenders with Earnest Money Deposit (EMD) exemption and purchase preference, subject to applicable tender conditions.',
    features: [
      'Single Point Registration Scheme (SPRS) enlistment',
      'EMD exemption subject to tender conditions',
      'Purchase preference in government procurement',
      'Free issue of tender sets to enlisted MSEs',
      'Regular (2-year) & Provisional (1-year) tracks',
      'Dedicated renewal & amendment support'
    ],
    eligibility: [
      'Valid Udyam Registration strictly as a Micro or Small Enterprise (manufacturing or service).',
      'Operational premises with required machinery or service/testing setup.',
      'Regular Registration: At least one full financial year with audited financial statements.',
      'Provisional Registration: New MSEs that have commenced operations but not completed one year.'
    ],
    clientDocuments: [
      'Udyam Registration Certificate, PAN Card & GST Certificate',
      'Constitution Proof (MoA/AoA, Partnership Deed, or Proprietorship Proof)',
      {
        id: 'nsic-financials',
        name: 'Financial Statements (Regular vs Provisional)',
        hasSubtypes: true,
        groups: [
          {
            label: 'Regular Enlistment (≥ 1 Year Operations)',
            items: ['Audited Balance Sheets & P&L Statements (up to last 3 years)']
          },
          {
            label: 'Provisional Enlistment (< 1 Year Operations)',
            items: ['Provisional / Self-Certified Financial Statement & Commencement Proof']
          }
        ]
      },
      'List of Plant, Machinery & Testing Equipment (with Purchase Values)',
      BUSINESS_PREMISES_DOC,
      BANK_ACCOUNT_PROOF_DOC
    ],
    whyUs: ['Single Point Registration Scheme (SPRS) execution', 'Earnest Money Deposit (EMD) exemption advisory', 'Tender capacity assessment mapping', 'Inspection readiness support'],
  },
  'startup-india-recognition': {
    overview: 'Startup India is a flagship Government of India initiative. The Department for Promotion of Industry and Internal Trade (DPIIT) grants official recognition to eligible startups under this initiative. It recognises innovative businesses that meet the prescribed conditions and enables them to apply for various government schemes, incentives, and startup support programmes.',
    features: [
      'Official recognition by DPIIT under Startup India',
      'Online application process',
      'Recognition certificate',
      'Access to applicable startup support schemes',
      'Applicable to eligible startups'
    ],
    eligibility: [
      'Incorporated as a Private Limited Company, LLP, or Registered Partnership Firm (Sole Proprietorships & OPCs are excluded).',
      'Not older than 10 years from incorporation/registration date.',
      'Annual turnover not exceeding ₹100 Crore in any preceding financial year.',
      'Working towards innovation, development, or improvement with scalable business potential.'
    ],
    clientDocuments: [
      'Certificate of Incorporation / LLP / Partnership Registration & Entity PAN',
      'Authorised Representative Details & Director/Partner Particulars',
      {
        id: 'dpiit-innovation',
        name: 'Innovation & Scalability Proof (Pitch Deck / Website / Brief)',
        hasSubtypes: true,
        hint: 'Evidence of innovation, uniqueness, or employment/wealth generation:',
        subtypes: [
          'Pitch Deck, Website Link, or Product/Service Profile',
          'Trademark / Patent / Award / Incubation Details (if applicable)'
        ]
      }
    ],
    whyUs: ['Innovation & scalability pitch drafting', 'Form-1 statutory tax holiday application', 'Section 80-IAC tax holiday filing', 'Strategic IP fast-track advisory'],
  },
  'zed-certification': {
    overview: 'The MSME Sustainable (ZED) Certification Scheme by the Ministry of MSME helps Udyam-registered enterprises adopt Zero Defect quality systems and Zero Effect environmental practices across Bronze, Silver, and Gold tiers, supported by government fee subsidies and 3-year certification validity.',
    features: [
      'Bronze, Silver & Gold maturity tiers',
      'Structured quality & environmental assessment',
      'Government fee subsidies (50%–80% by MSME size)',
      '100% certification fee subsidy for Women-owned MSMEs',
      '3-year certificate validity',
      'End-to-end assessment & documentation support'
    ],
    eligibility: [
      'Valid Udyam Registration (Micro, Small, or Medium Enterprise).',
      'Manufacturing MSMEs (active Phase 1) and eligible service MSMEs covered under scheme rollout.',
      'Readiness to meet the assessment parameters for the chosen Bronze, Silver, or Gold tier.'
    ],
    clientDocuments: [
      'Udyam Registration Certificate',
      'Business PAN Card & GST Certificate',
      'Premises & Operational Process Details',
      {
        id: 'zed-conditional',
        name: 'Quality Certifications & Category Proofs (Conditional)',
        hasSubtypes: true,
        hint: 'Applicable if claiming ISO parameter credits or special-category subsidies:',
        subtypes: [
          'Valid ISO 9001 / ISO 14001 / ISO 45001 Certificates (if held)',
          'Women / SC-ST / NER / SFURTI Cluster Documentation (where claiming additional subsidy)'
        ]
      }
    ],
    whyUs: ['Quality management systems (QMS) mapping', 'Environmental compliance (EMS) structuring', 'ZED bronze/silver/gold tier progression', 'Subsidy linkage facilitation'],
  },
  'fssai-licence': {
    overview: 'If your business is involved in manufacturing, processing, storing, transporting, distributing, or selling food, you may need an FSSAI Registration or Licence. This includes restaurants, cloud kitchens, home kitchens, food stalls, tea shops, bakeries, grocery stores, food manufacturers, caterers, and food delivery businesses. The type of registration depends on the nature and scale of the business.',
    features: [
      'Issued by the Food Safety and Standards Authority of India (FSSAI)',
      'Applicable to eligible food businesses',
      'Online registration and licence process',
      'Registration or licence based on business size',
      'Food business licence number'
    ],
    sectionsByTab: {
      basic: {
        label: 'Basic Registration (Form A)',
        authorityLabel: 'FoSCoS Form A — Local Registering Authority (Designated Officer / FSO)',
        feeNote: '₹100 / year (valid 1–5 years).',
        eligibility: [
          'Petty Food Business Operators (FBOs) with annual aggregate turnover ≤ ₹12 lakh.',
          'Includes petty manufacturers, hawkers, home kitchens, small food stalls, tea shops, and small retailers.',
          'Production capacity must stay within petty thresholds (e.g., dairy ≤ 500 L/day, meat slaughtering ≤ 2 large / 10 small / 50 poultry birds per day).',
          'Not eligible for food importers, e-commerce platforms, or businesses operating across multiple states under one registration.'
        ],
        clientDocuments: [
          'Photo Identity Proof of Applicant (Aadhaar / Voter ID / PAN / Driving Licence)',
          'Passport-size Photograph of Applicant',
          BUSINESS_PREMISES_DOC,
          'Nature of Business & Food Category Declaration (Form A)'
        ]
      },
      state: {
        label: 'State Licence (Form B)',
        authorityLabel: 'FoSCoS Form B — State Licensing Authority',
        feeNote: '₹2,000 – ₹5,000 / year based on business category & capacity (valid 1–5 years).',
        eligibility: [
          'FBOs operating within a single State/UT with annual turnover > ₹12 lakh up to ₹50 crore.',
          'Also mandatory for FBOs exceeding Basic Registration capacity limits up to State ceilings (e.g., 501–50,000 L/day dairy) even if turnover is ≤ ₹12 lakh.',
          'Covers mid-sized restaurants, cloud kitchens, caterers, food transporters, cold storages, wholesalers, and state-level manufacturers/re-packers.',
          'Separate State Licence is required for each State/UT where food business premises are located.'
        ],
        clientDocuments: [
          'Photo Identity & Address Proof + Photographs of Proprietor / Partners / Directors',
          'Business Constitution Proof (CoI / Partnership Deed / LLP / Shops & Establishments)',
          BUSINESS_PREMISES_DOC,
          'List of Food Categories / Products & Signed Declaration Form B',
          'Food Safety Management System (FSMS) Plan & Recall Plan',
          {
            id: 'fssai-state-mfg',
            name: 'Manufacturing & Local NOC Docs (Conditional)',
            hasSubtypes: true,
            hint: 'Required only for manufacturers, processors, re-packers, or notified trades:',
            subtypes: [
              'Factory / Kitchen Layout Blueprint & Equipment/Machinery List (Manufacturers)',
              'NABL-Accredited Water Quality Analysis Report (Manufacturers / Processors)',
              'Municipality / Panchayat NOC (where applicable)'
            ]
          }
        ]
      },
      central: {
        label: 'Central Licence (Form B)',
        authorityLabel: 'FoSCoS Form B — Central Licensing Authority (FSSAI)',
        feeNote: '₹7,500 / year (valid 1–5 years).',
        eligibility: [
          'FBOs with annual turnover > ₹50 crore, OR exceeding State Licence capacity ceilings (e.g., > 50,000 L/day dairy).',
          'Mandatory for all food importers (regardless of turnover), e-commerce FBOs, and 100% Export Oriented Units (EOUs).',
          'Mandatory for Head Offices of FBOs operating in two or more States/UTs (in addition to respective State/Basic licences for each unit).',
          'Mandatory for catering/food units in Central Government premises, railways, airports, seaports, and defence establishments.'
        ],
        clientDocuments: [
          'Photo Identity & Address Proof + Photographs of Directors / Partners / Authorised Signatory',
          'Entity Constitution Proof (CoI / MoA-AoA / Partnership Deed / LLP Agreement)',
          BUSINESS_PREMISES_DOC,
          'List of Food Categories / Products & Signed Form B / Form IX Nomination',
          'Food Safety Management System (FSMS) Plan & Recall Plan',
          {
            id: 'fssai-central-conditional',
            name: 'Importer, Manufacturing & Authority NOC Docs (Conditional)',
            hasSubtypes: true,
            groups: [
              {
                label: 'Importers & Special Central Categories',
                items: [
                  'Import Export Code (IEC) Certificate (Mandatory for all food importers)',
                  'Ministry / DGFT / Airport / Port / Railway Authority NOC (where applicable)'
                ]
              },
              {
                label: 'Manufacturers / Processors / Re-Packers',
                items: [
                  'Factory Layout Blueprint & Equipment/Machinery List',
                  'NABL-Accredited Water Quality Analysis Report'
                ]
              }
            ]
          }
        ]
      }
    },
    whyUs: ['Basic, State & Central license categorization', 'FoSCoS portal application management', 'Food safety inspection preparation', 'Annual statutory return & renewal retainers'],
  },
  'drug-licence': {
    overview: 'A Drug Licence is required for businesses involved in the manufacture, sale, stock, distribution, or import of medicines and certain pharmaceutical products. The type of licence depends on the nature of the business and the applicable legal requirements.',
    features: [
      'Applicable to eligible pharmaceutical businesses',
      'Different licence categories',
      'Issued by the competent authority',
      'Online application in applicable cases',
      'Helps comply with drug laws'
    ],
    eligibility: [
      'Retail pharmacies, wholesale distributors, C&F agents, manufacturers, and importers dealing in drugs/medicines under the Drugs and Cosmetics Act, 1940 and Drugs Rules, 1945.',
      'Mandatory prior approval before stocking, selling, manufacturing, or distributing any scheduled or non-scheduled drugs.',
      'Retail (Form 20/21) requires a full-time Registered Pharmacist; Wholesale (Form 20B/21B) requires a Registered Pharmacist or a Competent Person with prescribed degree/experience.',
      'Premises must meet state-prescribed minimum floor area (typically 10 sq. m for retail or wholesale, 15 sq. m for combined) and cold-storage requirements for biologicals/vaccines.'
    ],
    clientDocuments: [
      'Entity PAN, Constitution Proof & Identity Proof of Directors / Partners / Proprietor',
      'Registered Pharmacist / Competent Person Qualification & Appointment Letter',
      {
        id: 'drug-premises-infra',
        name: 'Premises Blueprint, Area & Cold-Storage Proof',
        hasSubtypes: true,
        hint: 'Required by State Drug Controller / CDSCO:',
        subtypes: [
          'Ownership Deed or Registered Rent Agreement + Owner NOC',
          'Site Plan / Blueprint showing prescribed minimum floor area',
          'Refrigerator / Cold-Storage Purchase Invoice (for vaccines/biologicals)'
        ]
      }
    ],
    whyUs: ['State Drug Controller representation', 'Retail, wholesale & distribution licenses', 'Pharmacist compliance auditing', 'Annual drug license renewal tracking'],
  },
  'cosmetics-licence': {
    overview: 'A Cosmetics Licence is required for businesses involved in the manufacture of cosmetics in India. Businesses importing cosmetics into India must obtain the required approvals before selling them. The applicable approval depends on the nature of the business and the products involved.',
    features: [
      'Applicable to eligible cosmetic businesses',
      'Online application in applicable cases',
      'Issued by the competent authority',
      'Helps comply with cosmetic regulations',
      'Different approvals for manufacturing and import'
    ],
    eligibility: [
      'Mandatory under the Cosmetics Rules, 2020 before manufacturing cosmetics in India or importing cosmetic products into India.',
      'Manufacturing (Form COS-5 / COS-8) is granted by the State Licensing Authority and requires GMP-compliant premises and qualified technical staff (chemist/pharmacist/science graduate with prescribed experience).',
      'Import Registration (Form COS-1 / COS-2 via CDSCO SUGAM) is mandatory for Indian importers, authorised Indian agents, or Indian subsidiaries of foreign manufacturers.',
      'Purely domestic traders/resellers selling locally manufactured cosmetics with valid manufacturer licences do not require a separate manufacturing or import licence.'
    ],
    clientDocuments: [
      'Entity PAN, Constitution Proof & Authorised Signatory ID Proof',
      {
        id: 'cosmetics-route-docs',
        name: 'Manufacturing vs Import Dossier (Conditional)',
        hasSubtypes: true,
        groups: [
          {
            label: 'Manufacturing Licence (State Authority — Form COS-5 / COS-8)',
            items: [
              'Competent Technical Staff Qualification & Experience Proof',
              'GMP Premises Blueprint, Machinery List & Product Formulation'
            ]
          },
          {
            label: 'Import Registration (CDSCO SUGAM — Form COS-1 / COS-2)',
            items: [
              'Power of Attorney from Overseas Manufacturer & Free Sale Certificate',
              'Ingredient List, Label Artwork & Non-Animal Testing Declaration'
            ]
          }
        ]
      }
    ],
    whyUs: ['CDSCO & State Drug Controller filing', 'GMP manufacturing facility compliance', 'Cosmetic formulation dossier auditing', 'Product label statutory compliance'],
  },
  'legal-metrology': {
    overview: 'Legal Metrology regulates weights, measuring instruments, and packaged goods to ensure fair trade and accurate measurements. Businesses dealing with weighing machines, measuring instruments, or specified packaged commodities may be required to obtain registration or a licence under the applicable law.',
    features: [
      'Applicable to eligible businesses',
      'Covers weights and measures',
      'Covers specified packaged goods',
      'Helps comply with Legal Metrology laws',
      'Online application in applicable cases'
    ],
    eligibility: [
      'Mandatory under the Legal Metrology Act, 2009 and Packaged Commodities Rules, 2011 for manufacturers, packers, and importers of pre-packaged commodities (Rule 27 registration).',
      'Mandatory state licensing for manufacturers, dealers, and repairers of weighing and measuring instruments, plus model approval for specified instruments.',
      'Packaged commodities must carry mandatory MRP, net quantity, month/year of manufacture/import, and consumer care declarations.',
      'Exemptions apply to specified industrial/institutional packages (> 25 kg/L except cement & fertiliser), fast food items packed for immediate consumption, and scheduled drugs.'
    ],
    clientDocuments: [
      'Entity PAN, Constitution Proof & Signatory Identity Proof',
      BUSINESS_PREMISES_DOC,
      'List of Pre-Packaged Commodities / Weighing Instruments & Label Artwork',
      'Import Export Code (IEC — Conditional for Importers under Rule 27)'
    ],
    whyUs: ['Packer & importer statutory registration', 'Model approval application management', 'Product label statutory declaration review', 'Weights & measures inspection defense'],
  },
  'fire-noc': {
    overview: 'A Fire No Objection Certificate (Fire NOC) is issued after verifying that a building complies with the prescribed fire safety requirements. It is required for eligible commercial, industrial, institutional, and other buildings covered under the applicable fire safety laws.',
    features: [
      'Issued by the Fire Department',
      'Fire safety compliance',
      'Applicable to eligible buildings',
      'Inspection-based approval',
      'Online application in applicable areas'
    ],
    eligibility: [
      'Mandatory under respective State Fire Services Acts and the National Building Code (NBC) for covered commercial, industrial, institutional, hospital, hotel, warehouse, and high-rise buildings.',
      'Applicability triggers depend on state-specific height (commonly ≥ 15 m for residential/commercial or ≥ 9–12 m for assembly/institutional) and floor-area/occupancy thresholds.',
      'Provisional Fire NOC is required prior to building plan approval/construction, and Final Fire NOC is required before occupancy/operations following physical inspection.',
      'Low-risk single-storey small shops/offices below state thresholds are generally exempt.'
    ],
    clientDocuments: [
      'Applicant Identity Proof & Business Details',
      'Property Ownership / Lease Proof',
      'Sanctioned Building Plan & Fire-Fighting Layout Drawing',
      'Fire Safety Equipment Installation Certificate (where required by state)'
    ],
    whyUs: ['Comprehensive fire safety architecture check', 'State Fire Department application filing', 'Inspection & testing representation', 'Annual Fire NOC statutory renewal'],
  },
  'pollution-control': {
    overview: 'Certain businesses may require approval from the State Pollution Control Board (SPCB) before starting or operating their activities. Depending on the type of business, this may include Consent to Establish (CTE) and Consent to Operate (CTO) under the applicable environmental laws.',
    features: [
      'Issued by the State Pollution Control Board',
      'Applicable to eligible industries',
      'Consent to Establish (CTE)',
      'Consent to Operate (CTO)',
      'Helps comply with environmental laws'
    ],
    eligibility: [
      'Mandatory under the Water (Prevention and Control of Pollution) Act, 1974 and Air Act, 1981 for industrial units, hospitals, hotels, and projects classified under Red, Orange, or Green categories by CPCB/SPCB.',
      'Consent to Establish (CTE) must be obtained prior to commencing construction or machinery installation; Consent to Operate (CTO) is required before starting commercial production.',
      'White category non-polluting industries are exempt from obtaining CTE/CTO and only require online intimation to the SPCB.',
      'Hazardous, bio-medical, e-waste, or plastic waste generators may require separate Waste Management Authorisations.'
    ],
    clientDocuments: [
      'Entity PAN, Constitution Proof & CA Certificate of Capital Investment',
      BUSINESS_PREMISES_DOC,
      'Site / Factory Layout Plan & Land Use / Industrial Allotment Proof',
      'Manufacturing Process Flow, Water/Effluent & Air Emission Details'
    ],
    whyUs: ['CTE & CTO statutory filings', 'Environmental engineering documentation', 'Effluent treatment plant (ETP) compliance', 'Annual environmental audit reports'],
  },
  'iec-registration': {
    overview: 'An Import Export Code (IEC) is a unique identification number issued by the Director General of Foreign Trade (DGFT). It is generally required for businesses that import goods into India or export goods or services from India.',
    features: [
      'Issued by DGFT',
      'Required for eligible importers and exporters',
      'Online registration process',
      'Permanent registration number',
      'Valid across India'
    ],
    eligibility: [
      'Any individual or business entity (Proprietorship, Partnership, LLP, Company, OPC, Trust, or Society) intending to import or export goods or specified services.',
      'Mandatory under Section 7 of the Foreign Trade (Development & Regulation) Act, 1992 before undertaking any import or export transaction.',
      'A single PAN-linked 10-digit IEC is valid across all branches and ports in India; an entity cannot hold more than one IEC.',
      'Annual online confirmation/updation on the DGFT portal between April and June every year is mandatory to keep the IEC active.'
    ],
    clientDocuments: [
      'Entity / Applicant PAN Card',
      'Aadhaar Card or Class 3 DSC (for e-Sign / authentication)',
      BUSINESS_PREMISES_DOC,
      BANK_ACCOUNT_PROOF_DOC
    ],
    whyUs: ['Instant DGFT portal allocation', 'Authorized Dealer (AD) code integration', 'Pan-India customs port mapping', 'Annual DGFT IEC statutory update'],
  },
  'dgft-authorizations': {
    overview: 'DGFT Authorizations are approvals issued by the Director General of Foreign Trade (DGFT) for businesses engaged in international trade. Depending on the business activity, different authorizations may be required under the Foreign Trade Policy.',
    features: [
      'Issued by DGFT',
      'Applicable to eligible importers and exporters',
      'Online application process',
      'Different authorizations for different business needs'
    ],
    eligibility: [
      'Applicant must hold an active DGFT Import Export Code (IEC) and valid RCMC (where claiming FTP scheme benefits or duty exemptions).',
      'Applicable to eligible manufacturer-exporters, merchant-exporters (with supporting manufacturer), and service exporters under Foreign Trade Policy 2023.',
      'Advance Authorisation / DFIA: Requires valid SION or self-declared norms and positive value addition for duty-free input imports.',
      'EPCG: Permits duty-free import of capital goods subject to fulfilling Export Obligation (typically 6× duty saved over 6 years); Restricted/SCOMET items require prior inter-ministerial clearance.'
    ],
    clientDocuments: [
      'Active IEC, RCMC & Business PAN / GSTIN',
      'DSC of Authorised Signatory (for DGFT Portal)',
      {
        id: 'dgft-scheme-docs',
        name: 'Scheme-Specific Authorizations & Certificates (Conditional)',
        hasSubtypes: true,
        hint: 'Required depending on the DGFT scheme (Advance Auth / EPCG / DFIA):',
        subtypes: [
          'SION / Bill of Materials (BOM) & Past Export Performance (Advance Auth)',
          'Chartered Engineer Certificate & Capital Goods Proforma Invoice (EPCG)',
          'Shipping Bills, e-BRCs & CA Certificate (for EODC / Redemption)'
        ]
      }
    ],
    whyUs: ['Export incentive eligibility auditing', 'Advance Authorization & EPCG filings', 'Export obligation redemption (EODC)', 'DGFT dispute representation'],
  },
  'rcmc-registration': {
    overview: 'A Registration-Cum-Membership Certificate (RCMC) under Foreign Trade Policy (FTP) 2023 establishes an exporter’s registration with the relevant Export Promotion Council, Commodity Board, or FIEO. Processed digitally via the DGFT e-RCMC portal, it is valid for 5 financial years and supports restricted-item authorizations and council-backed export benefits.',
    features: [
      'Digital filing via DGFT e-RCMC portal (Form ANF 2C)',
      'Valid for 5 financial years (1 Apr to 31 Mar)',
      'Required for specific FTP authorizations & schemes',
      'Covers Manufacturer, Merchant & Service Exporters',
      'Exempt for post-export RoDTEP & RoSCTL claims',
      'Council identification & renewal support'
    ],
    eligibility: [
      'Active Importer-Exporter Code (IEC) with an updated DGFT profile.',
      'Manufacturer Exporters, Merchant Exporters, Service Exporters, or Multi-Product Exporters.',
      'Applicable where required under FTP 2023 (not mandatory for RoDTEP, RoSCTL, or Duty Drawback).'
    ],
    clientDocuments: [
      'Active IEC, Business PAN & GST Certificate',
      'Constitution Proof (MoA/AoA, Partnership Deed, or Proprietorship Proof)',
      BANK_ACCOUNT_PROOF_DOC,
      {
        id: 'rcmc-conditional',
        name: 'Exporter Category & Turnover Proofs (Conditional)',
        hasSubtypes: true,
        hint: 'Additional documents based on exporter category and chosen council:',
        subtypes: [
          'Udyam / IEM / Factory Licence (for Manufacturer Exporter status)',
          'CA-Certified Export Turnover Statement (for turnover-slabbed councils)',
          'Board Resolution / Authority Letter (if signatory differs from IEC)'
        ]
      }
    ],
    whyUs: ['Commodity-specific council identification', 'Export Promotion Council filing', 'Market access initiative eligibility', 'Annual RCMC membership renewal'],
  },
  'ad-code': {
    overview: 'An Authorised Dealer (AD) Code links your business bank account with Customs for export transactions. It is generally required for exporters to complete customs formalities and receive export proceeds through the designated bank.',
    features: [
      'Linked with the authorised bank',
      'Required for eligible exporters',
      'Used for customs processes',
      'Port-specific registration'
    ],
    eligibility: [
      'Applicant must hold an active DGFT Import Export Code (IEC) and a valid ICEGATE registration.',
      'Mandatory for exporters clearing goods through Indian Customs EDI ports and receiving duty drawback, IGST refunds, or RoDTEP/RoSCTL credits directly into their bank account.',
      'Must maintain an active export-enabled current account with an RBI-authorised AD Category-I bank.',
      'AD Code must be registered port-wise on ICEGATE for each customs port from which exports are filed.'
    ],
    clientDocuments: [
      'Active IEC, Business PAN & GST Registration Certificate',
      'AD Code Letter from Authorised Bank (in prescribed Customs format)',
      'ICEGATE Login Credentials & Class 3 DSC',
      'Cancelled Cheque of Export Current Account'
    ],
    whyUs: ['Bank AD code letter coordination', 'ICEGATE customs port registration', 'Multi-port EDI linking', 'Drawback account verification'],
  },
  'icegate-registration': {
    overview: 'ICEGATE is the online portal of Indian Customs for electronic filing and customs-related services. Businesses engaged in import or export can register on ICEGATE to access various customs services online.',
    features: [
      'Indian Customs online portal',
      'Electronic customs services',
      'Online registration',
      'Access to customs filings'
    ],
    eligibility: [
      'Applicant must hold an active DGFT Import Export Code (IEC) (for importers/exporters) or valid CBIC/Customs licence (for customs brokers, shipping lines, and logistics operators).',
      'Mandatory for filing electronic Bills of Entry, Shipping Bills, IGST refund claims, and AD Code registration on Indian Customs EDI.',
      'Requires a valid Class 3 Digital Signature Certificate (Signing + Encryption) linked to the authorised signatory PAN.'
    ],
    clientDocuments: [
      'Active IEC, Business PAN & GST Certificate',
      'Class 3 DSC (Signing + Encryption) & Signatory Aadhaar/PAN',
      'Board Resolution / Authorisation Letter (for Companies / LLPs / Firms)'
    ],
    whyUs: ['Complete ICEGATE user registration', 'DSC authentication linking', 'Customs broker integration advisory', 'Real-time customs clearance tracking'],
  },
  'dsc-registration': {
    overview: 'A Digital Signature Certificate (DSC) is a secure digital signature used to sign electronic documents and forms. It is commonly required for filings with the Ministry of Corporate Affairs (MCA), Income Tax Department, GST portal, and other government authorities.',
    features: [
      'Secure digital signature',
      'Used for online government filings',
      'Legally valid electronic signature',
      'Issued by licensed Certifying Authorities'
    ],
    eligibility: [
      'Any Indian resident individual, foreign national, company director, partner, or authorised signatory required to sign electronic filings under the Information Technology Act, 2000.',
      'Class 3 DSC is mandatory for MCA (SPICe+, DIR-3, AOC-4, MGT-7), GST (companies/LLPs), Income Tax (tax audit/corporate ITR), DGFT, e-Tendering, and ICEGATE portals.',
      'Applicant must complete Aadhaar/PAN eKYC and mandatory video verification per Controller of Certifying Authorities (CCA) guidelines.',
      'Organisational / DGFT DSCs require authorisation from the entity and valid organisation registration proof.'
    ],
    clientDocuments: [
      'PAN Card & Aadhaar Card (for Paperless eKYC)',
      'Passport-size Photograph, Mobile Number & Email ID',
      'Short Video Verification (mandatory per CCA guidelines)',
      'Organisation Letter / GST / CoI (Conditional for Organisational or DGFT DSC)'
    ],
    whyUs: ['Encrypted Class 3 DSC token issuance', '1-year and 2-year statutory validity', 'Aadhaar / PAN paperless verification', 'Express secure token delivery'],
  },
  'din-registration': {
    overview: 'A Director Identification Number (DIN) is a unique identification number allotted by the Ministry of Corporate Affairs (MCA) to an individual who wishes to become a director of a company. A valid DIN is mandatory before a person can be appointed as a director.',
    features: [
      'Unique identification number',
      'Issued by MCA',
      'Mandatory for company directors',
      'Lifetime validity'
    ],
    eligibility: [
      'Natural persons (minimum 18 years old) eligible to be appointed as a director under Section 152 & 164 of the Companies Act, 2013 (not disqualified or declared insolvent).',
      'Mandatory before appointment as director in any existing or new Indian company; one individual can hold only one DIN (holding multiple DINs is prohibited under Section 155).',
      'Allotted integratedly via SPICe+ at company incorporation (up to 3 new directors) or via Form DIR-3 with existing company board resolution.',
      'Annual DIR-3 KYC / DIR-3 KYC Web filing is mandatory to prevent DIN deactivation and ₹5,000 late fee.'
    ],
    clientDocuments: [
      'PAN Card (or Passport mandatory for Foreign Nationals)',
      MCA_IDENTITY_PROOF_DOC,
      MCA_ADDRESS_PROOF_DOC,
      'Passport-size Photograph, Mobile Number & Email ID',
      'Board Resolution of Existing Company (Conditional for standalone Form DIR-3)'
    ],
    whyUs: ['SPICe+ integrated DIN allotment', 'Standalone DIR-3 application filing', 'Deactivated DIN regularisation', 'DIR-3 KYC annual maintenance'],
  },
  'mca-kyc': {
    overview: 'DIR-3 KYC is the annual KYC process for individuals holding a Director Identification Number (DIN). Eligible directors are required to complete the KYC filing within the prescribed time to keep their DIN active.',
    features: [
      'Annual KYC filing',
      'Applicable to DIN holders',
      'Online filing process',
      'Helps keep DIN active'
    ],
    eligibility: [
      'Mandatory under Rule 12A of the Companies (Appointment and Qualification of Directors) Rules, 2014 for every individual holding an approved DIN as on 31 March of the financial year.',
      'Applies to both active and disqualified/non-director DIN holders until DIN is formally surrendered.',
      'Annual filing is due by 30 September each year (e-Form DIR-3 KYC for first-time/updated details; DIR-3 KYC Web when no personal details changed).',
      'Non-filing deactivates the DIN ("Deactivated due to non-filing of DIR-3 KYC") and attracts a mandatory ₹5,000 government reactivation fee.'
    ],
    clientDocuments: [
      'PAN Card',
      'Aadhaar Card',
      'Mobile Number & Email ID'
    ],
    whyUs: ['On-time annual statutory submission', 'DSC and OTP authenticated filing', 'Multi-director corporate bulk execution', 'Deactivated DIN restoration retainers'],
  },
  'lei-registration': {
    overview: 'A Legal Entity Identifier (LEI) is a globally recognised 20-character identification code for legal entities participating in financial transactions. Certain entities are required to obtain an LEI as prescribed by the applicable regulatory requirements.',
    features: [
      'Global identification code',
      '20-character LEI',
      'Internationally recognised',
      'Applicable to eligible entities'
    ],
    eligibility: [
      'Legal entities (Companies, LLPs, Partnerships, Trusts, Societies, Government bodies, and Proprietorships/individuals acting in business capacity where permitted) participating in regulated financial transactions.',
      'Mandatory under RBI directives for non-individual borrowers with aggregate fund-based and non-fund-based credit exposure of ₹5 crore and above (phased down from ₹25 crore).',
      'Mandatory under RBI rules for single payment transactions of ₹50 crore and above via RTGS/NEFT, OTC derivatives/forex markets, and SEBI-regulated FPIs/issuers.',
      'Issued by Legal Entity Identifier India Ltd. (LEIL) and requires annual renewal to remain in ISSUED/active status.'
    ],
    clientDocuments: [
      'Entity PAN & Constitution Proof (CoI / Partnership Deed / Trust Deed)',
      'Latest Audited Financial Statements (Balance Sheet & P&L)',
      'Board Resolution / Letter of Authority (in prescribed LEIL format)',
      'Parent / Ultimate Parent Entity Details (if applicable)'
    ],
    whyUs: ['CCIL / Global LEI foundation filing', 'Corporate documentation preparation', 'Expedited LEI code allocation', 'Annual LEI statutory renewal tracking'],
  },
  'annual-compliance': {
    overview: 'Annual Compliance includes the statutory filings and compliances that businesses are required to complete every year under the applicable laws. The requirements vary depending on the type of business, such as a Company, LLP, or other registered entity.',
    features: [
      'Annual statutory compliance',
      'Periodic government filings',
      'Entity-specific compliance',
      'Helps maintain legal compliance'
    ],
    eligibility: [
      'Mandatory for all incorporated Companies (Private, Public, OPC, Section 8) and LLPs registered under the Companies Act, 2013 or LLP Act, 2008 — regardless of turnover or nil business activity.',
      'Companies must complete annual statutory audit, AGM (except OPC), Form AOC-4 (financials), Form MGT-7/7A (annual return), ADT-1, and Income Tax Return.',
      'LLPs must file Form 11 (Annual Return within 60 days of FY end) and Form 8 (Statement of Account & Solvency by 30 October), with statutory audit required if turnover > ₹40 lakh or contribution > ₹25 lakh.',
      'Default attracts daily additional MCA late fees (₹100/day without upper cap on key forms) and director disqualification/company strike-off risks.'
    ],
    clientDocuments: [
      'Financial Statements',
      'Statutory Records',
      'Business Details',
      'Information required for annual filings'
    ],
    whyUs: ['Dedicated Senior Advisory statutory audits', 'Automated MCA/ROC compliance calendars', 'Financial statement preparation & filing', 'Zero-penalty statutory guarantee'],
  }
};

/* â”€â”€â”€ FAQ Data â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */



export default function ServiceDetail() {
  const { slug } = useParams();
  const serviceData = getServiceBySlug(slug);
  if (!serviceData) return <Navigate to="/services" replace />;

  return <ServiceDetailContent key={slug} slug={slug} serviceData={serviceData} />;
}

function ServiceDetailContent({ slug, serviceData }) {
  const [selectedConstitution, setSelectedConstitution] = useState('sole-proprietorship');
  const [selectedSectionTab, setSelectedSectionTab] = useState('pan');
  const [jurisdictionSphere, setJurisdictionSphere] = useState('state');
  const [regionCode, setRegionCode] = useState('DL');

  const isJurisdictionService = slug === 'clra-registration' || slug === 'factory-licence';
  const jurisdictionDetails = isJurisdictionService
    ? resolveJurisdictionDetails(slug, jurisdictionSphere, regionCode)
    : null;

  const baseContent = serviceContent[slug] || {
    overview: serviceData.shortDesc || 'Comprehensive statutory representation and execution retainer.',
    whyUs: [
      'Senior Corporate Advisory & Legal supervision',
      'Secure digital documentation without physical visits',
      'Transparent Pricing',
      'Ongoing post-filing statutory compliance support'
    ]
  };

  const sectionTabKeys = baseContent.sectionsByTab ? Object.keys(baseContent.sectionsByTab) : [];
  const activeSectionTabKey = sectionTabKeys.includes(selectedSectionTab)
    ? selectedSectionTab
    : (sectionTabKeys[0] || '');
  const activeSectionTabData = activeSectionTabKey
    ? baseContent.sectionsByTab[activeSectionTabKey]
    : null;

  const content = jurisdictionDetails
    ? {
      ...baseContent,
      eligibility: jurisdictionDetails.eligibility,
      clientDocuments: jurisdictionDetails.documents
    }
    : activeSectionTabData
      ? {
        ...baseContent,
        eligibility: activeSectionTabData.eligibility,
        clientDocuments: activeSectionTabData.clientDocuments
      }
      : baseContent.eligibilityByConstitution
        ? {
          ...baseContent,
          eligibility:
            baseContent.eligibilityByConstitution[selectedConstitution] ||
            baseContent.eligibility
        }
        : baseContent;

  const IconComponent = categoryIconMap[serviceData.categoryIcon] || CheckCircle2;

  const related = serviceCategories
    .find(c => c.id === serviceData.categoryId)
    ?.services.filter(s => s.slug !== slug).slice(0, 4) || [];

  return (
    <div style={{ width: '100%', minHeight: '100vh', background: '#F8F8F6' }}>

      {/* â”€â”€ HERO SECTION â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <section style={{ background: '#F8F8F6', paddingTop: '2rem', paddingBottom: '3rem', borderBottom: '1px solid #E5E7EB' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '0 24px' }}>

          {/* Breadcrumb */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8125rem', color: '#9CA3AF', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
            <Link to="/" style={{ color: '#9CA3AF', textDecoration: 'none', transition: 'color 160ms' }}
              onMouseEnter={e => e.currentTarget.style.color = '#172033'}
              onMouseLeave={e => e.currentTarget.style.color = '#9CA3AF'}>Home</Link>
            <span style={{ color: '#D1D5DB' }}>/</span>
            <Link to="/services" style={{ color: '#9CA3AF', textDecoration: 'none', transition: 'color 160ms' }}
              onMouseEnter={e => e.currentTarget.style.color = '#172033'}
              onMouseLeave={e => e.currentTarget.style.color = '#9CA3AF'}>Services</Link>
            <span style={{ color: '#D1D5DB' }}>/</span>
            <span style={{ color: '#374151', fontWeight: 500 }}>{serviceData.title}</span>
          </div>

          {/* Two-column Hero */}
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 320px', gap: '2rem', alignItems: 'start' }}
            className="sd-hero-grid">

            {/* LEFT â€” Main Content */}
            <div>
              {/* Gold eyebrow */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem' }}>
                <IconComponent size={14} style={{ color: '#C79A45' }} />
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#C79A45', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                  {serviceData.category || 'Statutory & Advisory'}
                </span>
              </div>

              {/* H1 */}
              <h1 style={{ fontFamily: 'var(--font-editorial), Georgia, serif', fontSize: 'clamp(1.875rem, 3vw, 2.75rem)', fontWeight: 600, color: '#0B172A', lineHeight: 1.1, letterSpacing: '-0.02em', marginBottom: '1rem', maxWidth: '28ch' }}>
                {serviceData.title}
              </h1>

              {/* Overview paragraph */}
              <p style={{ fontSize: '0.9375rem', color: '#475467', lineHeight: '1.7', maxWidth: '100%', fontFamily: 'var(--font-body)', fontWeight: 400, marginBottom: '1.5rem' }}>
                {content.overview}
              </p>

              {/* Key Features — clean column grid, no dark boxes */}
              {content.features && content.features.length > 0 && (
                <div style={{ marginBottom: '1.75rem' }}>
                  <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#0B172A', marginBottom: '0.875rem', fontFamily: 'var(--font-heading)', letterSpacing: '-0.01em' }}>
                    Key Features
                  </h2>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0' }} className="sd-features-grid">
                    {content.features.map((feature, idx) => (
                      <div key={idx} style={{
                        display: 'flex', flexDirection: 'column', gap: '0.4rem',
                        padding: '0.875rem 1rem',
                        borderRight: (idx + 1) % 3 !== 0 ? '1px solid #E5E7EB' : 'none',
                        borderBottom: '1px solid #E5E7EB',
                        borderTop: idx < 3 ? '1px solid #E5E7EB' : 'none',
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#FBF5E8', border: '1px solid rgba(199,154,69,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#C79A45', fontFamily: 'var(--font-mono)' }}>
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                          </div>
                        </div>
                        <span style={{ fontSize: '0.875rem', color: '#172033', fontWeight: 600, lineHeight: 1.4 }}>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {isJurisdictionService && jurisdictionDetails && (
                <JurisdictionSelector
                  sphere={jurisdictionSphere}
                  onSphereChange={setJurisdictionSphere}
                  regionCode={regionCode}
                  onRegionChange={setRegionCode}
                  details={jurisdictionDetails}
                />
              )}

              {slug === 'zed-certification' && <ZedTierCards />}

              {slug === 'rcmc-registration' && <RcmcCouncilFinder />}

              {content.sectionsByTab && (
                <div
                  style={{
                    marginBottom: '1.25rem',
                    background: '#FAF9F6',
                    border: '1px solid #E5E7EB',
                    borderRadius: '10px',
                    padding: '6px',
                    width: '100%',
                  }}
                >
                  <div
                    role="tablist"
                    aria-label="Service registration type"
                    style={{
                      display: 'inline-flex',
                      flexWrap: 'wrap',
                      gap: '6px',
                      width: '100%',
                    }}
                  >
                    {Object.entries(content.sectionsByTab).map(([tabKey, tabData]) => {
                      const isActive = activeSectionTabKey === tabKey;
                      return (
                        <button
                          key={tabKey}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => setSelectedSectionTab(tabKey)}
                          style={{
                            flex: '1 1 180px',
                            padding: '0.6rem 0.9rem',
                            borderRadius: '7px',
                            border: 'none',
                            cursor: 'pointer',
                            fontSize: '0.85rem',
                            fontWeight: 700,
                            fontFamily: 'var(--font-heading)',
                            background: isActive ? '#0B172A' : 'transparent',
                            color: isActive ? '#FFFFFF' : '#4B5563',
                            boxShadow: isActive ? '0 1px 3px rgba(11,23,42,0.18)' : 'none',
                            transition: 'all 150ms ease',
                          }}
                        >
                          {tabData.label}
                        </button>
                      );
                    })}
                  </div>
                  {(activeSectionTabData?.authorityLabel || activeSectionTabData?.feeNote) && (
                    <div
                      style={{
                        marginTop: '6px',
                        padding: '0.6rem 0.75rem 0.35rem',
                        borderTop: '1px solid #EFECE6',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.25rem',
                        fontSize: '0.8rem',
                        color: '#475467',
                      }}
                    >
                      {activeSectionTabData.authorityLabel && (
                        <div>
                          <strong style={{ color: '#0B172A' }}>Authority / Form:</strong>{' '}
                          {activeSectionTabData.authorityLabel}
                        </div>
                      )}
                      {activeSectionTabData.feeNote && (
                        <div>
                          <strong style={{ color: '#0B172A' }}>Statutory Govt Fee:</strong>{' '}
                          {activeSectionTabData.feeNote}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Full-width Constitution Selector when both Eligibility & Documents vary by constitution */}
              {content.eligibilityByConstitution && content.clientDocumentsByConstitution && (
                <div style={{ marginBottom: '1.25rem', background: '#FAF9F6', border: '1px solid #E5E7EB', borderRadius: '10px', padding: '0.75rem 0.875rem' }}>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.4rem' }}>
                    Business Constitution Type
                  </label>
                  <div style={{ position: 'relative' }}>
                    <select
                      value={selectedConstitution}
                      onChange={(e) => setSelectedConstitution(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '0.55rem 2.25rem 0.55rem 0.75rem',
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        color: '#0B172A',
                        backgroundColor: '#FFFFFF',
                        border: '1.5px solid #D1D5DB',
                        borderRadius: '8px',
                        outline: 'none',
                        cursor: 'pointer',
                        appearance: 'none',
                        WebkitAppearance: 'none',
                        boxShadow: '0 1px 2px rgba(16,24,40,0.05)',
                        transition: 'all 150ms'
                      }}
                      onFocus={(e) => { e.target.style.borderColor = '#C79A45'; e.target.style.boxShadow = '0 0 0 3px rgba(199,154,69,0.15)'; }}
                      onBlur={(e) => { e.target.style.borderColor = '#D1D5DB'; e.target.style.boxShadow = '0 1px 2px rgba(16,24,40,0.05)'; }}
                    >
                      {Object.entries(content.clientDocumentsByConstitution).map(([cKey, cData]) => (
                        <option key={cKey} value={cKey}>
                          {cData.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={16} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#6B7280' }} />
                  </div>
                </div>
              )}

              {/* Eligibility + Documents — two clean columns */}
              {((content.eligibility && content.eligibility.length > 0) || (content.clientDocuments && content.clientDocuments.length > 0) || (serviceData.documents && serviceData.documents.length > 0)) && (
                <div className="sd-document-grid">

                  {/* Eligibility */}
                  {content.eligibility && content.eligibility.length > 0 && (
                    <div>
                      <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#0B172A', marginBottom: '0.875rem', fontFamily: 'var(--font-heading)', letterSpacing: '-0.01em' }}>
                        Eligibility Criteria
                      </h2>
                      <DocumentChecklist
                        items={content.eligibility}
                        iconType="eligibility"
                        resetKey={`${slug}-${selectedConstitution}-${activeSectionTabKey}-${jurisdictionSphere}-${regionCode}`}
                      />
                    </div>
                  )}

                  {/* Documents */}
                  {(content.clientDocumentsByConstitution || (content.clientDocuments && content.clientDocuments.length > 0) || (serviceData.documents && serviceData.documents.length > 0)) && (
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.875rem', flexWrap: 'wrap', gap: '8px' }}>
                        <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#0B172A', margin: 0, fontFamily: 'var(--font-heading)', letterSpacing: '-0.01em' }}>
                          Documents Required
                        </h2>
                      </div>

                      {/* Constitution Selector (If Service supports Constitution-based docs only) */}
                      {content.clientDocumentsByConstitution && !content.eligibilityByConstitution && (
                        <div style={{ marginBottom: '1rem', background: '#FAF9F6', border: '1px solid #E5E7EB', borderRadius: '10px', padding: '0.75rem 0.875rem' }}>
                          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.4rem' }}>
                            Business Constitution Type
                          </label>
                          <div style={{ position: 'relative' }}>
                            <select
                              value={selectedConstitution}
                              onChange={(e) => {
                                setSelectedConstitution(e.target.value);
                              }}
                              style={{
                                width: '100%',
                                padding: '0.55rem 2.25rem 0.55rem 0.75rem',
                                fontSize: '0.875rem',
                                fontWeight: 600,
                                color: '#0B172A',
                                backgroundColor: '#FFFFFF',
                                border: '1.5px solid #D1D5DB',
                                borderRadius: '8px',
                                outline: 'none',
                                cursor: 'pointer',
                                appearance: 'none',
                                WebkitAppearance: 'none',
                                boxShadow: '0 1px 2px rgba(16,24,40,0.05)',
                                transition: 'all 150ms'
                              }}
                              onFocus={(e) => { e.target.style.borderColor = '#C79A45'; e.target.style.boxShadow = '0 0 0 3px rgba(199,154,69,0.15)'; }}
                              onBlur={(e) => { e.target.style.borderColor = '#D1D5DB'; e.target.style.boxShadow = '0 1px 2px rgba(16,24,40,0.05)'; }}
                            >
                              {Object.entries(content.clientDocumentsByConstitution).map(([cKey, cData]) => (
                                <option key={cKey} value={cKey}>
                                  {cData.label}
                                </option>
                              ))}
                            </select>
                            <ChevronDown size={16} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#6B7280' }} />
                          </div>
                        </div>
                      )}

                      {/* Documents List */}
                      <DocumentChecklist
                        items={
                          content.clientDocumentsByConstitution
                            ? (content.clientDocumentsByConstitution[selectedConstitution]?.documents || [])
                            : (content.clientDocuments || serviceData.documents)
                        }
                        resetKey={`${slug}-${selectedConstitution}-${activeSectionTabKey}-${jurisdictionSphere}-${regionCode}`}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* What Our Team Handles */}
              <HandledByTeamSection supportsFiling={content.supportsFiling !== false} />
            </div>

            {/* RIGHT â€” Service Snapshot Sidebar */}
            <div className="sd-sidebar" style={{ position: 'sticky', top: '6rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

              {/* Snapshot Card */}
              <div style={{ background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '14px', boxShadow: '0 8px 30px rgba(16,24,40,0.06)', overflow: 'hidden' }}>
                <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid #F3F4F6' }}>
                  <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#0B172A', margin: 0, fontFamily: 'var(--font-heading)' }}>Service Snapshot</h3>
                </div>

                {serviceData.timeline && (
                  <div style={{ padding: '0.875rem 1.25rem', borderBottom: '1px solid #F3F4F6' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.4rem' }}>
                      <Clock size={13} style={{ color: '#C79A45' }} />
                      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Estimated Turnaround</span>
                    </div>
                    <p style={{ fontSize: '0.9rem', color: '#172033', fontWeight: 600, margin: 0, lineHeight: 1.4 }}>{serviceData.timeline}</p>
                  </div>
                )}

                {serviceData.fees && (
                  <div style={{ padding: '0.875rem 1.25rem', borderBottom: '1px solid #F3F4F6' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.4rem' }}>
                      <CreditCard size={13} style={{ color: '#C79A45' }} />
                      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Government & Filing Fees</span>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: '#374151', margin: 0, lineHeight: 1.5 }}>{serviceData.fees}</p>
                  </div>
                )}

                <div style={{ padding: '1rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                  <Link to="/contact" style={{
                    display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px',
                    padding: '0.8rem 1.25rem', width: '100%', textDecoration: 'none',
                    fontSize: '0.875rem', fontWeight: 700, borderRadius: '9px',
                    background: '#C79A45', color: '#0B172A',
                    boxShadow: '0 4px 14px rgba(199,154,69,0.35)',
                    transition: 'all 180ms ease'
                  }}
                    onMouseEnter={e => { e.currentTarget.style.background = '#B48738'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(199,154,69,0.45)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = '#C79A45'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(199,154,69,0.35)'; e.currentTarget.style.transform = 'translateY(0)'; }}>
                    Consult an Expert <ArrowRight size={15} />
                  </Link>
                  <a
                    href={`https://wa.me/918448803143?text=Hi%2C%20I'm%20inquiring%20about%20${encodeURIComponent(serviceData.title)}`}
                    target="_blank" rel="noopener noreferrer"
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                      padding: '0.75rem 1.25rem', width: '100%', textDecoration: 'none',
                      fontSize: '0.875rem', fontWeight: 600, borderRadius: '9px',
                      background: '#FFFFFF', border: '1px solid #D1D5DB',
                      color: '#374151', transition: 'all 160ms ease'
                    }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = '#9CA3AF'; e.currentTarget.style.background = '#F9FAFB'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = '#D1D5DB'; e.currentTarget.style.background = '#FFFFFF'; }}>
                    <MessageCircle size={15} /> Chat on WhatsApp
                  </a>
                </div>
              </div>

              {/* Related Services Card */}
              {related.length > 0 && (
                <div style={{ background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '14px', boxShadow: '0 2px 8px rgba(16,24,40,0.04)', overflow: 'hidden' }}>
                  <div style={{ padding: '0.875rem 1.25rem', borderBottom: '1px solid #F3F4F6' }}>
                    <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0B172A', margin: 0 }}>Related Services</h3>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {related.map((s, idx) => (
                      <Link key={s.slug} to={`/services/${s.slug}`} style={{
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        padding: '0.7rem 1.25rem', textDecoration: 'none',
                        borderBottom: idx < related.length - 1 ? '1px solid #F3F4F6' : 'none',
                        transition: 'background 160ms ease',
                        color: 'inherit'
                      }}
                        onMouseEnter={e => { e.currentTarget.style.background = '#F9FAFB'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
                        <span style={{ fontSize: '0.85rem', color: '#374151', fontWeight: 500 }}>{s.title}</span>
                        <ChevronRight size={14} style={{ color: '#C79A45', flexShrink: 0 }} />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── ENGAGEMENT PROCESS ────────────────────────────── */}
      <section style={{ background: '#FBF5E8', padding: '3rem 0' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '0 24px' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h2 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.25rem)', fontWeight: 700, color: '#0B172A', fontFamily: 'var(--font-heading)', letterSpacing: '-0.02em', marginBottom: '0.75rem', textAlign: 'center', width: '100%', margin: '0 auto', display: 'block' }}>
              Our Engagement Process
            </h2>
            <p style={{ fontSize: '1rem', color: '#667085', maxWidth: '56ch', margin: '0 auto', lineHeight: '1.65' }}>
              A simple and hassle-free process from consultation to completion.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0', position: 'relative' }}>
            {[
              { num: '01', title: 'Consultation & Strategy', desc: 'We understand your business and assess eligibility.' },
              { num: '02', title: 'Document Preparation', desc: 'We guide you on required documents and prepare the application.' },
              { num: '03', title: 'Regulatory Filings', desc: 'We handle the government filing process on your behalf.' },
              { num: '04', title: 'Fast Delivery', desc: 'You receive the registration and regular status updates.' },
            ].map((step, idx, arr) => (
              <div key={idx} style={{
                padding: '1.5rem 1.25rem', position: 'relative',
                borderRight: idx < arr.length - 1 ? '1px solid rgba(199,154,69,0.2)' : 'none',
              }}>
                {/* Connector arrow */}
                {idx < arr.length - 1 && (
                  <div style={{ position: 'absolute', top: '2.25rem', right: '-10px', zIndex: 1, color: '#C79A45', fontSize: '1.25rem', lineHeight: 1 }}>
                    <ChevronRight size={18} style={{ color: 'rgba(199,154,69,0.6)' }} />
                  </div>
                )}
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#C79A45', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                  <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#0B172A', fontFamily: 'var(--font-mono)' }}>{step.num}</span>
                </div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0B172A', marginBottom: '0.5rem', fontFamily: 'var(--font-heading)', letterSpacing: '-0.01em' }}>
                  {step.title}
                </h3>
                <p style={{ fontSize: '0.875rem', color: '#667085', lineHeight: '1.6', margin: 0 }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* â”€â”€ BOTTOM CTA BANNER â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <section style={{ background: '#0B172A', padding: '3.5rem 0' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '0 24px', textAlign: 'center' }}>
          <h2 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', fontWeight: 700, color: '#FFFFFF', marginBottom: '1rem', fontFamily: 'var(--font-heading)', letterSpacing: '-0.02em', textAlign: 'center', width: '100%', margin: '0 auto', display: 'block' }}>
            Ready to Get Started?
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '1rem', lineHeight: '1.7', marginBottom: '2.5rem', maxWidth: '44ch', margin: '0 auto 2.5rem' }}>
            Our team of qualified professionals is ready to help you with {serviceData.title} and all related compliance requirements.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/contact" style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              padding: '0.875rem 2rem', fontSize: '0.9rem', fontWeight: 700, borderRadius: '9px',
              background: '#C79A45', color: '#0B172A', textDecoration: 'none',
              boxShadow: '0 4px 14px rgba(199,154,69,0.4)',
              transition: 'all 180ms ease'
            }}
              onMouseEnter={e => { e.currentTarget.style.background = '#B48738'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = '#C79A45'; e.currentTarget.style.transform = 'translateY(0)'; }}>
              Talk to an Expert <ArrowRight size={16} />
            </Link>
            <a href={`https://wa.me/918448803143?text=Hi%2C%20I'm%20inquiring%20about%20${encodeURIComponent(serviceData.title)}`}
              target="_blank" rel="noopener noreferrer"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '8px',
                padding: '0.875rem 2rem', fontSize: '0.9rem', fontWeight: 600, borderRadius: '9px',
                background: 'transparent', border: '1px solid rgba(255,255,255,0.25)',
                color: '#FFFFFF', textDecoration: 'none',
                transition: 'all 160ms ease'
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.5)'; e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)'; e.currentTarget.style.background = 'transparent'; }}>
              <MessageCircle size={16} /> Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* Responsive hero grid override */}
      <style>{`
        @media (max-width: 1023px) {
          .sd-hero-grid {
            grid-template-columns: 1fr !important;
          }
        }
        @media (max-width: 767px) {
          .sd-features-grid {
            grid-template-columns: 1fr !important;
          }
          .sd-handled-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
        }
      `}</style>

    </div>
  );
}
