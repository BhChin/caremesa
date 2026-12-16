# CareMesa content inventory (current site)

Crawled 2026-12-10 from https://caremesa.com with a browser (rendered DOM, including collapsed accordions and lazy-loaded images) and, for the four legal pages, the raw HTML.

**How pages were found.** Header nav, footer quick links, footer legal links and every internal link on each of those pages. The site's own `robots.txt` points to `sitemap.xml`; its page sitemap lists exactly the same nine pages, so nothing was missed and nothing was guessed. There is no blog and there are no individual service pages. The `attachment-sitemap.xml` lists WordPress media attachment pages only (not content).

| # | URL | Title | Found via |
|---|-----|-------|-----------|
| P1 | https://caremesa.com/ | CareMesa - CareMesa | Home |
| P2 | https://caremesa.com/services/ | Our Services - CareMesa | Header nav |
| P3 | https://caremesa.com/about-us/ | About Us - CareMesa | Header nav |
| P4 | https://caremesa.com/contact/ | Contact Us - CareMesa | Header nav |
| P5 | https://caremesa.com/careers/ | Careers - CareMesa | Footer quick links |
| P6 | https://caremesa.com/privacy-policy/ | Privacy Policy - CareMesa | Footer, cookie banner |
| P7 | https://caremesa.com/terms-of-service/ | Terms and Conditions - CareMesa | Footer |
| P8 | https://caremesa.com/disclaimer/ | Disclaimer - CareMesa | Footer |
| P9 | https://caremesa.com/opt-out-preferences/ | Opt-out preferences - CareMesa | Footer, cookie banner |

Quoted text below is verbatim, including the client's typos, odd spacing and em dashes. Item IDs (for example `P1.4`) are referenced from `content-map.md`.

---

## Site-wide elements (on every page)

### S1. Header

- Logo image: `https://caremesa.com/wp-content/uploads/2024/04/CareMesa-Logo.png` (233x85), alt `CareMesa` / empty on the duplicate copies.
- Nav: HOME, OUR SERVICES, ABOUT US, CONTACT US (Careers is not in the header).
- Button: "Let us Help" opens an Elementor pop-up with the care request form (F1).
- Social icons: Facebook `https://www.facebook.com/caremesa%20`, Instagram `https://www.instagram.com/caremesa/%20` (both hrefs end in a stray encoded space).

### S2. Mobile side menu

- Logo, then three icon links: "Call" `tel:8588889632`, "Email" `http://office@carimesa.com` (broken: wrong domain and not a mailto link), "Location" pointing to a Google Maps *contributor reviews* page (`https://www.google.com/maps/contrib/113056437101401199188/reviews/...`), not the business listing.
- Nav: Home, Our Services, About Us, Contact Us.

### S3. Footer

- Logo `https://caremesa.com/wp-content/uploads/2024/03/CareMesa-Logo.png`, alt `Care Mesa logo`.
- Tagline: "Enriching Lives, One Home at a Time: Your Partner in Compassionate Care"
- "HCO# 374700246"
- **Quick Links**: Our Services, About Us, Careers, Contact Us
- **Get in touch**:
  - "330 Rancheros Drive, Ste 208 / San Marcos, CA 92069" linking to the Google Maps place `https://www.google.com/maps/place/CareMesa/@33.1391668,-117.1591563,17z/...` (place ID `0x80db8bca9d69598f:0x9d2c8630428275c6`)
  - "office@caremesa.com" (one footer copy links to `mailto:office@carimesa.com,%20scott@carimesa.com`, the other to `mailto:office@caremesa.com`)
  - "858-888-9632" `tel:8588889632`
- "© 2026 Care Mesa, Inc. All rights reserved."
- Legal nav: Privacy Policy, Terms and Conditions, Disclaimer, Opt-out preferences
- Social: Facebook, Instagram (same hrefs as S1)

### S4. "Serving San Diego County" band (home page only, above footer)

Heading: "Serving San Diego County"

Towns, verbatim: "Carlsbad • Chula Vista • Coronado • Del Mar •  El Cajon • Encinitas • Escondido • Imperial Beach • La Mesa • Lemon Grove • National City • Oceanside • Poway • San Diego • San Marcos • Santee • Solana Beach • Vista" (18 towns)

### S5. Cookie consent banner (Complianz, US opt-out variant)

- Position: bottom right, shown on first visit.
- Title: "Manage Consent"
- Text: "To provide the best experiences, we use technologies like cookies to store and/or access device information. Consenting to these technologies will allow us to process data such as browsing behavior or unique IDs on this site. Not consenting or withdrawing consent, may adversely affect certain features and functions."
- Buttons: "Accept", close (X). Links: "Opt-out preferences", "Privacy Policy".
- It is an **opt-out** banner: Google Analytics (`gtag`, cookies `_ga`, `_ga_*`) is configured. The cookie policy (P9) lists Elementor (statistics), WordPress (functional), Complianz (functional), Google Analytics (statistics) and a "Miscellaneous / Purpose pending investigation" group.

### S6. Structured data and meta (all pages)

- All in One SEO plugin. JSON-LD: `Organization` named "CareMesa", description "We Care Like Family", `telephone` "+18588889632", logo, `sameAs` Facebook and Instagram. `WebSite` and `WebPage` with `datePublished` 2024-04-09 for the home page. No `LocalBusiness`, no address, no hours, no reviews in structured data.
- Open Graph image on every page: `https://caremesa.com/wp-content/uploads/2025/01/2025-01-07_13-59-39.jpg` (1598x741), a screenshot of the old home hero: the request form over a photo of seniors stretching in a group, with the headline "Exceptional Care Starts With Happy Caregivers".
- Site description (tagline in JSON-LD): "We Care Like Family". This phrase does not appear in visible copy.

### F1. Care request form (pop-up "Let us Help", also inline on home hero and contact page)

Elementor form named "Pop-Up Contact Form". Submit label "Let Us Help" (pop-up and home), "Send Message" (contact page).

| Label (verbatim) | Type | Required | Notes |
|---|---|---|---|
| Contact Name | text | no | |
| Patient Name | text | no | placeholder "If different from contact person" |
| Telephone | tel | **yes** | field name is `form_fields[email]` (mislabelled internally) |
| Email | email | **yes** | |
| How can we help? | checkboxes | no | Companionship, Daily Living Support, Dementia Care, Recovery Care, Live-In Care, Transportation |
| Preferred Care Schedule | checkboxes | no | Monday to Sunday |
| Start Time | text | no | free text, no time picker |
| End Time | text | no | free text |
| Preferred Hourly Rate (Low) | text | no | placeholder "Minimum Rate ($)". On the contact page the label is "Preferred Hourly Rate Range (Low)" |
| (High) | text | no | placeholder "Maximum Rate ($)" |
| Message | textarea | no | |

### F2. Caregiver application form (careers page)

| Label (verbatim) | Type | Required | Notes |
|---|---|---|---|
| Applicant Name | text | no | |
| Telephone | tel | **yes** | |
| Email | email | **yes** | |
| How can you help? | checkboxes | no | same six services as F1 |
| Your Availability | checkboxes | no | Monday to Sunday |
| Start Time | text | no | |
| End Time | text | no | |
| Your Preferred Hourly Rate | text | no | placeholder "Low $" |
| Your Preferred Hourly Rate | text | no | placeholder "High $" (same label twice) |
| Please attach Your Resume and References | file | no | file upload |

Submit label: "Submit".

### F3. CCPA/CPRA opt-out request form (opt-out preferences page)

Name, Email, then checkboxes: "Global opt-out from selling and sharing my personal information and limiting the use or disclosure of sensitive personal information.", "Do not sell my personal information for cross-context behavioral advertising", "Limit the use of my sensitive personal information", "Request for access", "Right to be Forgotten", "Right to Data Portability".

---

## P1. Home: https://caremesa.com/

- **Title:** CareMesa - CareMesa
- **Meta description:** "Exceptional Care Starts with Happy Caregivers. Our clients and caregivers are our partners. Both set their own rates and schedules ensuring optimal care at all budget levels."
- **Canonical:** https://caremesa.com/

### Content, in page order

- **P1.1** H1 (rotating hero slide 1): "Care, Designed Together"
  - "We bring clients and caregivers together as partners, giving both the freedom to shape care that works for them."
- **P1.2** H1 (hero slide 2, the one in the OG image): "Exceptional Care Starts With Happy Caregivers"
  - "Our clients and caregivers are our partners. Both can set their own rates and schedules,  ensuring optimal care at all budget levels."
  - Inline request form F1 beside the headline, button "Let Us Help".
  - Note: the page has two `h1` elements.
- **P1.3** H2: "Discover the Difference: Personalized, Compassionate In-Home Care"
  - "In the quest for the ideal in-home care, we stand as your trusted partner. We know that the essence of exceptional care lies in the connection between caregiver and family, which is why we go above and beyond to pair your loved one with a caregiver who not only meets our high standards but also aligns with your family’s values and needs. Our caregivers, a vital part of our  family, are rigorously selected, trained, and insured, ensuring they provide the highest quality of care."
- **P1.4** H3: "All Things Home Care: Where Every Caregiver is Family and Every Client is Cherished"
  - "Our comprehensive range of services, from day-to-day assistance to personal care and companionship, is designed with your loved one’s needs in mind. We are committed to enhancing their quality of life and offering the support your family needs. Let us work together to develop a care plan that’s as unique as your loved one. Contact us today and take the first step towards peace of mind and exceptional in-home care."
  - Button "Discover more" to /services/
- **P1.5** H4: "Empowering Lives Through Dedicated and Compassionate Care Services"
  - "Discover Compassionate Care Tailored to Your Needs: Explore Our Range of Personalized Services Designed to Enrich the Lives of Your Loved Ones."
  - Button "Learn more" to /services/
- **P1.6** Service carousel, six cards. Every card and button links to /services/ (no per-service pages).
  1. **Companionship**: "Companionship Services offer engaging social interaction and practical assistance, enriching the lives of seniors with warmth and friendship."
  2. **In Home Care**: "Experience the convenience and comfort of personalized In-Home Care with All Things Home Care, where our clients receive the support, they need to thrive in their own space."
  3. **Recovery Care**: "Facilitate a smoother recovery at home with our Recovery Care, providing essential daily living support to ease the path back to health."
  4. **Dementia Care**: "Dementia Care offers empathetic support for daily activities, enhancing the quality of life for individuals navigating the complexities of dementia."
  5. **Live-In Care**: "With Live-In Care, enjoy the reassurance of 24/7 support from professional caregivers, ensuring safety, companionship, and a life lived fully at home."
  6. **Transportation**: "Navigate life's paths with ease; Transportation Service offers reliable, tailored rides, keeping you connected to what matters most."
  - Each card has a "Discover more" button.
- **P1.7** "Serving San Diego County" band (S4).

### Images

| ID | URL | Alt (verbatim) | What it shows |
|---|---|---|---|
| P1.i1 | /wp-content/uploads/2024/03/senior-people-stretching-in-retirement-home-1.jpg (1280x862) | none (CSS background) | Hero background: a group of seniors stretching arms overhead in a home setting, one in a wheelchair (seen in the OG image) |
| P1.i2 | /wp-content/uploads/2024/03/senior-care-assistant-and-older-woman.jpg | none (CSS background) | Second hero slide background: care assistant with an older woman (per filename) |
| P1.i3 | /wp-content/uploads/2024/03/couple-of-two-old-and-mature-people-at-home-using-phone-together-in-sofa-senior-use-smartphone.jpg | empty | Older couple on a sofa looking at a smartphone (per filename) |
| P1.i4 | /wp-content/uploads/2024/03/caregiver-or-healthcare-worker-with-senior-woman-patient-measuring-blood-glucose-indoors-.jpg | "caregiver-or-healthcare-worker-with-senior-woman-patient-measuring-blood-glucose-indoors" | Caregiver checking a senior woman's blood glucose (per filename). Used again on the Live-In card, the services page and the about page |
| P1.i5 | /wp-content/uploads/2024/03/senior-woman-holding-smart-vacuum-cleaner.jpg | "Senior woman working with aid on electronic device" | Companionship card. Alt text does not match the filename (a senior woman holding a robot vacuum) |
| P1.i6 | /wp-content/uploads/2024/03/smiling-senior-woman-and-young-social-worker-playing-with-jigsaw-puzzle.jpg | "miling-senior-woman-and-young-social-worker-playing-with-jigsaw-puzzle" (typo) | In Home Care card: senior woman and young worker doing a jigsaw puzzle |
| P1.i7 | /wp-content/uploads/2024/03/senior-woman-lying-in-nursing-home-bed.jpg | "senior-woman-lying-in-nursing-home-bed" | Recovery Care card |
| P1.i8 | /wp-content/uploads/2024/03/attractive-young-senior-asian-citizen-couple-sit-at-home-watercolor-painting-artwork.jpg | "Attractive young senior asian citizen couple sit at home watercolor painting artwork" | Dementia Care card: older couple painting watercolors |
| P1.i9 | /wp-content/uploads/2024/03/senior-woman-at-home-being-pushed-in-wheelchair-by-female-care-worker-in-uniform.jpg | "senior-woman-at-home-being-pushed-in-wheelchair-by-female-care-worker-in-uniform" | Transportation card |

All photos appear to be stock (stock-style filenames). None show identifiable CareMesa staff or clients.

### Contact details on this page

Phone 858-888-9632, email office@caremesa.com, address 330 Rancheros Drive, Ste 208, San Marcos, CA 92069, HCO# 374700246, Facebook, Instagram. No hours.

---

## P2. Our Services: https://caremesa.com/services/

- **Title:** Our Services - CareMesa
- **Meta description:** "Explore how our tailored services can provide not just support, but peace of mind and a pathway to enhanced living for you and your loved ones."

### Content, in page order

- **P2.1** H1: "Our Services"
- **P2.2** Heading: "Your Partner in Personalized Care Solutions"
  - "CareMesa is dedicated to enriching lives through a comprehensive suite of care services, designed with your specific needs and well-being in mind. Our approach combines personalized attention with a deep commitment to quality, offering everything from routine daily assistance to specialized care programs. Explore how our tailored services can provide not just support, but peace of mind and a pathway to enhanced living for you and your loved ones."
- **P2.3 Companionship** (each service block has a "Get Started Now" button)
  - "At CareMesa, our companionship services are designed to bring joy, assistance, and social engagement to the lives of seniors. Understanding the challenges of aging, we offer more than just help; we provide a friendly presence for those who might feel lonely or seek companionship. From driving to appointments, sharing stories, engaging in hobbies, to preparing meals, our caregivers are there to support and uplift. This service is ideal for seniors who cherish their independence but enjoy the reassurance of having someone there. By fostering genuine connections, we aim to enhance well-being, reduce feelings of isolation, and enrich the daily lives of those we serve. Experience the difference of CareMesa’s companionship, where every interaction is built on trust, respect, and friendship."
- **P2.4 In Home Care** (the form calls this service "Daily Living Support")
  - "CareMesa's In-Home Care provides personalized, non-medical assistance right in the comfort of your home. Our services are designed to support daily living activities such as eating, bathing, and managing medications, ensuring seniors maintain their independence with dignity. Beyond practical help, our caregivers enrich lives through companionship, social engagement, and cognitive activities, offering family caregivers reliable respite for peace of mind. Ideal for seniors who cherish their home environment but require a little extra help, our flexible care plans range from a few hours a week to 24/7 support, adapting seamlessly to your unique needs."
- **P2.5 Recovery Care**
  - "CareMesa's Recovery Care is designed to accelerate the healing process for seniors recuperating from illness or injury, right in the comfort of their own homes. Our care includes personalized assistance with daily living activities such as eating, bathing, and mobility, alongside essential housekeeping support. By offering care in a familiar environment, we not only alleviate the caregiving burden on families but also provide a cost-effective alternative to inpatient recovery. Our goal is to ensure a smooth, comfortable recovery journey, surrounded by the comforts of home and family."
- **P2.6 Dementia Care**
  - "As dementia progresses, individuals often encounter challenges with memory, thinking, and daily tasks, impacting their ability to manage everyday activities. CareMesa's Dementia Care provides compassionate assistance with personal care needs like bathing, grooming, and dressing, ensuring dignity and comfort for those affected. Our approach is designed to support not just the physical aspects of dementia but also to address the emotional and psychological changes, offering a nurturing environment for both individuals and their families."
- **P2.7 Live-In Care**
  - "CareMesa's Live-In Care offers continuous, personalized support in your own home, perfect for anyone requiring full-time assistance. Our trained caregivers provide companionship, manage household tasks, and ensure medication and nutritional needs are met, all while you enjoy the comfort and familiarity of your home environment. Live-In Care is flexible, available for short or extended periods, and designed to maintain your independence, prevent isolation, and keep you connected to your community. With CareMesa, peace of mind comes from knowing professional care is always there, allowing you to live life on your terms."
- **P2.8 Transportation**
  - "CareMesa's Transportation Service breaks down barriers to mobility, offering reliable, safe, and personalized transportation solutions. Whether it's attending medical appointments, social events, or running errands, our friendly drivers ensure you or your loved ones can navigate daily life with ease and independence. Our commitment to convenience and freedom means every journey is more than just a ride—it's a step towards maintaining an active, fulfilling lifestyle. With CareMesa, you're in capable hands, ready to go wherever life takes you, without stress or worry."
- **P2.9** Heading: "How it works", six numbered steps (numbers are images):
  1. "Tell Us What You Need": "Every great partnership begins with a conversation. Reach out to us with your care needs, big or small, and let's start crafting a solution together."
  2. "Personal Assessment": "Every great partnership begins with a conversation. Reach out to us with your care needs, big or small, and let's start crafting a solution together." (copy duplicated from step 1, placeholder)
  3. "Custom Careplan Creation": "Every great partnership begins with a conversation. Reach out to us with your care needs, big or small, and let's start crafting a solution together." (duplicated again)
  4. "Caregiver Match": "With your care plan in hand, we match you with the most suitable caregivers from our team. Our matching process considers skills, personality, and your preferences to ensure compatibility."
  5. "Start Your Care": "With the right caregiver in place, your care services begin. We aim for a seamless integration into your home life, prioritizing comfort and familiarity."
  6. "Continuous Care Evaluation": "Your care journey is continually refined through periodic evaluations, ensuring your care strategy evolves with you, providing lasting support and satisfaction."
- **P2.10** Heading: "Ask Us Anything", FAQ accordion with `FAQPage` JSON-LD. Ten questions; text is identical to the about page FAQ (P3.8), listed there.
- **P2.11** Heading: "Where Compassionate Care Meets Individual Needs", button "Let Us Help".

### Images

| ID | URL | Alt (verbatim) | What it shows |
|---|---|---|---|
| P2.i1 | /wp-content/uploads/2024/03/nurse-healthcare-and-retirement-with-a-senior-woman-and-carer-in-a-home-for-health-care-and-welln.jpg | none (CSS background) | Page header: carer with a senior woman at home (per filename) |
| P2.i2 | /wp-content/uploads/2024/03/a-health-visitor-talking-to-a-sick-senior-woman-sitting-on-bed-at-home-.jpg | "A health visitor talking to a sick senior woman sitting on bed at home." | Companionship block |
| P2.i3 to i7 | same files as P1.i6, P1.i7, P1.i8, P1.i4, P1.i9 | same alts | In Home Care, Recovery, Dementia, Live-In, Transportation blocks |
| P2.i8 to i13 | /wp-content/uploads/2024/04/1-circle_hires.png to 6-circle_hires.png | empty | Numbered circles 1 to 6 for How it works |

---

## P3. About Us: https://caremesa.com/about-us/

- **Title:** About Us - CareMesa
- **Meta description:** "At CareMesa, we pride ourselves on being a locally owned and operated pioneer in home health care, bringing a personal touch to each interaction." (note: "home health care" here, "home care" on the page)

### Content, in page order

- **P3.1** H1: "About Us"
- **P3.2** Heading: "We are dedicated to maintaining quality in personal care."
  - "At Care Mesa, we pride ourselves on being a locally owned and operated pioneer in home care, bringing a personal touch to each interaction. Unlike other home care agencies, we employ our caregivers directly, ensuring that each one is bonded and insured, providing peace of mind to all parties involved."
  - "We distinguish ourselves through our flexible approach, allowing caregivers and clients the autonomy to set their own hours and rates. This autonomy, combined with our unwavering commitment to quality care, creates a nurturing environment where dignity and respect flourish."
  - "Discover what sets us apart in the world of home care. Here, the right people and the right approach converge to create not just a service, but a community where every interaction is built on a foundation of dignity and respect. Join us at Care Mesa, where we transform everyday care into extraordinary experience."
  - Button "Let Us Help"
- **P3.3** Heading: "Strengthening our local roots"
  - "As a locally owned and operated entity, Care Mesa is committed to the well-being of our community. Our tailored in-home care services are designed with a local touch, aiming to support not just our clients but also enrich the broader community we call home. This commitment ensures we offer care that’s not only personal but also positively impacts our local area, fostering a supportive environment for everyone."
- **P3.4** Heading: "Our Vision"
  - "At Care Mesa, we believe care is more than just a service—it’s a true partnership. We bring clients and caregivers together in supportive, respectful relationships, empowering both to shape care that fits their lives, needs, and daily routines. As a locally owned and operated home care provider, we are committed to building trust, fostering connection, and nurturing a sense of well-being for everyone we serve. Our goal is simple: to create care experiences that feel personal, reliable, and compassionate, so that every individual can live safely, comfortably, and with dignity at home."
- **P3.5** Heading: "Our Mission"
  - "Our mission at Care Mesa is to elevate the standard of home care through personalized, compassionate solutions. We empower clients and caregivers to shape care around their schedules and needs, creating partnerships that are flexible, meaningful, and truly tailored. This approach supports the health and happiness of our clients while fostering a balanced, fulfilling environment for caregivers. Together, we bring peace of mind and a higher level of care, making a real difference in the lives of the people in our community."
- **P3.6** Heading: "Start your care journey today"
  - "Connect with us now for a personalized care plan / that feels like family."
  - Button "Discover more"
- **P3.7** Heading: "FAQ" / "Ask Us Anything"
- **P3.8** FAQ (same ten as P2.10):
  1. **What services does CareMesa offer?** "CareMesa provides a wide range of services including companionship, assistance with daily living activities, specialized dementia care, recovery care following hospital stays, live-in care for round-the-clock support, and transportation services for errands and appointments."
  2. **How does CareMesa ensure the quality of its caregivers?** "All our caregivers undergo thorough background checks and are bonded and insured to ensure the highest levels of trust and safety. Additionally, they receive ongoing training to maintain excellence in care."
  3. **Can I choose my own caregiver with CareMesa?** "Absolutely! CareMesa encourages clients to interview potential caregivers to find the best match. We believe in creating partnerships that are both fulfilling and supportive for everyone involved."
  4. **How does the pricing work at CareMesa?** "At CareMesa, caregivers set their own rates, allowing for flexibility and transparency in pricing. We work with you to find a rate that fits your budget and matches you with caregivers who meet your financial and care needs."
  5. **What makes CareMesa different from other caregiving services?** "Our unique approach focuses on creating a community where caregivers are happy and empowered, as they set their own schedules and rates. We believe happier caregivers provide better care, fostering a positive environment for both clients and caregivers."
  6. **How do I get started with CareMesa?** "Getting started is easy! Simply contact us with your desired rate and schedule, and we will match you with our happiest caregivers. After interviewing and selecting your caregiver, we handle all the administrative details, so you can focus on what’s important."
  7. **What if my care needs change over time?** "CareMesa is flexible and responsive to changing care needs. Whether you require more specialized care, additional hours, or different services, we are here to adjust your care plan as needed."
  8. **Is CareMesa available for emergency or short-notice care needs?** "Yes, we strive to accommodate emergency and short-notice requests to the best of our ability, ensuring you have the support you need, when you need it."
  9. **How does CareMesa support clients with dementia?** "We offer specialized dementia care services, with caregivers trained in the latest dementia care techniques, ensuring compassionate, knowledgeable support tailored to the unique challenges of memory care."
  10. **What happens if my caregiver is unavailable?** "In the rare event your caregiver is unavailable, CareMesa works swiftly to provide a qualified temporary replacement to ensure uninterrupted care for you or your loved one."
- **P3.9** Heading: "LET’S TALK ABOUT YOUR CARE NEEDS."
  - "Begin the conversation now and discover the difference personalized, / compassionate care can make for you and your loved ones."
  - Button "Let Us Help"

### Images

| ID | URL | Alt (verbatim) | What it shows |
|---|---|---|---|
| P3.i1 | /wp-content/uploads/2024/03/female-healthcare-worker-filling-in-a-form-with-a-senior-woman-during-a-home-health-visit.jpg | "Female healthcare worker filling in a form with a senior woman during a home health visit" | Worker and senior woman filling in a form at home |
| P3.i2 | same as P1.i4 | same | Blood glucose check |

---

## P4. Contact Us: https://caremesa.com/contact/

- **Title:** Contact Us - CareMesa
- **Meta description:** "Contact Us Reach out anytime, 24/7 to schedule your free consultation Begin your path to compassionate and dedicated care with Care Mesa, where we extend beyond services to become part of your family, offering support every moment of the day. Our commitment to you is unwavering, whether you're seeking answers, need advice, or are ready" (auto-generated, truncated)

### Content, in page order

- **P4.1** H1: "Contact Us"
- **P4.2** Heading: "Reach out anytime, 24/7 / to schedule your free consultation"
  - "Begin your path to compassionate and dedicated care with Care Mesa, where we extend beyond services to become part of your family, offering support every moment of the day. Our commitment to you is unwavering, whether you’re seeking answers, need advice, or are ready to embark on your care journey. We’re accessible 24/7 to ensure we’re here when you need us."
  - "Feel free to reach out through the form provided or call us anytime. Our team is always ready to listen and discuss how we can positively impact your life."
- **P4.3** Heading: "Get Started with CareMesa"
  - **Location**: "330 Rancheros Drive, Ste 208 / San Marcos, CA 92069" (Google Maps place link)
  - **Email us 24/7**: "office@caremesa.com" (href `mailto:office@caremesa.com,%20Scott.chiv@caremesa.com`)
  - **Call us 24/7**: "Phone : 858-888-9632"
  - **Office Hours**: "Monday - Friday: 9 am to 5 pm" / "Saturday & Sunday: Closed"
- **P4.4** Form F1, submit "Send Message".

### Images

None besides the logo.

---

## P5. Careers: https://caremesa.com/careers/

- **Title:** Careers - CareMesa
- **Meta description:** "Whether you are an experienced caregiver or someone driven by a genuine passion for helping others, consider launching your career with us."

### Content, in page order

- **P5.1** H1: "Careers"
- **P5.2** Heading: "Transform Your Passion for Care / into a Rewarding Career"
- **P5.3** "Join Our Mission at CareMesa"
  - "At CareMesa, we are on a mission to redefine home care by integrating every service with a unique blend of empathy, expertise, and excellence. We are eager to welcome compassionate individuals who are dedicated to making a profound impact in the lives of our clients. Whether you are an experienced caregiver or someone driven by a genuine passion for helping others, consider launching your career with us."
- **P5.4** "The CareMesa Difference"
  - "Being a part of CareMesa is more than just a job—it’s a calling. We look for people who are committed to providing dignified, comfortable, and safe care, enabling our clients to enjoy the independence of living in their own homes. What sets CareMesa apart from others in the industry is our commitment to treating you not as a subcontractor, but as a valued employee. You are fully bonded and insured, safeguarding your peace of mind as you care for others."
- **P5.5** "Why Join CareMesa?"
  - "CareMesa stands out as a community where caregivers are genuinely valued, supported, and respected. We not only offer a job, but a pathway to fulfill your passion for caregiving. By joining our team, you become an integral part of a family that is committed to improving lives and making a tangible difference. One of the unique advantages of working with us is the flexibility to set your own hours and rates, empowering you to work in a way that best fits your lifestyle and goals."
  - "If you’re ready to embrace a role that offers more than just a paycheck—where your professional skills and compassionate heart are celebrated—then we’d love to hear from you. Apply today to start your journey with CareMesa, where every day presents a new opportunity to deliver comfort, companionship, and care to those who need it most."
- **P5.6** Heading: "Join our team"
  - Location, "Email us" office@caremesa.com, "Call us" "Phone : 858-888-9632"
  - Form F2, submit "Submit"
- **P5.7** "What We Look For:"
  - "Experience & Heart: While previous caregiving experience, certifications like CNA or CHHA are highly valued, what truly matters to us is your commitment to providing heartfelt care. We welcome solid references to showcase your dedication."
  - "Licensing and Mobility: A valid driver’s license, up-to-date auto registration, and appropriate insurance coverage are needed for roles requiring transportation."
  - "Communication Skills: Proficiency in English reading, writing, and speaking ensures clear communication with our clients and team."
  - "Health and Safety Compliance: Applicants must successfully pass a TB test and undergo a comprehensive criminal background check to uphold our clients’ safety and health standards."
  - "Legal Work Authorization: Eligibility to work in the U.S. is a must to comply with legal requirements."

### Images

None besides the logo.

---

## P6. Privacy Policy: https://caremesa.com/privacy-policy/

- **Title:** Privacy Policy - CareMesa
- **Meta description:** first two sentences of the policy, run together.
- Generated with generateprivacypolicy.com. Mentions Google DoubleClick DART cookies, advertising partners and "www.website.com" (template leftover). It does not mention Google Analytics, the request form, the caregiver form, resume uploads, CCPA/CPRA rights, or a contact address.

Full text (verbatim, links in angle brackets):

```text
data-elementor-id="174" class="elementor elementor-174" data-elementor-post-type="page">

# Privacy Policy
At Care Mesa, accessible from caremesa.com, one of our main priorities is the privacy of our visitors. This Privacy Policy document contains types of information that is collected and recorded by Care Mesa and how we use it.
If you have additional questions or require more information about our Privacy Policy, do not hesitate to contact us. Our Privacy Policy was created with the help of the Privacy Policy Generator <https://www.generateprivacypolicy.com/>.

## Log Files
Care Mesa follows a standard procedure of using log files. These files log visitors when they visit websites. All hosting companies do this and a part of hosting services’ analytics. The information collected by log files include internet protocol (IP) addresses, browser type, Internet Service Provider (ISP), date and time stamp, referring/exit pages, and possibly the number of clicks. These are not linked to any information that is personally identifiable. The purpose of the information is for analyzing trends, administering the site, tracking users’ movement on the website, and gathering demographic information.

## Cookies and Web Beacons
Like any other website, Care Mesa uses “cookies”. These cookies are used to store information including visitors’ preferences, and the pages on the website that the visitor accessed or visited. The information is used to optimize the users’ experience by customizing our web page content based on visitors’ browser type and/or other information.

## Google DoubleClick DART Cookie
Google is one of a third-party vendor on our site. It also uses cookies, known as DART cookies, to serve ads to our site visitors based upon their visit to www.website.com and other sites on the internet. However, visitors may choose to decline the use of DART cookies by visiting the Google ad and content network Privacy Policy at the following URL – https://policies.google.com/technologies/ads <https://policies.google.com/technologies/ads>

## Our Advertising Partners
Some of advertisers on our site may use cookies and web beacons. Our advertising partners are listed below. Each of our advertising partners has their own Privacy Policy for their policies on user data. For easier access, we hyperlinked to their Privacy Policies below.
- 
Google
https://policies.google.com/technologies/ads <https://policies.google.com/technologies/ads>

## Privacy Policies
You may consult this list to find the Privacy Policy for each of the advertising partners of Care Mesa.
Third-party ad servers or ad networks uses technologies like cookies, JavaScript, or Web Beacons that are used in their respective advertisements and links that appear on Care Mesa, which are sent directly to users’ browser. They automatically receive your IP address when this occurs. These technologies are used to measure the effectiveness of their advertising campaigns and/or to personalize the advertising content that you see on websites that you visit.
Note that Care Mesa has no access to or control over these cookies that are used by third-party advertisers.

## Third Party Privacy Policies
Care Mesa’s Privacy Policy does not apply to other advertisers or websites. Thus, we are advising you to consult the respective Privacy Policies of these third-party ad servers for more detailed information. It may include their practices and instructions about how to opt-out of certain options.
You can choose to disable cookies through your individual browser options. To know more detailed information about cookie management with specific web browsers, it can be found at the browsers’ respective websites. What Are Cookies?

## Children’s Information
Another part of our priority is adding protection for children while using the internet. We encourage parents and guardians to observe, participate in, and/or monitor and guide their online activity.
Care Mesa does not knowingly collect any Personal Identifiable Information from children under the age of 13. If you think that your child provided this kind of information on our website, we strongly encourage you to contact us immediately and we will do our best efforts to promptly remove such information from our records.

## Online Privacy Policy Only
This Privacy Policy applies only to our online activities and is valid for visitors to our website with regards to the information that they shared and/or collect in Care Mesa. This policy is not applicable to any information collected offline or via channels other than this website.

## Consent
By using our website, you hereby consent to our Privacy Policy and agree to its Terms and Conditions.
```

---

## P7. Terms and Conditions: https://caremesa.com/terms-of-service/

- **Title:** Terms and Conditions - CareMesa
- **Meta description:** "These terms and conditions outline the rules and regulations for the use of Care Mesa, Inc.'s website, located at caremesa.com. Welcome to Care Mesa! By accessing the site, you accept these terms and conditions."
- Generator template about website use (cookies, license, hyperlinking, iFrames, content liability, reservation of rights, link removal, disclaimer). Nothing about care services.

Full text:

```text
data-elementor-id="172" class="elementor elementor-172" data-elementor-post-type="page">

# Terms and Conditions
Welcome to Care Mesa!
These terms and conditions outline the rules and regulations for the use of Care Mesa, Inc.’s Website, located at caremesa.com.
By accessing this website we assume you accept these terms and conditions. Do not continue to use Care Mesa if you do not agree to take all of the terms and conditions stated on this page.
The following terminology applies to these Terms and Conditions, Privacy Statement and Disclaimer Notice and all Agreements: “Client”, “You” and “Your” refers to you, the person log on this website and compliant to the Company’s terms and conditions. “The Company”, “Ourselves”, “We”, “Our” and “Us”, refers to our Company. “Party”, “Parties”, or “Us”, refers to both the Client and ourselves. All terms refer to the offer, acceptance and consideration of payment necessary to undertake the process of our assistance to the Client in the most appropriate manner for the express purpose of meeting the Client’s needs in respect of provision of the Company’s stated services, in accordance with and subject to, prevailing law of us. Any use of the above terminology or other words in the singular, plural, capitalization and/or he/she or they, are taken as interchangeable and therefore as referring to same.

### Cookies
We employ the use of cookies. By accessing Care Mesa, you agreed to use cookies in agreement with the Care Mesa, Inc.’s Privacy Policy.
Most interactive websites use cookies to let us retrieve the user’s details for each visit. Cookies are used by our website to enable the functionality of certain areas to make it easier for people visiting our website. Some of our affiliate/advertising partners may also use cookies.

### License
Unless otherwise stated, Care Mesa, Inc. and/or its licensors own the intellectual property rights for all material on Care Mesa. All intellectual property rights are reserved. You may access this from Care Mesa for your own personal use subjected to restrictions set in these terms and conditions.
You must not:
- Republish material from Care Mesa
- Sell, rent or sub-license material from Care Mesa
- Reproduce, duplicate or copy material from Care Mesa
- Redistribute content from Care Mesa
This Agreement shall begin on the date hereof.
Parts of this website offer an opportunity for users to post and exchange opinions and information in certain areas of the website. Care Mesa, Inc. does not filter, edit, publish or review Comments prior to their presence on the website. Comments do not reflect the views and opinions of Care Mesa, Inc.,its agents and/or affiliates. Comments reflect the views and opinions of the person who post their views and opinions. To the extent permitted by applicable laws, Care Mesa, Inc. shall not be liable for the Comments or for any liability, damages or expenses caused and/or suffered as a result of any use of and/or posting of and/or appearance of the Comments on this website.
Care Mesa, Inc. reserves the right to monitor all Comments and to remove any Comments which can be considered inappropriate, offensive or causes breach of these Terms and Conditions. Our Terms and Conditions were created with the help of the Terms Conditions Generator <https://www.terms-conditions-generator.com>.
You warrant and represent that:
- You are entitled to post the Comments on our website and have all necessary licenses and consents to do so;
- The Comments do not invade any intellectual property right, including without limitation copyright, patent or trademark of any third party;
- The Comments do not contain any defamatory, libelous, offensive, indecent or otherwise unlawful material which is an invasion of privacy
- The Comments will not be used to solicit or promote business or custom or present commercial activities or unlawful activity.
You hereby grant Care Mesa, Inc. a non-exclusive license to use, reproduce, edit and authorize others to use, reproduce and edit any of your Comments in any and all forms, formats or media.

### Hyperlinking to our Content
The following organizations may link to our Website without prior written approval:
- Government agencies;
- Search engines;
- News organizations;
- Online directory distributors may link to our Website in the same manner as they hyperlink to the Websites of other listed businesses; and
- System wide Accredited Businesses except soliciting non-profit organizations, charity shopping malls, and charity fundraising groups which may not hyperlink to our Web site.
These organizations may link to our home page, to publications or to other Website information so long as the link: (a) is not in any way deceptive; (b) does not falsely imply sponsorship, endorsement or approval of the linking party and its products and/or services; and (c) fits within the context of the linking party’s site.
We may consider and approve other link requests from the following types of organizations:
- commonly-known consumer and/or business information sources;
- dot.com community sites;
- associations or other groups representing charities;
- online directory distributors;
- internet portals;
- accounting, law and consulting firms; and
- educational institutions and trade associations.
We will approve link requests from these organizations if we decide that: (a) the link would not make us look unfavorably to ourselves or to our accredited businesses; (b) the organization does not have any negative records with us; (c) the benefit to us from the visibility of the hyperlink compensates the absence of Care Mesa, Inc.; and (d) the link is in the context of general resource information.
These organizations may link to our home page so long as the link: (a) is not in any way deceptive; (b) does not falsely imply sponsorship, endorsement or approval of the linking party and its products or services; and (c) fits within the context of the linking party’s site.
If you are one of the organizations listed in paragraph 2 above and are interested in linking to our website, you must inform us by sending an e-mail to Care Mesa, Inc.. Please include your name, your organization name, contact information as well as the URL of your site, a list of any URLs from which you intend to link to our Website, and a list of the URLs on our site to which you would like to link. Wait 2-3 weeks for a response.
Approved organizations may hyperlink to our Website as follows:
- By use of our corporate name; or
- By use of the uniform resource locator being linked to; or
- By use of any other description of our Website being linked to that makes sense within the context and format of content on the linking party’s site.
No use of Care Mesa, Inc.’s logo or other artwork will be allowed for linking absent a trademark license agreement.

### iFrames
Without prior approval and written permission, you may not create frames around our Webpages that alter in any way the visual presentation or appearance of our Website.

### Content Liability
We shall not be hold responsible for any content that appears on your Website. You agree to protect and defend us against all claims that is rising on your Website. No link(s) should appear on any Website that may be interpreted as libelous, obscene or criminal, or which infringes, otherwise violates, or advocates the infringement or other violation of, any third party rights.

### Reservation of Rights
We reserve the right to request that you remove all links or any particular link to our Website. You approve to immediately remove all links to our Website upon request. We also reserve the right to amen these terms and conditions and it’s linking policy at any time. By continuously linking to our Website, you agree to be bound to and follow these linking terms and conditions.

### Removal of links from our website
If you find any link on our Website that is offensive for any reason, you are free to contact and inform us any moment. We will consider requests to remove links but we are not obligated to or so or to respond to you directly.
We do not ensure that the information on this website is correct, we do not warrant its completeness or accuracy; nor do we promise to ensure that the website remains available or that the material on the website is kept up to date.

### Disclaimer
To the maximum extent permitted by applicable law, we exclude all representations, warranties and conditions relating to our website and the use of this website. Nothing in this disclaimer will:
- limit or exclude our or your liability for death or personal injury;
- limit or exclude our or your liability for fraud or fraudulent misrepresentation;
- limit any of our or your liabilities in any way that is not permitted under applicable law; or
- exclude any of our or your liabilities that may not be excluded under applicable law.
The limitations and prohibitions of liability set in this Section and elsewhere in this disclaimer: (a) are subject to the preceding paragraph; and (b) govern all liabilities arising under the disclaimer, including liabilities arising in contract, in tort and for breach of statutory duty.
As long as the website and the information and services on the website are provided free of charge, we will not be liable for any loss or damage of any nature.
```

---

## P8. Disclaimer: https://caremesa.com/disclaimer/

- **Title:** Disclaimer - CareMesa
- **Meta description:** "All the information on this website - caremesa.com - is published in good faith and for general information purpose only."

Full text:

```text
data-elementor-id="170" class="elementor elementor-170" data-elementor-post-type="page">

# Disclaimer
If you require any more information or have any questions about our site’s disclaimer, please feel free to contact us. Our Disclaimer was generated with the help of the Disclaimer Generator <https://www.disclaimergenerator.org/>

## Disclaimers for Care Mesa
All the information on this website – caremesa.com – is published in good faith and for general information purpose only. Care Mesa does not make any warranties about the completeness, reliability and accuracy of this information. Any action you take upon the information you find on this website (Care Mesa), is strictly at your own risk. Care Mesa will not be liable for any losses and/or damages in connection with the use of our website.
From our website, you can visit other websites by following hyperlinks to such external sites. While we strive to provide only quality links to useful and ethical websites, we have no control over the content and nature of these sites. These links to other websites do not imply a recommendation for all the content found on these sites. Site owners and content may change without notice and may occur before we have the opportunity to remove a link which may have gone ‘bad’.
Please be also aware that when you leave our website, other sites may have different privacy policies and terms which are beyond our control. Please be sure to check the Privacy Policies of these sites as well as their “Terms of Service” before engaging in any business or uploading any information.

## Consent
By using our website, you hereby consent to our disclaimer and agree to its terms.

## Update
Should we update, amend or make any changes to this document, those changes will be prominently posted here.
```

---

## P9. Opt-out preferences (cookie policy): https://caremesa.com/opt-out-preferences/

- **Title:** Opt-out preferences - CareMesa
- Complianz-generated US cookie policy, "last changed on January 16, 2026", "synchronized with cookiedatabase.org on April 28, 2024". Contains form F3. The contact email in section 7 reads "office@ex.comcaremesa.com" (typo).

Full text:

```text
id="content" class="site-main post-816 page type-page status-publish hentry">

# Opt-out preferences

This page was last changed on January 16, 2026, last checked on January 16, 2026 and applies to citizens and legal permanent residents of the United States. 

## 1. Introduction
Our website, https://caremesa.com <https://caremesa.com> (hereinafter: "the website") uses cookies and other related technologies (for convenience all technologies are referred to as "cookies"). Cookies are also placed by third parties we have engaged. In the document below we inform you about the use of cookies on our website.
We do not sell or share personal information to third parties for monetary consideration; however, we may disclose certain personal information to third parties under circumstances that might be deemed a “sale” or ”Sharing” for residents of California (CPRA).
We respect and understand that you may want to be sure that your personal information is not being sold or shared. You may request that we exclude your personal information from such arrangements, or direct us to limit the use and disclosure of possible sensitive personal information, by entering your name and email address below. You may need to provide additional identifying information before we can process your request.

 × Name
 Name 
 Email 
 Global opt-out from selling and sharing my personal information and limiting the use or disclosure of sensitive personal information. 
 Do not sell my personal information for cross-context behavioral advertising 
 Limit the use of my sensitive personal information 
 Request for access 
 Right to be Forgotten 
 Right to Data Portability 

## 2. Cookies
When you visit our website it can be necessary to store and/or read certain data from your device by using technologies such as cookies.

### 2.1 Technical or functional cookies
Some cookies ensure that certain parts of the website work properly and that your user preferences remain known. By placing functional cookies, we make it easier for you to visit our website. This way, you do not need to repeatedly enter the same information when visiting our website and, for example, the items remain in your shopping cart until you have paid. We may place these cookies without your consent.

### 2.2 Statistics cookies
We use statistics cookies to optimize the website experience for our users. With these statistics cookies we get insights in the usage of our website.

### 2.3 Marketing/Tracking cookies
Marketing/Tracking cookies are cookies or any other form of local storage, used to create user profiles to display advertising or to track the user on this website or across several websites for similar marketing purposes.

### 2.4 Social media
On our website, we have included content from Instagram and Facebook to promote web pages (e.g. “like”, “pin”) or share (e.g. “tweet”) on social networks like Instagram and Facebook. This content is embedded with code derived from Instagram and Facebook and places cookies. This content might store and process certain information for personalized advertising.
Please read the privacy statement of these social networks (which can change regularly) to read what they do with your (personal) data which they process using these cookies. The data that is retrieved is anonymized as much as possible. Instagram and Facebook are located in the United States.

## 3. Placed cookies

Most of these technologies have a function, a purpose, and an expiration period.
- Purpose is "the Why" behind the function. Maybe the data is stored because it is needed for statistics.
- The expiration period shows the length of the period the used technology can “store or read certain data."

### Elementor
Statistics (anonymous) Consent to service elementor 

#### Usage

#### Sharing data
This data is not shared with third parties.

#### Statistics (anonymous)

##### Name
elementor <https://cookiedatabase.org/cookie/unknown-service/elementor/>

##### Expiration
persistent

##### Function
Store performed actions on the website 

### WordPress
Functional Consent to service wordpress 

#### Usage

#### Sharing data
This data is not shared with third parties.

#### Functional

##### Name
WP_PREFERENCES_USER_* <https://cookiedatabase.org/cookie/unknown-service/wp_preferences_user_/>

##### Expiration
persistent

##### Function
Store user preferences

##### Name
wpEmojiSettingsSupports <https://cookiedatabase.org/cookie/unknown-service/wpemojisettingssupports/>

##### Expiration
session

##### Function
Store browser details

##### Name
wp-settings-* <https://cookiedatabase.org/cookie/unknown-service/wp-settings/>

##### Expiration
persistent

##### Function
Store user preferences

##### Name
wp-settings-time-* <https://cookiedatabase.org/cookie/unknown-service/wp-settings-time/>

##### Expiration
1 year

##### Function
Store user preferences

##### Name
wordpress_test_cookie <https://cookiedatabase.org/cookie/unknown-service/wordpress_test_cookie/>

##### Expiration
session

##### Function
Read if cookies can be placed

##### Name
wordpress_logged_in_* <https://cookiedatabase.org/cookie/unknown-service/wordpress_logged_in_/>

##### Expiration
persistent

##### Function
Store logged in users 

### Complianz
Functional Consent to service complianz 

#### Usage

#### Sharing data
This data is not shared with third parties. For more information, please read the Complianz Privacy Statement <https://complianz.io/legal/privacy-statement/>.

#### Functional

##### Name
cmplz_functional <https://cookiedatabase.org/cookie/unknown-service/cmplz_functional/>

##### Expiration
365 days

##### Function
Store cookie consent preferences

##### Name
cmplz_statistics <https://cookiedatabase.org/cookie/unknown-service/cmplz_statistics/>

##### Expiration
365 days

##### Function
Store cookie consent preferences

##### Name
cmplz_preferences <https://cookiedatabase.org/cookie/unknown-service/cmplz_preferences/>

##### Expiration
365 days

##### Function
Store cookie consent preferences

##### Name
cmplz_marketing <https://cookiedatabase.org/cookie/unknown-service/cmplz_marketing/>

##### Expiration
365 days

##### Function
Store cookie consent preferences

##### Name
cmplz_consented_services <https://cookiedatabase.org/cookie/unknown-service/cmplz_consented_services/>

##### Expiration
365 days

##### Function
Store cookie consent preferences

##### Name
cmplz_policy_id <https://cookiedatabase.org/cookie/unknown-service/cmplz_policy_id/>

##### Expiration
365 days

##### Function
Store accepted cookie policy ID

##### Name
cmplz_banner-status <https://cookiedatabase.org/cookie/unknown-service/cmplz_banner-status/>

##### Expiration
365 days

##### Function
Store if the cookie banner has been dismissed 

### Google Analytics
Statistics Consent to service google-analytics 

#### Usage

#### Sharing data
This data is not shared with third parties.

#### Statistics

##### Name
_ga <https://cookiedatabase.org/cookie/unknown-service/_ga/>

##### Expiration
2 years

##### Function
Store and count pageviews

##### Name
_ga_* <https://cookiedatabase.org/cookie/unknown-service/_ga_/>

##### Expiration
1 year

##### Function
Store and count pageviews 

### Miscellaneous
Purpose pending investigation Consent to service miscellaneous 

#### Usage

#### Sharing data
Sharing of data is pending investigation

#### Purpose pending investigation

##### Name
e_event-tracker

##### Expiration

##### Function

##### Name
e_kit-elements-defaults

##### Expiration

##### Function

##### Name
_fbp

##### Expiration

##### Function

##### Name
loglevel

##### Expiration

##### Function

##### Name
activetab

##### Expiration

##### Function

##### Name
ai_promotion_introduction_editor_session_key

##### Expiration

##### Function

##### Name
mapbox.eventData:Z29kYWRkeQ==

##### Expiration

##### Function

##### Name
mapbox.eventData.uuid:Z29kYWRkeQ==

##### Expiration

##### Function

##### Name
_tccl_visitor

##### Expiration

##### Function

##### Name
cookie_warning_dismissed

##### Expiration

##### Function

##### Name
cookie_terms_accepted

##### Expiration

##### Function

##### Name
dps_site_id

##### Expiration

##### Function

##### Name
sq_sla

##### Expiration

##### Function

##### Name
sq_country

##### Expiration

##### Function

##### Name
sq_language

##### Expiration

##### Function

##### Name
wp_lang

##### Expiration

##### Function

##### Name
adobeCleanFontAdded

##### Expiration

##### Function

##### Name
mp_gen_new_tab_id_mixpanel_150605b3b9f979922f2ac5a52e2dcfe9

##### Expiration

##### Function

##### Name
mp_tab_id_mixpanel_150605b3b9f979922f2ac5a52e2dcfe9

##### Expiration

##### Function

## 4. Browser and Device based Consent
When you visit our website for the first time, we will show you a pop-up with an explanation about cookies. You do have the right to opt-out and to object against the further use of non-functional cookies.

### 4.1 Manage your opt-out preferences
You have loaded the Cookie Policy without javascript support. On AMP, you can use the manage consent button on the bottom of the page.

## 5. Enabling/disabling and deleting cookies
You can use your internet browser to automatically or manually delete cookies. You can also specify that certain cookies may not be placed. Another option is to change the settings of your internet browser so that you receive a message each time a cookie is placed. For more information about these options, please refer to the instructions in the Help section of your browser.
Please note that our website may not work properly if all cookies are disabled. If you do delete the cookies in your browser, they will be placed again after your consent when you visit our website again.

## 6. Your rights with respect to personal data
You have the following rights with respect to your personal data:
- you may submit a request for access to the data we process about you;
- you may object to the processing;
- you may request an overview, in a commonly used format, of the data we process about you;
- you may request correction or deletion of the data if it is incorrect or not or no longer relevant, or to ask to restrict the processing of the data.
To exercise these rights, please contact us. Please refer to the contact details at the bottom of this Cookie Policy. If you have a complaint about how we handle your data, we would like to hear from you.
For more information about your rights with respect to personal data, please refer to our Privacy Statement <https://caremesa.com/privacy-policy/>

## 7. Contact details
For questions and/or comments about our Cookie Policy and this statement, please contact us by using the following contact details:
Care Mesa, Inc.
 330 Rancheros Drive, Ste 208,
 San Marcos, CA 92069
 United States
 Website: https://caremesa.com <https://caremesa.com>
 Email: office@ex.comcaremesa.com
 Phone number: 858-888-9632
This Cookie Policy was synchronized with cookiedatabase.org <https://cookiedatabase.org/> on April 28, 2024.
```

---

## Contact facts (all pages combined)

| Fact | Value | Where |
|---|---|---|
| Legal name | Care Mesa, Inc. | footer, terms, cookie policy |
| Brand name | CareMesa (also written "Care Mesa") | everywhere |
| Phone | 858-888-9632 (`tel:8588889632`, JSON-LD `+18588889632`) | header, footer, contact, careers |
| Email (shown) | office@caremesa.com | footer, contact, careers |
| Email (hidden in hrefs) | scott@carimesa.com (misspelled domain), Scott.chiv@caremesa.com | footer mailto, contact mailto |
| Address | 330 Rancheros Drive, Ste 208, San Marcos, CA 92069 | footer, contact, careers, cookie policy |
| Map | Google Maps place, lat 33.1391623, lng -117.156576 | footer, contact |
| Hours | Monday - Friday: 9 am to 5 pm; Saturday & Sunday: Closed | contact only |
| Availability claim | "24/7" (call, email, "accessible 24/7") | contact |
| License | HCO# 374700246 | footer |
| Service area | San Diego County, 18 named towns (S4) | home |
| Social | facebook.com/caremesa, instagram.com/caremesa | header, footer, JSON-LD |
| Tagline | "We Care Like Family" (JSON-LD only); "Enriching Lives, One Home at a Time: Your Partner in Compassionate Care" (footer) | |
| Analytics | Google Analytics 4 via gtag (`_ga`, `_ga_*`) | cookie policy, page source |

Not found anywhere: years in business or founding year, number of caregivers or clients, review rating or count, testimonials, named staff or caregivers, awards, accreditations, insurance or bonding carrier, pricing, minimum visit length, languages spoken, payment methods (private pay, long-term care insurance, VA).

## Claims that need proof

| ID | Claim (verbatim or close) | Where | Why it needs proof |
|---|---|---|---|
| C1 | "HCO# 374700246" | footer | License number: confirm it is current on the CDSS Home Care Services registry and that it is a Home Care Organization (not a registry) license |
| C2 | "we employ our caregivers directly", "not as a subcontractor, but as a valued employee" | P3.2, P5.4 | Employment model. Sits awkwardly beside "caregivers set their own rates" |
| C3 | "bonded and insured", "fully bonded and insured", "rigorously selected, trained, and insured" | P1.3, P3.2, P5.4, FAQ 2 | Bond and liability coverage should exist and be current |
| C4 | "All our caregivers undergo thorough background checks" | FAQ 2, P5.7 | Used in the new trust strip ("background-checked caregivers"); confirm process (Live Scan / DOJ+FBI via the HCS registry) |
| C5 | "they receive ongoing training" | FAQ 2 | What training, how often |
| C6 | "caregivers trained in the latest dementia care techniques" | FAQ 9 | Specific training or certification? |
| C7 | "a locally owned and operated pioneer in home care" | P3.2, meta | "Pioneer" implies a long history; no founding year anywhere |
| C8 | "Reach out anytime, 24/7", "Email us 24/7", "Call us 24/7", "We’re accessible 24/7" | P4 | Contradicts "Office Hours Monday - Friday: 9 am to 5 pm, Saturday & Sunday: Closed" on the same page |
| C9 | "free consultation" | P4.2 | Confirm there is no charge for the assessment |
| C10 | "from a few hours a week to 24/7 support"; Live-In "24/7 support" | P2.4, P1.6 | Minimum shift length? Live-in arrangement and overtime rules in CA |
| C11 | "a cost-effective alternative to inpatient recovery" | P2.5 | Comparative cost claim |
| C12 | "managing medications", "ensure medication and nutritional needs are met" | P2.4, P2.7 | Non-medical home care in CA can assist with medication reminders, not administer. Wording may need softening |
| C13 | "we strive to accommodate emergency and short-notice requests" | FAQ 8 | Hedged, but sets an expectation |
| C14 | "works swiftly to provide a qualified temporary replacement" | FAQ 10 | Backup caregiver promise |
| C15 | "our friendly drivers", "reliable, safe" | P2.8 | Are drivers the caregivers in their own cars? Auto insurance? (P5.7 implies caregivers drive their own cars) |
| C16 | "we will match you with our happiest caregivers" | FAQ 6 | Unmeasurable |
| C17 | "Both can set their own rates and schedules, ensuring optimal care at all budget levels" | P1.2, meta | Pricing model claim, see client questions |
| C18 | "Serving San Diego County" plus 18 towns | S4 | Confirm each town is actually served |
| C19 | "professional caregivers" | P1.6 | Fine as a description, but avoid implying licensed nurses |

## Defects noticed on the current site (for the record)

1. Email links use the wrong domain `carimesa.com` in the header, side menu and one footer (header "Email" is not even a mailto link).
2. Hidden recipients in mailto hrefs (scott@carimesa.com, Scott.chiv@caremesa.com).
3. Side menu "Location" links to a Google Maps contributor's review list, not the business.
4. Social URLs end in `%20`.
5. How it works steps 2 and 3 reuse step 1's text.
6. Two `h1` elements on the home page; heading levels jump (H1, H2, H3, H4) for visual size.
7. Telephone field is named `form_fields[email]` internally.
8. Service naming is inconsistent: "In Home Care" (cards, services page) vs "Daily Living Support" (forms).
9. "All Things Home Care" appears twice (P1.4 heading, In Home Care card). It reads like another company's name left in a template.
10. Privacy policy references DoubleClick ads and "www.website.com"; cookie policy email is "office@ex.comcaremesa.com".
11. Image alt text is mostly filenames; one has a typo ("miling-"), one does not match the image.
12. OG image is a screenshot of a form.
