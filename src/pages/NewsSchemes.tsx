import { useState, useEffect } from "react";
import { AppLayout } from "@/components/AppLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Newspaper, Landmark, ExternalLink, Calendar, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface NewsItem {
  id: string;
  titleEn: string;
  titleHi: string;
  descEn: string;
  descHi: string;
  date: string;
  source: string;
  url: string;
  category: "news" | "scheme";
  tag?: string;
  verificationStatus?: string;
}

const staticData: NewsItem[] = [
  {
    id: "1",
    titleEn: "PM-KISAN 17th Installment Released",
    titleHi: "पीएम-किसान 17वीं किस्त जारी",
    descEn: "The 17th installment of PM-KISAN has been released, benefiting over 9 crore farmers with ₹2,000 directly transferred to their bank accounts.",
    descHi: "पीएम-किसान की 17वीं किस्त जारी कर दी गई है, जिससे 9 करोड़ से अधिक किसानों के बैंक खातों में सीधे ₹2,000 ट्रांसफर किए गए हैं।",
    date: "2026-03-05",
    source: "PIB India",
    url: "https://pmkisan.gov.in/",
    category: "scheme",
    tag: "PM-KISAN",
  },
  {
    id: "2",
    titleEn: "Kharif Season 2026: MSP Increased for Paddy",
    titleHi: "खरीफ सीजन 2026: धान के MSP में वृद्धि",
    descEn: "The government has announced an increase in the Minimum Support Price (MSP) for paddy to ₹2,300 per quintal for the upcoming Kharif season.",
    descHi: "सरकार ने आगामी खरीफ सीजन के लिए धान के न्यूनतम समर्थन मूल्य (MSP) को ₹2,300 प्रति क्विंटल तक बढ़ाने की घोषणा की है।",
    date: "2026-03-03",
    source: "Krishi Jagran",
    url: "https://krishijagran.com/",
    category: "news",
  },
  {
    id: "3",
    titleEn: "Pradhan Mantri Fasal Bima Yojana – Rabi 2026 Enrollment Open",
    titleHi: "प्रधानमंत्री फसल बीमा योजना – रबी 2026 नामांकन खुला",
    descEn: "Farmers can now enroll for Rabi 2026 under PMFBY. The scheme provides crop insurance coverage against natural calamities at minimal premium.",
    descHi: "किसान अब PMFBY के तहत रबी 2026 के लिए नामांकन कर सकते हैं। यह योजना न्यूनतम प्रीमियम पर प्राकृतिक आपदाओं के खिलाफ फसल बीमा कवरेज प्रदान करती है।",
    date: "2026-02-28",
    source: "Ministry of Agriculture",
    url: "https://pmfby.gov.in/",
    category: "scheme",
    tag: "PMFBY",
  },
  {
    id: "4",
    titleEn: "Soil Health Card Scheme 2.0 Launched",
    titleHi: "मृदा स्वास्थ्य कार्ड योजना 2.0 शुरू",
    descEn: "The upgraded Soil Health Card Scheme 2.0 now includes digital reports and AI-based fertilizer recommendations for every farm.",
    descHi: "उन्नत मृदा स्वास्थ्य कार्ड योजना 2.0 में अब डिजिटल रिपोर्ट और हर खेत के लिए AI-आधारित उर्वरक सिफारिशें शामिल हैं।",
    date: "2026-02-25",
    source: "PIB India",
    url: "https://soilhealth.dac.gov.in/",
    category: "scheme",
    tag: "Soil Health",
  },
  {
    id: "5",
    titleEn: "Record Wheat Production Expected in 2026",
    titleHi: "2026 में रिकॉर्ड गेहूं उत्पादन की उम्मीद",
    descEn: "India is expected to produce a record 115 million tonnes of wheat in 2026, driven by favorable weather and improved irrigation coverage.",
    descHi: "अनुकूल मौसम और बेहतर सिंचाई कवरेज की वजह से भारत में 2026 में 115 मिलियन टन गेहूं का रिकॉर्ड उत्पादन होने की उम्मीद है।",
    date: "2026-02-20",
    source: "Economic Times",
    url: "https://economictimes.indiatimes.com/news/economy/agriculture",
    category: "news",
  },
  {
    id: "6",
    titleEn: "Kisan Credit Card – Interest Subvention Extended",
    titleHi: "किसान क्रेडिट कार्ड – ब्याज सब्सिडी बढ़ाई गई",
    descEn: "The government has extended the 2% interest subvention on Kisan Credit Card loans up to ₹3 lakh for the fiscal year 2026-27.",
    descHi: "सरकार ने वित्तीय वर्ष 2026-27 के लिए किसान क्रेडिट कार्ड ऋणों पर ₹3 लाख तक की 2% ब्याज सब्सिडी बढ़ा दी है।",
    date: "2026-02-15",
    source: "RBI",
    url: "https://www.rbi.org.in/",
    category: "scheme",
    tag: "KCC",
  },
  {
    id: "7",
    titleEn: "National Mission on Natural Farming Expands to 500 Districts",
    titleHi: "राष्ट्रीय प्राकृतिक खेती मिशन 500 जिलों में विस्तारित",
    descEn: "The National Mission on Natural Farming has been expanded to cover 500 districts, promoting chemical-free agriculture across India.",
    descHi: "राष्ट्रीय प्राकृतिक खेती मिशन को 500 जिलों में विस्तारित किया गया है, जो पूरे भारत में रासायनिक मुक्त कृषि को बढ़ावा दे रहा है।",
    date: "2026-02-10",
    source: "Ministry of Agriculture",
    url: "https://agricoop.nic.in/",
    category: "news",
  },
  {
    id: "8",
    titleEn: "E-NAM Platform Crosses 2 Crore Farmer Registrations",
    titleHi: "E-NAM प्लेटफॉर्म पर 2 करोड़ किसान पंजीकरण पार",
    descEn: "The Electronic National Agriculture Market (e-NAM) has crossed 2 crore farmer registrations, enabling transparent online trading of agricultural commodities.",
    descHi: "इलेक्ट्रॉनिक राष्ट्रीय कृषि बाज़ार (e-NAM) पर 2 करोड़ किसान पंजीकरण पार हो गए हैं, जो कृषि वस्तुओं की पारदर्शी ऑनलाइन ट्रेडिंग सक्षम बना रहा है।",
    date: "2026-02-05",
    source: "Agri Ministry",
    url: "https://enam.gov.in/",
    category: "scheme",
    tag: "e-NAM",
  },
];

const NewsSchemes = () => {
  const { t, language } = useLanguage();
  const [tab, setTab] = useState("all");
  const [data, setData] = useState<NewsItem[]>(staticData);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [newsRes, schemesRes] = await Promise.all([
          fetch(`http://localhost:8000/government/news?language=${language}`),
          fetch(`http://localhost:8000/government/schemes?language=${language}`)
        ]);

        if (newsRes.ok && schemesRes.ok) {
          const newsData = await newsRes.json();
          const schemesData = await schemesRes.json();

          const mappedNews: NewsItem[] = newsData.map((item: any) => ({
            id: `news-${item.id}`,
            titleEn: item.title,
            titleHi: item.title,
            descEn: item.summary || item.title,
            descHi: item.summary || item.title,
            date: item.published_at || new Date().toISOString(),
            source: item.source_name || "Government Portal",
            url: item.document_url || "https://pib.gov.in/",
            category: "news",
            tag: item.department || "General",
          }));

          const mappedSchemes: NewsItem[] = schemesData.map((item: any) => ({
            id: `scheme-${item.id}`,
            titleEn: item.name,
            titleHi: item.name,
            descEn: item.description || item.name,
            descHi: item.description || item.name,
            date: item.created_at || new Date().toISOString(),
            source: item.department || "Ministry of Agriculture",
            url: item.official_source_url || item.application_url || "https://agricoop.nic.in/",
            category: "scheme",
            tag: item.department || "Farmers",
            verificationStatus: item.verification_status || "NEEDS_REVIEW",
          }));

          const combined = [...mappedNews, ...mappedSchemes].sort(
            (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
          );

          if (combined.length > 0) {
            setData(combined);
          }
        }
      } catch (error) {
        console.error("Failed to fetch news/schemes, falling back to static data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [language]);

  const filteredData = data.filter((item) => {
    if (tab === "all") return true;
    return item.category === tab;
  });

  return (
    <AppLayout>
      <div className="w-full bg-[#E8E4D9] dark:bg-[#0F1612] min-h-[calc(100vh-4rem)] flex flex-col items-center pb-24">
        
        {/* HERO SECTION */}
        <div className="w-full border-b border-[#1A2E20]/10 dark:border-white/10 p-8 md:p-16 lg:p-24 bg-white/20 dark:bg-black/20 text-center">
          <div className="max-w-4xl mx-auto">
             <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-white/10 border border-[#1A2E20]/10 dark:border-white/10 text-emerald-700 dark:text-emerald-400 text-sm font-semibold uppercase tracking-wider mb-8 shadow-sm">
              <Newspaper className="h-4 w-4" /> Policy & Updates
            </div>
            <h1 className="font-display text-5xl md:text-7xl font-bold text-[#1A2E20] dark:text-[#E8E4D9] mb-6 tracking-tight">
              {t("nav.news")}
            </h1>
            <p className="text-xl md:text-2xl text-[#2A4035] dark:text-[#A0B0A5] max-w-2xl mx-auto font-medium leading-relaxed">
              Stay updated with the latest government policies, agricultural news, and farmer welfare schemes.
            </p>
          </div>
        </div>

        {/* CONTENT */}
        <div className="w-full max-w-7xl mx-auto p-8 md:p-16">
          <Tabs value={tab} onValueChange={setTab} className="w-full">
            <div className="flex justify-center mb-12">
              <TabsList className="flex bg-[#E8E4D9]/50 dark:bg-white/5 h-auto p-1 border border-[#1A2E20]/10 dark:border-white/10">
                {['all', 'news', 'scheme'].map(t => (
                  <TabsTrigger 
                    key={t}
                    value={t} 
                    className="px-8 py-3 text-sm font-bold uppercase tracking-wider rounded-none data-[state=active]:bg-white dark:data-[state=active]:bg-[#0A100C] data-[state=active]:text-[#1A2E20] dark:data-[state=active]:text-white text-[#2A4035]/60 dark:text-[#A0B0A5]/60 shadow-none data-[state=active]:shadow-sm transition-all"
                  >
                    {t === 'all' ? 'All Updates' : t === 'news' ? 'Agri News' : 'Govt Schemes'}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>

            <TabsContent value={tab} className="mt-0 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredData.map((item) => (
                  <a
                    key={item.id}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col bg-white dark:bg-[#0A100C] border border-[#1A2E20]/10 dark:border-white/10 p-8 shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-2 relative overflow-hidden"
                  >
                    <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500/0 group-hover:bg-emerald-500 transition-colors duration-500" />
                    
                    <div className="flex items-center gap-3 mb-6">
                      <span className={`px-3 py-1 text-[10px] font-bold uppercase tracking-widest ${
                        item.category === "scheme" 
                          ? "bg-amber-500/10 text-amber-700 dark:text-amber-500 border border-amber-500/20" 
                          : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-500 border border-emerald-500/20"
                      }`}>
                        {item.category === "scheme" ? "Scheme" : "News"}
                      </span>
                      {item.tag && (
                        <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[#2A4035]/60 dark:text-[#A0B0A5]/60">
                          <Tag className="h-3 w-3" /> {item.tag}
                        </span>
                      )}
                    </div>

                    {item.verificationStatus === "VERIFIED" && (
                      <div className="mb-4 inline-flex items-center gap-1 px-2 py-1 rounded bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-[10px] font-bold uppercase tracking-wider border border-green-200 dark:border-green-800/50">
                        <span className="h-1.5 w-1.5 rounded-full bg-green-500 mr-1 animate-pulse" /> Official Govt Source
                      </div>
                    )}
                    {item.verificationStatus === "NEEDS_REVIEW" && (
                      <div className="mb-4 inline-flex items-center gap-1 px-2 py-1 rounded bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 text-[10px] font-bold uppercase tracking-wider border border-yellow-200 dark:border-yellow-800/50">
                        <span className="h-1.5 w-1.5 rounded-full bg-yellow-500 mr-1" /> Unverified Source
                      </div>
                    )}
                    
                    <h3 className="font-display font-bold text-2xl text-[#1A2E20] dark:text-[#E8E4D9] mb-4 group-hover:text-emerald-700 dark:group-hover:text-emerald-500 transition-colors line-clamp-2">
                      {language === "hi" ? item.titleHi : item.titleEn}
                    </h3>
                    
                    <p className="text-[#2A4035] dark:text-[#A0B0A5] line-clamp-3 mb-8 leading-relaxed">
                      {language === "hi" ? item.descHi : item.descEn}
                    </p>
                    
                    <div className="mt-auto pt-6 border-t border-[#1A2E20]/10 dark:border-white/10 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#2A4035]/70 dark:text-[#A0B0A5]/70">
                      <span className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        {new Date(item.date).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1 group-hover:text-emerald-700 dark:group-hover:text-emerald-500 transition-colors">
                        Read <ExternalLink className="h-3 w-3" />
                      </span>
                    </div>
                  </a>
                ))}
              </div>
              
              {filteredData.length === 0 && (
                <div className="text-center py-20 bg-white/50 dark:bg-[#0A100C]/50 border border-[#1A2E20]/10 dark:border-white/10 border-dashed text-[#2A4035] dark:text-[#A0B0A5] text-xl font-medium">
                  No updates found in this category.
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </AppLayout>
  );
};


export default NewsSchemes;
