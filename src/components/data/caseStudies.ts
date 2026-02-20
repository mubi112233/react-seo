// This file is kept for backward compatibility with the CaseStudy interface
// All case studies are now fetched from the backend API
// See frontend/src/components/CaseStudies.tsx and frontend/src/pages/CaseStudyDetail.tsx

export interface CaseStudy {
  id: number;
  title: string;
  company: string;
  industry: string;
  challenge: string;
  solution: string;
  results: {
    metric: string;
    value: string;
    description: string;
  }[];
  testimonial: string;
  testimonialAuthor: string;
  testimonialRole: string;
  image: string;
  stats: {
    mainResult: string;
    timeframe: string;
    seoFocus: string;
  };
}
