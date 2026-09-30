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
            descEn: item.description || item.benefit || item.name,
            descHi: item.description || item.benefit || item.name,
            date: item.start_date || new Date().toISOString(),
            source: item.department || "Govt Scheme",
            url: item.official_source_url || item.application_url || "https://pib.gov.in/",
            category: "scheme",
            tag: item.department || "Scheme",
          }));

          // Merge fetched data and remove static fallback
          setData([...mappedNews, ...mappedSchemes]);
        }
      } catch (error) {
        console.error("Failed to fetch government data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [language]);

  const filtered = tab === "all" ? data : data.filter((item) => item.category === tab);

  return (
    <AppLayout>
      <div className="animate-fade-in max-w-4xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground mb-2">{t("news.title")}</h1>
        <p className="text-sm sm:text-base text-muted-foreground mb-6">{t("news.subtitle")}</p>

        <Tabs value={tab} onValueChange={setTab} className="mb-6">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="all">{t("news.all")}</TabsTrigger>
            <TabsTrigger value="news" className="flex items-center gap-1.5">
              <Newspaper className="h-3.5 w-3.5" />
              {t("news.news")}
            </TabsTrigger>
            <TabsTrigger value="scheme" className="flex items-center gap-1.5">
              <Landmark className="h-3.5 w-3.5" />
              {t("news.schemes")}
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="space-y-4">
          {filtered.map((item) => (
            <a
              key={item.id}
              href={item.url !== "#" ? item.url : undefined}
              target={item.url !== "#" ? "_blank" : undefined}
              rel={item.url !== "#" ? "noopener noreferrer" : undefined}
              className="block bg-card border border-border rounded-xl p-5 shadow-card hover:shadow-card-hover hover:border-primary/30 transition-all duration-200 cursor-pointer"
            >
              <article className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <Badge variant={item.category === "scheme" ? "default" : "secondary"}>
                      {item.category === "scheme" ? (
                        <><Landmark className="h-3 w-3 mr-1" />{t("news.scheme")}</>
                      ) : (
                        <><Newspaper className="h-3 w-3 mr-1" />{t("news.newsTag")}</>
                      )}
                    </Badge>
                    {item.tag && (
                      <Badge variant="outline" className="text-xs">
                        <Tag className="h-3 w-3 mr-1" />
                        {item.tag}
                      </Badge>
                    )}
                  </div>
                  <h3 className="text-lg font-display font-semibold text-card-foreground mb-1.5">
                    {language === "hi" ? item.titleHi : item.titleEn}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-3">
                    {language === "hi" ? item.descHi : item.descEn}
                  </p>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(item.date).toLocaleDateString(language === "hi" ? "hi-IN" : "en-IN", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                    <span>{item.source}</span>
                  </div>
                </div>
                <div
                  className="shrink-0 p-2 rounded-lg text-muted-foreground hover:text-primary transition-colors"
                >
                  <ExternalLink className="h-4 w-4" />
                </div>
              </article>
            </a>
          ))}
        </div>
      </div>
    </AppLayout>
  );
};

export default NewsSchemes;
