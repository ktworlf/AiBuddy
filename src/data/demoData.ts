import type { NewsArticle, UserPreferences, YouTubeVideo } from '../types/news';

export const DEFAULT_PREFERENCES: UserPreferences = {
  language: 'en',
  theme: 'light',
  glassStyle: 'liquid',
  interests: ['India', 'AI', 'Technology', 'World', 'Business'],
  selectedCity: {
    name: 'New Delhi',
    latitude: 28.6139,
    longitude: 77.209,
    country: 'India',
  },
  briefingConfig: {
    indiaCount: 5,
    worldCount: 5,
    techCount: 3,
    businessCount: 3,
    sportsCount: 2,
  },
  notifications: {
    enabled: false,
    morningTime: '07:00',
    breakingAlerts: true,
    alertFrequency: 'immediate',
    alertCategories: ['India', 'World', 'AI', 'Technology'],
    timezone:
      typeof Intl !== 'undefined'
        ? Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata'
        : 'Asia/Kolkata',
  },
  audio: {
    voiceLang: 'en',
    rate: 1.0,
    readSummaries: true,
  },
};

const now = Date.now();
const minsAgo = (m: number) => new Date(now - m * 60_000).toISOString();

export const DEMO_ARTICLES: NewsArticle[] = [
  {
    id: 'demo-in-1',
    title: 'Parliament passes Digital Public Infrastructure interoperability bill with broad consensus',
    titleHi: 'संसद ने व्यापक सहमति के साथ डिजिटल पब्लिक इंफ्रास्ट्रक्चर इंटरऑपरेबिलिटी विधेयक पारित किया',
    description:
      'Lawmakers endorsed a unified framework connecting state civic portals, payments, and verifiable academic records under privacy safeguards.',
    englishSummary:
      'The Indian Parliament cleared the Digital Public Infrastructure Interoperability Bill designed to connect civic services, digital health records, and state registries through open standards. Officials stated that explicit citizen consent and independent audits will govern data exchanges. Implementation timelines begin in the first quarter of next fiscal year across six pilot states.',
    hindiSummary:
      'भारतीय संसद ने डिजिटल पब्लिक इंफ्रास्ट्रक्चर इंटरऑपरेबिलिटी विधेयक को मंजूरी दे दी है, जो नागरिक सेवाओं, स्वास्थ्य रिकॉर्ड और राज्य रजिस्ट्री को खुले मानकों से जोड़ेगा। अधिकारियों के अनुसार डेटा साझाकरण के लिए नागरिकों की स्पष्ट सहमति और स्वतंत्र ऑडिट अनिवार्य होगा। अगले वित्त वर्ष की पहली तिमाही में छह पायलट राज्यों से इसका कार्यान्वयन शुरू होगा।',
    imageUrl: '/src/assets/images/hero_india_parliament_1797660480241.jpg',
    sourceName: 'Sample Press India',
    sourceUrl: 'https://www.pib.gov.in/',
    category: 'India',
    subCategory: 'Government',
    country: 'IN',
    publishedAt: minsAgo(28),
    fetchedAt: minsAgo(5),
    isBreaking: true,
    importanceScore: 10,
    verificationStatus: 'confirmed',
    storyGroupId: 'grp-dpi-bill',
    relatedSources: [
      { name: 'Sample Press India', url: 'https://www.pib.gov.in/', publishedAt: minsAgo(28) },
      { name: 'Civic Desk Wire', url: 'https://www.thehindu.com/', publishedAt: minsAgo(41) },
      { name: 'Policy Monitor IN', url: 'https://indianexpress.com/', publishedAt: minsAgo(55) },
    ],
    dataMode: 'demo',
    readTimeMinutes: 3,
  },
  {
    id: 'demo-world-1',
    title: 'Global clean-energy coalition sets joint coastal solar grid targets for 2030',
    titleHi: 'वैश्विक स्वच्छ-ऊर्जा गठबंधन ने 2030 के लिए तटीय सौर ग्रिड लक्ष्य तय किए',
    description:
      'Forty-two nations committed to shared transmission standards and low-cost storage financing for coastal renewable corridors.',
    englishSummary:
      'Representatives from forty-two coastal countries agreed to harmonize cross-border solar transmission standards and expand utility-scale battery financing ahead of 2030. Analysts project the initiative could reduce curtailment losses during peak afternoon generation and accelerate rural electrification. Annual progress reviews will publish open generation datasets for independent verification.',
    hindiSummary:
      '42 तटीय देशों के प्रतिनिधियों ने 2030 से पहले सीमा-पार सौर ऊर्जा ट्रांसमिशन मानकों को एकीकृत करने और बैटरी भंडारण वित्तपोषण बढ़ाने पर सहमति जताई है। विश्लेषकों का अनुमान है कि इससे बिजली उत्पादन के नुकसान में कमी आएगी और ग्रामीण विद्युतीकरण तेज़ होगा। वार्षिक समीक्षा में स्वतंत्र जांच के लिए खुले डेटासेट प्रकाशित किए जाएंगे।',
    imageUrl: '/src/assets/images/world_climate_summit_1797660479884.jpg',
    sourceName: 'World Wire Desk',
    sourceUrl: 'https://www.iea.org/',
    category: 'World',
    subCategory: 'Environment',
    country: 'GLOBAL',
    publishedAt: minsAgo(64),
    fetchedAt: minsAgo(5),
    importanceScore: 9,
    verificationStatus: 'confirmed',
    storyGroupId: 'grp-solar-grid',
    relatedSources: [
      { name: 'World Wire Desk', url: 'https://www.iea.org/', publishedAt: minsAgo(64) },
      { name: 'Meridian Journal', url: 'https://www.reuters.com/', publishedAt: minsAgo(82) },
    ],
    dataMode: 'demo',
    readTimeMinutes: 3,
  },
  {
    id: 'demo-ai-1',
    title: 'Bengaluru and Pune labs unveil open-weight Hindi-English reasoning benchmarks for AI',
    titleHi: 'बेंगलुरु और पुणे की प्रयोगशालाओं ने एआई के लिए ओपन हिंदी-अंग्रेज़ी रीजनिंग बेंचमार्क जारी किए',
    description:
      'A consortium of public universities released 18,000 human-reviewed tasks measuring factual accuracy across regional languages.',
    englishSummary:
      'Researchers from leading Indian engineering institutes published a transparent evaluation suite covering 18,000 factual and mathematical prompts in Hindi, English, and ten regional languages. Unlike automated translations, every task was authored and reviewed by domain educators to catch subtle hallucinations. Semiconductor and cloud teams said the open dataset will guide safer multilingual model deployments.',
    hindiSummary:
      'प्रमुख भारतीय इंजीनियरिंग संस्थानों के शोधकर्ताओं ने हिंदी, अंग्रेज़ी और दस क्षेत्रीय भाषाओं में 18,000 तथ्यात्मक और गणितीय प्रश्नों का पारदर्शी मूल्यांकन सूट प्रकाशित किया है। मशीनी अनुवाद के बजाय प्रत्येक प्रश्न को विषय विशेषज्ञों ने तैयार और सत्यापित किया है। क्लाउड और एआई टीमें इसका उपयोग सुरक्षित बहुभाषी मॉडल विकसित करने में करेंगी।',
    imageUrl: '/src/assets/images/tech_ai_research_1797660482464.jpg',
    sourceName: 'Tech Dispatch Sample',
    sourceUrl: 'https://ai.gov.in/',
    category: 'AI',
    subCategory: 'Research',
    country: 'IN',
    publishedAt: minsAgo(95),
    fetchedAt: minsAgo(5),
    importanceScore: 9,
    verificationStatus: 'attributed',
    storyGroupId: 'grp-indic-bench',
    relatedSources: [
      { name: 'Tech Dispatch Sample', url: 'https://ai.gov.in/', publishedAt: minsAgo(95) },
      { name: 'Compute Weekly', url: 'https://techcrunch.com/', publishedAt: minsAgo(118) },
    ],
    dataMode: 'demo',
    readTimeMinutes: 2,
  },
  {
    id: 'demo-biz-1',
    title: 'Manufacturing exports and services surplus push domestic currency outlook steadier',
    titleHi: 'विनिर्माण निर्यात और सेवा अधिशेष से घरेलू मुद्रा का परिदृश्य स्थिर हुआ',
    description:
      'Mumbai economists noted resilient electronics shipments and sustained software revenues despite mixed global trade flows.',
    englishSummary:
      'Quarterly external-sector figures indicate steady expansion in electronics assembly exports alongside a strong digital services surplus. Economists in Mumbai reported that moderating crude import costs helped narrow the current-account gap compared with the prior quarter. Corporate bond desks remain attentive to central bank liquidity guidance due later this month.',
    hindiSummary:
      'तिमाही बाहरी क्षेत्र के आंकड़ों से इलेक्ट्रॉनिक्स निर्यात में स्थिर वृद्धि और डिजिटल सेवा अधिशेष में मजबूती का संकेत मिला है। मुंबई के अर्थशास्त्रियों के अनुसार कच्चे तेल के आयात खर्च में कमी से चालू खाता घाटा घटा है। बाज़ार विशेषज्ञ अब इस महीने के अंत में आने वाले केंद्रीय बैंक के दिशानिर्देशों पर नजर रखे हुए हैं।',
    imageUrl: '/src/assets/images/economy_mumbai_skyline_1797660483031.jpg',
    sourceName: 'Market Ledger Sample',
    sourceUrl: 'https://www.rbi.org.in/',
    category: 'Business',
    subCategory: 'Economy',
    country: 'IN',
    publishedAt: minsAgo(130),
    fetchedAt: minsAgo(5),
    importanceScore: 8,
    verificationStatus: 'attributed',
    storyGroupId: 'grp-exports-fx',
    relatedSources: [
      { name: 'Market Ledger Sample', url: 'https://www.rbi.org.in/', publishedAt: minsAgo(130) },
    ],
    dataMode: 'demo',
    readTimeMinutes: 2,
  },
  {
    id: 'demo-sports-1',
    title: 'Domestic red-ball season opens with pitch-analytics cameras across 12 cricket venues',
    titleHi: '12 क्रिकेट मैदानों पर पिच-एनालिटिक्स कैमरों के साथ घरेलू टेस्ट सीज़न की शुरुआत',
    description:
      'Coaches and match referees receive standardized bounce and seam telemetry to support player development and scheduling.',
    englishSummary:
      'Twelve major Indian stadiums have deployed standardized pitch-analytics rigs ahead of the opening round of the domestic red-ball season. Organizers say the goal is to foster more competitive surfaces for both pace bowlers and spinners while publishing post-match conditions reports. Captains welcomed the consistent morning preparation windows.',
    hindiSummary:
      'घरेलू रेड-बॉल सीज़न की शुरुआत से पहले बारह प्रमुख भारतीय स्टेडियमों में मानकीकृत पिच-एनालिटिक्स कैमरे लगाए गए हैं। आयोजकों का उद्देश्य तेज़ गेंदबाज़ों और स्पिनरों दोनों के लिए संतुलित पिच तैयार करना है। टीम कप्तानों ने सुबह के नियमित अभ्यास सत्रों और पारदर्शी रिपोर्ट का स्वागत किया है।',
    imageUrl: '/src/assets/images/sports_cricket_stadium_1797660481509.jpg',
    sourceName: 'Sports Chronicle Sample',
    sourceUrl: 'https://www.bcci.tv/',
    category: 'Sports',
    subCategory: 'Cricket',
    country: 'IN',
    publishedAt: minsAgo(165),
    fetchedAt: minsAgo(5),
    importanceScore: 7,
    verificationStatus: 'attributed',
    storyGroupId: 'grp-domestic-cricket',
    relatedSources: [
      { name: 'Sports Chronicle Sample', url: 'https://www.bcci.tv/', publishedAt: minsAgo(165) },
    ],
    dataMode: 'demo',
    readTimeMinutes: 2,
  },
  {
    id: 'demo-in-2',
    title: 'High-speed rail corridor completes signaling integration trials between Surat and Vapi',
    titleHi: 'सूरत और वापी के बीच हाई-स्पीड रेल कॉरिडोर के सिग्नलिंग परीक्षण पूरे',
    description:
      'Engineers validated automated train protection handoffs across elevated viaduct segments under simulated peak schedules.',
    englishSummary:
      'Project engineers completed multi-day signaling and communications tests along the Surat–Vapi stretch of the high-speed rail corridor. Automated braking overrides and station telemetry synchronized within safety tolerances across multiple test runs. Track-side noise barriers and depot readiness remain the focus for the next quarter.',
    hindiSummary:
      'परियोजना इंजीनियरों ने हाई-स्पीड रेल कॉरिडोर के सूरत–वापी खंड पर सिग्नलिंग और संचार परीक्षण सफलतापूर्वक पूरे किए। कई परीक्षणों के दौरान स्वचालित ब्रेकिंग प्रणाली और स्टेशन टेलीमेट्री तय सुरक्षा मानकों के अनुरूप रहे। अगली तिमाही में डिपो तैयारी और ध्वनि अवरोधकों पर काम केंद्रित होगा।',
    sourceName: 'Infrastructure Daily Sample',
    sourceUrl: 'https://indianrailways.gov.in/',
    category: 'India',
    subCategory: 'National',
    country: 'IN',
    publishedAt: minsAgo(205),
    fetchedAt: minsAgo(5),
    importanceScore: 8,
    verificationStatus: 'developing',
    storyGroupId: 'grp-hsr-trials',
    relatedSources: [
      { name: 'Infrastructure Daily Sample', url: 'https://indianrailways.gov.in/', publishedAt: minsAgo(205) },
    ],
    dataMode: 'demo',
    readTimeMinutes: 2,
  },
  {
    id: 'demo-edu-1',
    title: 'National curriculum council releases modular AI literacy handbook for secondary schools',
    titleHi: 'राष्ट्रीय पाठ्यचर्या परिषद ने माध्यमिक विद्यालयों के लिए मॉड्यूलर एआई साक्षरता पुस्तिका जारी की',
    description:
      'The open handbook emphasizes critical source verification, data ethics, and hands-on projects without expensive lab hardware.',
    englishSummary:
      'Education planners introduced a bilingual AI literacy workbook tailored for Grades 9 through 12, prioritizing media verification, algorithmic bias awareness, and offline classroom exercises. Teachers receive printable lesson plans covering real-world civic case studies. Schools may adopt the module flexibly as part of computer or social science electives.',
    hindiSummary:
      'शिक्षा योजनाकारों ने कक्षा 9 से 12 के लिए द्विभाषी एआई साक्षरता पुस्तिका जारी की है, जो मीडिया सत्यापन, डेटा नैतिकता और ऑफ़लाइन कक्षा अभ्यासों पर जोर देती है। शिक्षकों के लिए प्रिंट करने योग्य पाठ योजनाएँ उपलब्ध कराई गई हैं। विद्यालय इसे कंप्यूटर या सामाजिक विज्ञान के वैकल्पिक विषय के रूप में अपना सकते हैं।',
    sourceName: 'Education Bulletin Sample',
    sourceUrl: 'https://www.education.gov.in/',
    category: 'Education',
    subCategory: 'Policy',
    country: 'IN',
    publishedAt: minsAgo(240),
    fetchedAt: minsAgo(5),
    importanceScore: 7,
    verificationStatus: 'confirmed',
    storyGroupId: 'grp-edu-ai',
    relatedSources: [
      { name: 'Education Bulletin Sample', url: 'https://www.education.gov.in/', publishedAt: minsAgo(240) },
    ],
    dataMode: 'demo',
    readTimeMinutes: 2,
  },
  {
    id: 'demo-sci-1',
    title: 'Deep-space observatory calibrates next-generation infrared spectrometer ahead of winter survey',
    titleHi: 'शीतकालीन सर्वेक्षण से पहले अंतरिक्ष वेधशाला के नए इन्फ्रारेड स्पेक्ट्रोमीटर का कैलिब्रेशन पूरा',
    description:
      'International astronomers confirmed sharper atmospheric readings on distant rocky exoplanets during commissioning.',
    englishSummary:
      'Mission scientists verified that the upgraded infrared spectrometer delivers clearer spectral separation for water vapor and methane signatures on temperate exoplanets. Observing time for the first six months has been allocated across forty research institutions globally. Raw calibration frames will be archived publicly for peer review.',
    hindiSummary:
      'मिशन वैज्ञानिकों ने पुष्टि की कि उन्नत इन्फ्रारेड स्पेक्ट्रोमीटर दूरस्थ ग्रहों पर जलवाष्प और मीथेन के स्पष्ट संकेत प्रदान करता है। पहले छह महीनों का अवलोकन समय दुनिया भर के चालीस शोध संस्थानों को आवंटित किया गया है। सभी प्रारंभिक डेटा सार्वजनिक समीक्षा के लिए उपलब्ध रहेंगे।',
    sourceName: 'Science Folio Sample',
    sourceUrl: 'https://www.isro.gov.in/',
    category: 'Science',
    subCategory: 'Space',
    country: 'GLOBAL',
    publishedAt: minsAgo(290),
    fetchedAt: minsAgo(5),
    importanceScore: 7,
    verificationStatus: 'confirmed',
    storyGroupId: 'grp-space-spec',
    relatedSources: [
      { name: 'Science Folio Sample', url: 'https://www.isro.gov.in/', publishedAt: minsAgo(290) },
    ],
    dataMode: 'demo',
    readTimeMinutes: 3,
  },
  {
    id: 'demo-tech-1',
    title: 'Open-source browser vendors standardize passkey portability and encrypted bookmark sync',
    titleHi: 'ओपन-सोर्स ब्राउज़र निर्माताओं ने पासकी पोर्टेबिलिटी और एन्क्रिप्टेड बुकमार्क सिंक मानकीकृत किया',
    description:
      'A new cross-platform specification lets users migrate hardware-backed sign-ins securely without vendor lock-in.',
    englishSummary:
      'Major browser maintainers published a finalized specification for encrypted passkey exports, giving users practical portability between mobile and desktop ecosystems. Security reviewers noted that end-to-end encryption keys remain solely under user control. Initial support is scheduled across upcoming stable releases.',
    hindiSummary:
      'प्रमुख ब्राउज़र डेवलपर्स ने एन्क्रिप्टेड पासकी एक्सपोर्ट के लिए नया मानक जारी किया है, जिससे उपयोगकर्ता मोबाइल और डेस्कटॉप के बीच सुरक्षित रूप से लॉगिन बदल सकेंगे। सुरक्षा समीक्षकों के अनुसार एन्क्रिप्शन कुंजियां पूरी तरह उपयोगकर्ता के नियंत्रण में रहेंगी। आगामी स्थिर अपडेट में यह सुविधा उपलब्ध होगी।',
    sourceName: 'Systems Wire Sample',
    sourceUrl: 'https://w3.org/',
    category: 'Technology',
    subCategory: 'Cybersecurity',
    country: 'GLOBAL',
    publishedAt: minsAgo(340),
    fetchedAt: minsAgo(5),
    importanceScore: 7,
    verificationStatus: 'attributed',
    storyGroupId: 'grp-passkey-std',
    relatedSources: [
      { name: 'Systems Wire Sample', url: 'https://w3.org/', publishedAt: minsAgo(340) },
    ],
    dataMode: 'demo',
    readTimeMinutes: 2,
  },
  {
    id: 'demo-world-2',
    title: 'Maritime regulators adopt real-time whale migration corridors along busy Asian shipping lanes',
    titleHi: 'समुद्री नियामकों ने प्रमुख एशियाई शिपिंग मार्गों पर व्हेल प्रवास कॉरिडोर लागू किए',
    description:
      'Seasonal speed advisories combine acoustic buoy detections with satellite weather feeds to lower vessel strikes.',
    englishSummary:
      'Regional maritime authorities introduced dynamic speed-reduction advisories along high-traffic Indian Ocean corridors during peak migration months. Vessels receive automated alerts triggered by passive acoustic buoys rather than blanket detours. Early pilot data showed minimal schedule impact for container carriers.',
    hindiSummary:
      'क्षेत्रीय समुद्री प्राधिकरणों ने प्रवास के प्रमुख महीनों में हिंद महासागर के व्यस्त मार्गों पर गति सीमा परामर्श लागू किया है। जहाजों को ध्वनि सेंसर से प्राप्त स्वचालित अलर्ट भेजे जाएंगे ताकि समुद्री जीवों की सुरक्षा सुनिश्चित हो सके। शुरुआती परीक्षणों में मालवाहक जहाजों के समय पर बहुत कम असर पड़ा।',
    sourceName: 'Global Environment Desk',
    sourceUrl: 'https://www.unep.org/',
    category: 'Environment',
    subCategory: 'Oceans',
    country: 'GLOBAL',
    publishedAt: minsAgo(400),
    fetchedAt: minsAgo(5),
    importanceScore: 6,
    verificationStatus: 'attributed',
    storyGroupId: 'grp-ocean-corridor',
    relatedSources: [
      { name: 'Global Environment Desk', url: 'https://www.unep.org/', publishedAt: minsAgo(400) },
    ],
    dataMode: 'demo',
    readTimeMinutes: 2,
  },
  {
    id: 'demo-world-3',
    title: 'Central banks across Europe and Asia coordinate faster cross-border instant payment links',
    titleHi: 'यूरोप और एशिया के केंद्रीय बैंकों ने तेज़ सीमा-पार त्वरित भुगतान लिंक पर समन्वय बढ़ाया',
    description:
      'Pilot corridors aim to lower remittance fees for students and families sending small-value transfers.',
    englishSummary:
      'Policy teams from seven central banks outlined technical milestones for linking fast-payment rails across Europe and Asia. The initiative targets lower settlement fees and transparent exchange rates for everyday remittances. Legal compliance and fraud-monitoring checks are slated for joint testing next year.',
    hindiSummary:
      'सात केंद्रीय बैंकों की नीति टीमों ने यूरोप और एशिया के बीच त्वरित भुगतान नेटवर्क जोड़ने की रूपरेखा साझा की। इस पहल का लक्ष्य छात्रों और परिवारों के लिए विदेशी मनी ट्रांसफर शुल्क घटाना और पारदर्शी विनिमय दर देना है। अगले वर्ष सुरक्षा और धोखाधड़ी-रोधी प्रणालियों का संयुक्त परीक्षण होगा।',
    sourceName: 'Global Finance Sample',
    sourceUrl: 'https://www.bis.org/',
    category: 'World',
    subCategory: 'Global Economy',
    country: 'GLOBAL',
    publishedAt: minsAgo(450),
    fetchedAt: minsAgo(5),
    importanceScore: 7,
    verificationStatus: 'developing',
    storyGroupId: 'grp-fx-rails',
    relatedSources: [
      { name: 'Global Finance Sample', url: 'https://www.bis.org/', publishedAt: minsAgo(450) },
    ],
    dataMode: 'demo',
    readTimeMinutes: 2,
  },
  {
    id: 'demo-ent-1',
    title: 'International documentary festival expands regional Indian cinema restoration showcase',
    titleHi: 'अंतरराष्ट्रीय डॉक्यूमेंट्री महोत्सव ने क्षेत्रीय भारतीय सिनेमा संरक्षण खंड का विस्तार किया',
    description:
      'Twelve restored 16mm and 35mm classics will screen with new Hindi, English, and regional subtitle tracks.',
    englishSummary:
      'Festival curators announced an expanded archival strand featuring twelve newly restored Indian documentaries and regional dramas spanning five decades. Film preservation labs completed frame-by-frame color balancing and multi-language subtitling to widen student access. Select screenings will be followed by conversations with archivists.',
    hindiSummary:
      'महोत्सव के क्यूरेटरों ने पांच दशकों में बनी बारह पुनर्स्थापित भारतीय डॉक्यूमेंट्री और क्षेत्रीय फिल्मों के विशेष प्रदर्शन की घोषणा की। फिल्म संरक्षण प्रयोगशालाओं ने इन्हें नए हिंदी और अंग्रेज़ी उपशीर्षकों के साथ तैयार किया है। चुनिंदा स्क्रीनिंग के बाद फिल्म संरक्षण विशेषज्ञों के साथ चर्चा भी होगी।',
    sourceName: 'Culture Review Sample',
    sourceUrl: 'https://www.nfdcindia.com/',
    category: 'Entertainment',
    subCategory: 'Cinema',
    country: 'IN',
    publishedAt: minsAgo(520),
    fetchedAt: minsAgo(5),
    importanceScore: 5,
    verificationStatus: 'attributed',
    storyGroupId: 'grp-doc-fest',
    relatedSources: [
      { name: 'Culture Review Sample', url: 'https://www.nfdcindia.com/', publishedAt: minsAgo(520) },
    ],
    dataMode: 'demo',
    readTimeMinutes: 2,
  },
];

export const DEMO_YOUTUBE_VIDEOS: YouTubeVideo[] = [
  {
    videoId: 'demo-yt-1',
    title: 'Morning Bulletin: Understanding India’s Digital Public Infrastructure Bill in 5 Minutes',
    channelName: 'News Buddy Editorial (Sample)',
    viewCount: 412000,
    videoUrl: 'https://www.youtube.com/results?search_query=India+Digital+Public+Infrastructure+explained',
    category: 'News & Politics',
    publishedAt: minsAgo(90),
    fetchedAt: minsAgo(5),
    dataMode: 'demo',
  },
  {
    videoId: 'demo-yt-2',
    title: 'How Multilingual AI Benchmarks Are Shaping Hindi Language Models',
    channelName: 'Research India Talks (Sample)',
    viewCount: 185000,
    videoUrl: 'https://www.youtube.com/results?search_query=Indic+AI+benchmarks+Hindi',
    category: 'Science & Technology',
    publishedAt: minsAgo(150),
    fetchedAt: minsAgo(5),
    dataMode: 'demo',
  },
  {
    videoId: 'demo-yt-3',
    title: 'Coastal Solar Grids & Battery Storage: What Changed This Year',
    channelName: 'Climate Brief (Sample)',
    viewCount: 274000,
    videoUrl: 'https://www.youtube.com/results?search_query=India+solar+grid+battery+storage',
    category: 'Environment',
    publishedAt: minsAgo(260),
    fetchedAt: minsAgo(5),
    dataMode: 'demo',
  },
  {
    videoId: 'demo-yt-4',
    title: 'Pitch Science: How Analytics Cameras Read Swing, Seam, and Bounce',
    channelName: 'Cricket Lab (Sample)',
    viewCount: 620000,
    videoUrl: 'https://www.youtube.com/results?search_query=cricket+pitch+analytics+technology',
    category: 'Sports',
    publishedAt: minsAgo(320),
    fetchedAt: minsAgo(5),
    dataMode: 'demo',
  },
];
