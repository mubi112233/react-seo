import { Helmet } from "react-helmet-async";
import { Navbar } from "@/components/Navbar";

const Contact = () => {
  return (
    <>
      <Helmet>
        <title>Contact - DON VA</title>
        <meta
          name="description"
          content="Get in touch with DON VA. We're here to answer your questions about our virtual assistant services."
        />
      </Helmet>
      <Navbar />
      <main className="min-h-screen pt-20">
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-2xl mx-auto">
            <h1 className="text-4xl font-bold mb-6">Contact Us</h1>
            <p className="text-lg text-muted-foreground mb-8">
              Have questions? We'd love to hear from you. Get in touch with our team.
            </p>
            
            <div className="bg-muted rounded-lg p-8">
              <p className="text-center text-muted-foreground">
                Contact form coming soon. In the meantime, please reach out to us at:
              </p>
              <div className="mt-6 text-center">
                <p className="font-semibold">Email: hello@don-va.com</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
};

export default Contact;
