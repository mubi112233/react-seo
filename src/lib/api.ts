// Simple API client for frontend
const importMetaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
let apiBase = (importMetaEnv?.VITE_API_BASE) || 'http://localhost:5001';
// Ensure API_BASE has a protocol
if (apiBase && !apiBase.startsWith('http://') && !apiBase.startsWith('https://')) {
  apiBase = `http://${apiBase}`;
}
export const API_BASE = apiBase;
export const TENANT_ID = (importMetaEnv?.VITE_DATABASE) || 'main';

export interface Plan {
  lang: 'en' | 'de';
  planKey: string;
  name: string;
  hours: string;
  price: number;
  setupFee: number;
  features: string[];
  highlighted: boolean;
  badge?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ServiceItem {
  title: string;
  description: string;
  benefit: string;
  icon?: string;
}

export interface TestimonialItem {
  name: string;
  company: string;
  role: string;
  content: string;
  rating: number;
}

export interface BlogPostItem {
  id: number | string;
  title: string;
  excerpt: string;
  content: string;
  author: string;
  date: string;
  readTime: string;
  category: string;
  image: string;
  seoTopics?: string[];
  charts?: ChartsConfig;
}

export type ChartsConfig = unknown;

interface BackendBlog {
  blogId: number;
  title: string;
  excerpt: string;
  content: string;
  author: string;
  date: string;
  readTime: string;
  category: string;
  image: string;
  seoTopics?: string[];
  charts?: ChartsConfig;
}

export interface WhyChooseUsItem {
  title: string;
  description: string;
  icon?: string;
}

export interface FooterData { [key: string]: unknown }
export interface FinalCtaData { [key: string]: unknown }

export interface CaseStudy {
  lang: 'en' | 'de';
  caseStudyId: number;
  title: string;
  company: string;
  industry: string;
  challenge: string;
  solution: string;
  results: { metric: string; value: string; description: string }[];
  testimonial: string;
  testimonialAuthor: string;
  testimonialRole: string;
  image: string;
  stats: { mainResult: string; timeframe: string; seoFocus: string };
  order?: number;
}

export interface Hero {
  lang: 'en' | 'de';
  title: string;
  subtitle: string;
  tagline: string;
  image: string;
  ctaPrimary: string;
  urgency: string;
  stats: { clients: string; costSaved: string; rating: string };
}

export interface HowItWorksStep {
  lang: 'en' | 'de';
  stepNumber: number;
  title: string;
  description: string;
  icon?: string; // lucide icon name
  stepLabel?: string;
}

async function http<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', 'X-Tenant-ID': TENANT_ID },
    credentials: 'include',
    ...init,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status} ${res.statusText}: ${text}`);
  }
  return res.json() as Promise<T>;
}

// Helper function to normalize language: ensure 'en' for English, 'de' for German
function normalizeLang(lang: string | undefined | null): 'en' | 'de' {
  if (!lang) return 'en';
  const normalized = lang.toLowerCase().trim();
  // Only return 'de' if it explicitly starts with 'de' (de, de-DE, deutsch, etc.)
  // Everything else defaults to 'en' to ensure English content shows in English
  return normalized.startsWith('de') ? 'de' : 'en';
}

export function getCaseStudies(lang: string) {
  const l = normalizeLang(lang);
  return http<{ lang: 'en' | 'de'; caseStudies: CaseStudy[] }>(`/api/case-studies?lang=${l}`);
}

export function getCaseStudyById(id: number, lang: string) {
  const l = normalizeLang(lang);
  return http<{ lang: 'en' | 'de'; caseStudy: CaseStudy }>(`/api/case-studies/${id}?lang=${l}`);
}

export function getPricing(lang: string) {
  const l = normalizeLang(lang);
  return http<{ lang: 'en' | 'de'; plans: Plan[] }>(`/api/pricing?lang=${l}`);
}

export function getHero(lang: string) {
  const l = normalizeLang(lang);
  return http<{ lang: 'en' | 'de'; hero: Hero }>(`/api/hero?lang=${l}`);
}

export function getHowItWorks(lang: string) {
  const l = normalizeLang(lang);
  return http<{ lang: 'en' | 'de'; steps: HowItWorksStep[] }>(`/api/how-it-works?lang=${l}`);
}

export function getFAQ(lang: string) {
  const l = normalizeLang(lang);
  return http<{ lang: 'en' | 'de'; faqs: FaqItem[] }>(`/api/faq?lang=${l}`);
}

export function getServices(lang: string) {
  const l = normalizeLang(lang);
  // Some backends may include sourceLang when falling back
  return http<{ lang: 'en' | 'de'; services: ServiceItem[]; sourceLang?: 'en' | 'de' }>(`/api/services?lang=${l}`);
}

export function getTestimonials(lang: string) {
  const l = normalizeLang(lang);
  return http<{ lang: 'en' | 'de'; testimonials: TestimonialItem[] }>(`/api/testimonials?lang=${l}`);
}

export function getBlogs(lang: string) {
  const l = normalizeLang(lang);
  return http<{ lang: 'en' | 'de'; blogs: BackendBlog[] }>(`/api/blogs?lang=${l}`)
    .then(({ lang, blogs }) => {
      // Normalize backend blog objects: expose blogId as id for frontend usage
      const posts: BlogPostItem[] = (blogs || []).map((b) => ({
        id: b.blogId,
        title: b.title,
        excerpt: b.excerpt,
        content: b.content,
        author: b.author,
        date: b.date,
        readTime: b.readTime,
        category: b.category,
        image: b.image,
        seoTopics: b.seoTopics,
        charts: b.charts,
      }));
      return { lang, posts } as { lang: 'en' | 'de'; posts: BlogPostItem[] };
    });
}

export function getBlogById(id: number | string, lang: string) {
  const l = normalizeLang(lang);
  const safeId = encodeURIComponent(String(id));
  return http<{ lang: 'en' | 'de'; blog: BackendBlog }>(`/api/blogs/${safeId}?lang=${l}`)
    .then(({ lang, blog }) => {
      // Normalize single blog response as well
      const normalized: BlogPostItem = {
        id: blog.blogId,
        title: blog.title,
        excerpt: blog.excerpt,
        content: blog.content,
        author: blog.author,
        date: blog.date,
        readTime: blog.readTime,
        category: blog.category,
        image: blog.image,
        seoTopics: blog.seoTopics,
        charts: blog.charts,
      };
      return { lang, blog: normalized } as unknown as { lang: 'en' | 'de'; blog: BlogPostItem };
    });
}

export function getWhyChooseUs(lang: string) {
  const l = normalizeLang(lang);
  return http<{ lang: 'en' | 'de'; reasons: WhyChooseUsItem[] }>(`/api/why-choose-us?lang=${l}`);
}

export function getFooter(lang: string) {
  const l = normalizeLang(lang);
  return http<{ lang: 'en' | 'de'; footer: FooterData }>(`/api/footer?lang=${l}`);
}

export function getFinalCta(lang: string) {
  const l = normalizeLang(lang);
  return http<{ lang: 'en' | 'de'; finalCta: FinalCtaData | null }>(`/api/final-cta?lang=${l}`);
}
