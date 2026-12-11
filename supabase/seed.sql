-- ClientHub — Fictional Seed Data (18 realistic synthetic client records)
-- Safe to run multiple times; skips records whose email already exists.

INSERT INTO public.clients (
  first_name, last_name, email, phone, company_name, job_title, industry,
  website, address, city, state, country, postal_code, category, status, notes,
  created_at, updated_at
)
VALUES
  (
    'Claire', 'Vance', 'claire.vance@northstarcloud.example', '+1 (415) 890-2314',
    'Northstar Cloud Systems', 'VP of Infrastructure', 'Cloud Computing',
    'https://northstarcloud.example', '540 Howard St, Suite 400', 'San Francisco', 'CA', 'United States', '94105',
    'Enterprise', 'Active', 'Annual platform renewal scheduled for Q1. Prefers bi-weekly executive syncs.',
    now() - interval '2 days', now() - interval '1 day'
  ),
  (
    'Marcus', 'Chen', 'm.chen@atelierfoundry.example', '+1 (212) 604-8821',
    'Atelier Foundry', 'Managing Partner', 'Architecture & Design',
    'https://atelierfoundry.example', '118 Mercer St', 'New York', 'NY', 'United States', '10012',
    'Small Business', 'Active', 'Expanding regional studio operations; evaluating multi-seat directory reporting.',
    now() - interval '3 days', now() - interval '2 days'
  ),
  (
    'Elena', 'Rostova', 'elena@veridianbio.example', '+1 (617) 443-9102',
    'Veridian BioLabs', 'Director of Operations', 'Biotechnology',
    'https://veridianbio.example', '245 First St', 'Cambridge', 'MA', 'United States', '02142',
    'Enterprise', 'Active', 'Strict compliance documentation requirements; primary contact for procurement.',
    now() - interval '4 days', now() - interval '3 days'
  ),
  (
    'Devon', 'Brooks', 'devon@kilncommerce.example', '+1 (512) 774-1980',
    'Kiln Commerce', 'Co-Founder & CTO', 'E-Commerce Software',
    'https://kilncommerce.example', '600 Congress Ave, Floor 14', 'Austin', 'TX', 'United States', '78701',
    'Startup', 'Prospect', 'Completed product discovery call. Awaiting custom API integration proposal.',
    now() - interval '5 days', now() - interval '4 days'
  ),
  (
    'Priya', 'Natarajan', 'priya.n@harborfreighttech.example', '+1 (206) 552-6409',
    'Harbor Logistics Group', 'Head of Supply Chain', 'Logistics',
    'https://harborfreighttech.example', '1201 Third Ave', 'Seattle', 'WA', 'United States', '98101',
    'Enterprise', 'Active', 'Migrated 4 regional depots onto standardized client onboarding workflow.',
    now() - interval '6 days', now() - interval '5 days'
  ),
  (
    'Lucas', 'Meyer', 'lucas@meyeradvisory.example', '+41 44 580 12 90',
    'Meyer Financial Advisory', 'Principal Consultant', 'Financial Advisory',
    'https://meyeradvisory.example', 'Bahnhofstrasse 42', 'Zurich', 'ZH', 'Switzerland', '8001',
    'Individual', 'Active', 'Independent boutique advisor; quarterly retainer account.',
    now() - interval '9 days', now() - interval '7 days'
  ),
  (
    'Hannah', 'Okafor', 'hannah@lumengrid.example', '+44 20 7946 0821',
    'LumenGrid Energy', 'Chief Operating Officer', 'Clean Energy',
    'https://lumengrid.example', '18 Bishopsgate', 'London', 'Greater London', 'United Kingdom', 'EC2N 4BQ',
    'Startup', 'Active', 'Series A cleantech partner; high priority onboarding checklist completed.',
    now() - interval '12 days', now() - interval '8 days'
  ),
  (
    'Tomas', 'Salazar', 'tomas.salazar@canyonmedia.example', '+1 (303) 619-4077',
    'Canyon Digital Media', 'Creative Director', 'Digital Marketing',
    'https://canyonmedia.example', '1644 Platte St', 'Denver', 'CO', 'United States', '80202',
    'Small Business', 'Inactive', 'Paused retainer during internal brand restructuring; revisit in Q3.',
    now() - interval '16 days', now() - interval '10 days'
  ),
  (
    'Nadia', 'Kowalski', 'nadia@solsticehealth.example', '+1 (312) 889-5340',
    'Solstice Health Partners', 'VP of Clinical Systems', 'Healthcare',
    'https://solsticehealth.example', '233 S Wacker Dr', 'Chicago', 'IL', 'United States', '60606',
    'Enterprise', 'Active', 'Quarterly business review scheduled next month.',
    now() - interval '20 days', now() - interval '11 days'
  ),
  (
    'Julian', 'Park', 'julian.park@kestrelrobotics.example', '+1 (408) 391-7725',
    'Kestrel Robotics', 'Hardware Program Lead', 'Robotics',
    'https://kestrelrobotics.example', '2805 Bowers Ave', 'Santa Clara', 'CA', 'United States', '95051',
    'Startup', 'Prospect', 'Requested pilot pricing for 25 engineering seats.',
    now() - interval '22 days', now() - interval '14 days'
  ),
  (
    'Sofia', 'Almeida', 'sofia@maritimelaw.example', '+1 (305) 742-9011',
    'Almeida & Partners LLP', 'Senior Partner', 'Legal Services',
    'https://maritimelaw.example', '1450 Brickell Ave', 'Miami', 'FL', 'United States', '33131',
    'Small Business', 'Active', 'Uses ClientHub for cross-office partner contact synchronization.',
    now() - interval '26 days', now() - interval '15 days'
  ),
  (
    'Owen', 'Gallagher', 'owen@oakridgecraft.example', '+1 (503) 418-2960',
    'Oakridge Craft Roasters', 'Owner', 'Food & Beverage',
    'https://oakridgecraft.example', '712 SE Hawthorne Blvd', 'Portland', 'OR', 'United States', '97214',
    'Small Business', 'Inactive', 'Seasonal wholesale account; reactivates during autumn distribution.',
    now() - interval '31 days', now() - interval '18 days'
  ),
  (
    'Amina', 'Farouk', 'amina@crescentedtech.example', '+1 (647) 550-3188',
    'Crescent Learning Labs', 'Director of Partnerships', 'Education Technology',
    'https://crescentedtech.example', '100 King St West', 'Toronto', 'ON', 'Canada', 'M5X 1C9',
    'Startup', 'Active', 'University consortium rollout underway across 6 campuses.',
    now() - interval '35 days', now() - interval '19 days'
  ),
  (
    'Victor', 'Lindqvist', 'victor@nordicfreight.example', '+46 8 501 24 700',
    'Nordic Freight AB', 'IT Systems Architect', 'Maritime Shipping',
    'https://nordicfreight.example', 'Kungsgatan 36', 'Stockholm', 'Stockholm', 'Sweden', '111 35',
    'Enterprise', 'Active', 'Integrating webhook notifications with internal ERP.',
    now() - interval '40 days', now() - interval '21 days'
  ),
  (
    'Rachel', 'Kim', 'rachel@rachelkimdesign.example', '+1 (310) 924-1153',
    'Rachel Kim Studio', 'Independent Brand Strategist', 'Consulting',
    'https://rachelkimdesign.example', '8383 Wilshire Blvd', 'Beverly Hills', 'CA', 'United States', '90211',
    'Individual', 'Prospect', 'Interested in solo plan for managing freelance agency retainers.',
    now() - interval '44 days', now() - interval '24 days'
  ),
  (
    'Gabriel', 'Moreau', 'g.moreau@horizoncivic.example', '+33 1 42 68 55 10',
    'Horizon Civic Foundation', 'Program Coordinator', 'Non-Profit',
    'https://horizoncivic.example', '24 Rue du Faubourg Saint-Honoré', 'Paris', 'Île-de-France', 'France', '75008',
    'Other', 'Active', 'Non-profit annual grant directory management account.',
    now() - interval '49 days', now() - interval '28 days'
  ),
  (
    'Tessa', 'Whitaker', 'tessa@redwoodinsure.example', '+1 (404) 683-9402',
    'Redwood Risk Advisory', 'Director of Client Success', 'Insurance Tech',
    'https://redwoodinsure.example', '191 Peachtree St NE', 'Atlanta', 'GA', 'United States', '30303',
    'Enterprise', 'Inactive', 'Contract concluded after merger; archive retained for compliance.',
    now() - interval '55 days', now() - interval '30 days'
  ),
  (
    'Noah', 'Bergman', 'noah@cobaltsecurity.example', '+1 (703) 519-8244',
    'Cobalt Security Group', 'VP of Enterprise Sales', 'Cybersecurity',
    'https://cobaltsecurity.example', '1750 Tysons Blvd', 'McLean', 'VA', 'United States', '22102',
    'Startup', 'Active', 'SOC 2 audit partner; prefers encrypted export summaries.',
    now() - interval '1 day', now() - interval '1 day'
  )
ON CONFLICT (email) DO NOTHING;
