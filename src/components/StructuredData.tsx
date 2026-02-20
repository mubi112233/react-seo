import { Helmet } from "react-helmet-async";

interface StructuredDataProps {
  type?: "Organization" | "WebSite" | "Service" | "Article";
  data?: any;
}

export const StructuredData = ({ type = "Organization", data }: StructuredDataProps) => {
  const getStructuredData = () => {
    if (data) return data;

    switch (type) {
      case "Organization":
        return {
          "@context": "https://schema.org",
          "@type": "Organization",
          "name": "DON VA",
          "description": "Premium Virtual Assistants Service",
          "url": "https://don-seo.com",
          "logo": "https://don-seo.com/favicon.ico",
          "contactPoint": {
            "@type": "ContactPoint",
            "contactType": "Customer Service",
            "availableLanguage": ["English", "German"]
          }
        };
      case "WebSite":
        return {
          "@context": "https://schema.org",
          "@type": "WebSite",
          "name": "DON VA",
          "url": "https://don-seo.com"
        };
      default:
        return null;
    }
  };

  const structuredData = getStructuredData();

  return structuredData ? (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(structuredData)}
      </script>
    </Helmet>
  ) : null;
};
