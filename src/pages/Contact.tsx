import { Navbar } from "@/components/Navbar";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useState, FormEvent } from "react";
import { Send, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

const Contact = () => {
  const { t, i18n } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState('');
  
  const vaOptionsRaw = t("contact.vaOptions", { returnObjects: true }) as unknown;
  const vaOptionsArr = Array.isArray(vaOptionsRaw) ? (vaOptionsRaw as string[]) : [];
  const hoursOptionsRaw = t("contact.hoursOptions", { returnObjects: true }) as unknown;
  const hoursOptionsArr = Array.isArray(hoursOptionsRaw) ? (hoursOptionsRaw as string[]) : [];

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');
    setSubmitMessage('');

    const form = e.currentTarget;
    const formData = new FormData(form);

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSubmitStatus('success');
        setSubmitMessage(i18n.language?.startsWith('de') 
          ? 'Ihre Nachricht wurde erfolgreich gesendet! Wir melden uns bald bei Ihnen.' 
          : 'Your message has been sent successfully! We will get back to you soon.');
        form.reset();
      } else {
        throw new Error(data.message || 'Failed to send message');
      }
    } catch (error) {
      setSubmitStatus('error');
      setSubmitMessage(i18n.language?.startsWith('de')
        ? 'Fehler beim Senden der Nachricht. Bitte versuchen Sie es erneut oder kontaktieren Sie uns direkt.'
        : 'Error sending message. Please try again or contact us directly.');
      console.error('Form submission error:', error);
    } finally {
      setIsSubmitting(false);
      // Clear status message after 5 seconds
      setTimeout(() => {
        setSubmitStatus('idle');
        setSubmitMessage('');
      }, 5000);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <motion.section
        className="relative pt-28 pb-20 sm:pb-24 md:pb-28 lg:pb-32"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 text-foreground">
              {t("contact.title")}
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground mb-8 max-w-2xl">
              {t("contact.blurb")}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-card border border-border/60 rounded-2xl p-6 sm:p-8 shadow-sm"
          >
            {/* Status Messages */}
            {submitStatus === 'success' && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 p-4 bg-green-500/10 border border-green-500/30 rounded-lg flex items-center gap-3"
              >
                <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                <p className="text-sm text-green-500 font-medium">{submitMessage}</p>
              </motion.div>
            )}

            {submitStatus === 'error' && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center gap-3"
              >
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                <p className="text-sm text-red-500 font-medium">{submitMessage}</p>
              </motion.div>
            )}

            <form
              className="space-y-5"
              onSubmit={handleSubmit}
            >
              <input type="hidden" name="access_key" value="8aff1902-6795-4608-ad79-be6702aa7f3a" />
              <input type="hidden" name="to" value="patryk@dononlineagency.com" />
              <input type="hidden" name="subject" value={`New contact request - Don VA - ${i18n.language?.startsWith('de') ? 'German' : 'English'}`} />
              
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="name" className="block text-sm font-medium text-foreground">
                    {t("contact.name")} <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="name"
                    type="text"
                    name="name"
                    className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/60 focus:border-gold/60 transition-colors"
                    placeholder={t("contact.name_ph")}
                    required
                    disabled={isSubmitting}
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="email" className="block text-sm font-medium text-foreground">
                    {t("contact.email")} <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    name="email"
                    className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/60 focus:border-gold/60 transition-colors"
                    placeholder={t("contact.email_ph")}
                    required
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="vaCount" className="block text-sm font-medium text-foreground">
                    {t("contact.vaCount")}
                  </label>
                  <select
                    id="vaCount"
                    name="vaCount"
                    className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/60 focus:border-gold/60 transition-colors"
                    defaultValue="1-2"
                    disabled={isSubmitting}
                  >
                    {vaOptionsArr.map((opt) => (
                      <option key={opt} value={opt.split(" ")[0]}>{opt}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="hoursPerWeek" className="block text-sm font-medium text-foreground">
                    {t("contact.hours")}
                  </label>
                  <select
                    id="hoursPerWeek"
                    name="hoursPerWeek"
                    className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/60 focus:border-gold/60 transition-colors"
                    defaultValue="20-40"
                    disabled={isSubmitting}
                  >
                    {hoursOptionsArr.map((opt) => (
                      <option key={opt} value={opt.split(" ")[0]}>{opt}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="message" className="block text-sm font-medium text-foreground">
                  {t("contact.message")} <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/60 focus:border-gold/60 transition-colors resize-none"
                  placeholder={t("contact.message_ph")}
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between pt-2">
                <p className="text-xs text-muted-foreground">
                  <span className="text-red-500">*</span> {i18n.language?.startsWith('de') ? 'Pflichtfelder' : 'Required fields'}
                </p>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto px-6 sm:px-8 py-3 bg-gold text-foreground font-semibold text-sm sm:text-base rounded-lg sm:rounded-xl hover:bg-gold/90 transition-all duration-300 hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{i18n.language?.startsWith('de') ? 'Wird gesendet...' : 'Sending...'}</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>{t("contact.submit")}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </motion.section>
    </div>
  );
};

export default Contact;
