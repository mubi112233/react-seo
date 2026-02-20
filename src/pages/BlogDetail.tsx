import { motion } from "framer-motion";
import { Calendar, Clock, User, ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { useTranslation } from "react-i18next";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, BarChart, Bar, PieChart, Pie, Cell } from "recharts";
import { getBlogById, getBlogs, type BlogPostItem } from "@/lib/api";

const BlogDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { i18n } = useTranslation();
  
  const [post, setPost] = useState<BlogPostItem | null>(null);
  const [relatedPosts, setRelatedPosts] = useState<BlogPostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!id) return;
    setLoading(true);
    setError(null);
    const lang = i18n.language || 'en';
    getBlogById(id, lang)
      .then(({ blog }) => { if (!cancelled) setPost(blog as unknown as BlogPostItem); })
      .then(() => getBlogs(lang))
      .then((res) => {
        if (!cancelled) {
          const list = (res.posts || []).filter(p => String(p.id) !== id).slice(0, 2);
          setRelatedPosts(list);
        }
      })
      .catch((e) => { if (!cancelled) setError(e.message || 'Failed to load'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id, i18n.language]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center text-muted-foreground">{i18n.language?.startsWith("de") ? 'Laden...' : 'Loading...'}</div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">{error || (i18n.language?.startsWith("de") ? 'Beitrag nicht gefunden' : 'Post not found')}</h1>
          <button onClick={() => navigate('/')} className="text-gold hover:underline">
            {i18n.language?.startsWith("de") ? 'Zur Startseite' : 'Back to homepage'}
          </button>
        </div>
      </div>
    );
  }

  // Ensure line breaks for older/plain-text content: if no HTML tags present, convert to paragraphs and <br/>
  const renderContentHtml = (() => {
    const content = post.content ?? '';
    const looksLikeHtml = /<[^>]+>/.test(content);
    if (looksLikeHtml) return content;
    const escape = (s: string) => s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
    const paragraphs = content.split(/\n\s*\n/).map(p => {
      const withBreaks = escape(p).replace(/\n/g, '<br/>' );
      return `<p>${withBreaks}</p>`;
    });
    return paragraphs.join('\n');
  })();

  const trafficChartConfig = {
    clicks: {
      label: i18n.language?.startsWith("de") ? "Klicks" : "Clicks",
      color: "#38bdf8", // blue
    },
    impressions: {
      label: i18n.language?.startsWith("de") ? "Impressionen" : "Impressions",
      color: "#facc15", // gold
    },
  };

  const engagementChartConfig = {
    value: {
      label: i18n.language?.startsWith("de") ? "Sitzungen" : "Sessions",
      color: "#38bdf8", // blue for secondary charts by default
    },
  };
  // Removed hardcoded chart presets and demo data; charts render only if provided by backend

  type SeriesPoint = Record<string, unknown>;
  type BlogCharts = {
    primary?: { title?: string; subtitle?: string; type?: 'line' | 'bar'; data?: SeriesPoint[] };
    secondary?: { title?: string; subtitle?: string; type?: 'line' | 'bar' | 'pie'; data?: SeriesPoint[] };
  };
  const dynamicCharts = (post?.charts as BlogCharts | undefined);
  const chartSettings = dynamicCharts ? {
    primaryTitle: dynamicCharts.primary?.title ?? (i18n.language?.startsWith("de") ? "Leistungsdiagramm" : "Performance Chart"),
    primarySubtitle: dynamicCharts.primary?.subtitle ?? '',
    primaryType: (dynamicCharts.primary?.type ?? 'line') as 'line' | 'bar',
    secondaryTitle: dynamicCharts.secondary?.title ?? (i18n.language?.startsWith("de") ? "Zusätzliches Diagramm" : "Additional Chart"),
    secondarySubtitle: dynamicCharts.secondary?.subtitle ?? '',
    secondaryType: (dynamicCharts.secondary?.type ?? 'bar') as 'bar' | 'line' | 'pie',
  } : null;

  const showCharts = Boolean(
    dynamicCharts && (
      (dynamicCharts.primary?.data && dynamicCharts.primary.data.length > 0) ||
      (dynamicCharts.secondary?.data && dynamicCharts.secondary.data.length > 0)
    )
  );

  if (!post) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">{i18n.language?.startsWith("de") ? "Blogartikel nicht gefunden" : "Blog article not found"}</h1>
          <button
            onClick={() => navigate('/')}
            className="text-gold hover:underline"
          >
            {i18n.language?.startsWith("de") ? "Zur Startseite" : "Back to homepage"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <motion.section
        className="relative pt-16 sm:pt-16 md:pt-[72px] lg:pt-20 pb-20 sm:pb-24 md:pb-28 lg:pb-32"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* Back button */}
          <motion.button
            onClick={() => navigate('/')}
            className="mt-0 mb-6 sm:mb-8 inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 bg-card/50 backdrop-blur-sm border-2 border-border/50 hover:border-gold/50 rounded-lg sm:rounded-xl text-foreground hover:text-gold transition-all duration-300 font-semibold group shadow-md hover:shadow-lg hover:shadow-gold/10 text-sm sm:text-base"
            whileHover={{ x: -4, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 group-hover:-translate-x-1 transition-transform" />
            <span>{i18n.language?.startsWith("de") ? "Zurück zur Startseite" : "Back to homepage"}</span>
          </motion.button>

          <article className="max-w-4xl mx-auto">
            {/* Hero Image */}
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              whileHover={{ y: -4, scale: 1.01 }}
              className="relative mb-6 sm:mb-8 rounded-xl sm:rounded-2xl overflow-hidden shadow-2xl group"
            >
              {/* Outer glow */}
              <div className="pointer-events-none absolute -inset-px rounded-[inherit] bg-gradient-to-r from-sky-500/40 via-gold/40 to-purple-500/40 opacity-40 blur-xl" />

              {/* Image gradient overlay */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.22),transparent_55%),radial-gradient(circle_at_bottom,_rgba(250,204,21,0.22),transparent_60%)] z-10 mix-blend-soft-light" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent z-10" />

              <img
                src={post.image}
                alt={post.title}
                className="relative z-0 w-full h-48 sm:h-64 md:h-80 lg:h-96 object-cover transform-gpu group-hover:scale-110 group-hover:rotate-[0.4deg] transition-transform duration-700 ease-out"
              />
            </motion.div>

            {/* Meta info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="mb-6 sm:mb-8 lg:mb-10"
            >
              <span className="inline-block px-3 sm:px-4 py-1.5 sm:py-2 bg-gold/10 text-gold text-xs sm:text-sm font-semibold rounded-full mb-4 sm:mb-6 border border-gold/20">
                {post.category}
              </span>
              
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold mb-4 sm:mb-6 text-foreground leading-tight">
                {post.title}
              </h1>

              {/* Content placed directly under the title */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.15 }}
                className="prose prose-sm sm:prose-base lg:prose-lg max-w-none mb-6 sm:mb-8 mt-2 [&_h2]:text-gold [&_h3]:text-gold [&_h2]:text-2xl sm:[&_h2]:text-3xl [&_h2]:font-bold [&_h2]:mb-4 [&_h2]:mt-8 [&_h3]:text-xl sm:[&_h3]:text-2xl [&_h3]:font-extrabold [&_h3]:mb-3 [&_h3]:mt-6 [&_p]:text-muted-foreground [&_p]:leading-relaxed [&_strong]:text-foreground [&_ul]:text-muted-foreground [&_li]:text-muted-foreground [&_li]:my-1 [&_p]:whitespace-pre-line [&_h1]:whitespace-pre-line [&_h2]:whitespace-pre-line [&_h3]:whitespace-pre-line [&_p]:break-words [&_h1]:break-words [&_h2]:break-words [&_h3]:break-words"
              >
                <div className="whitespace-pre-line break-words" dangerouslySetInnerHTML={{ __html: renderContentHtml }} />
              </motion.div>

              <div className="flex flex-wrap items-center gap-3 sm:gap-4 lg:gap-6 text-xs sm:text-sm md:text-base text-muted-foreground pb-6 sm:pb-8 border-b border-border">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-gold/10 flex items-center justify-center">
                    <User className="w-3 h-3 sm:w-4 sm:h-4 text-gold" />
                  </div>
                  <span className="font-medium">{post.author}</span>
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-gold/10 flex items-center justify-center">
                    <Calendar className="w-3 h-3 sm:w-4 sm:h-4 text-gold" />
                  </div>
                  <span>{post.date}</span>
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-gold/10 flex items-center justify-center">
                    <Clock className="w-3 h-3 sm:w-4 sm:h-4 text-gold" />
                  </div>
                  <span>{post.readTime}</span>
                </div>
              </div>
            </motion.div>

            {/* Performance graphs */}
            {showCharts && chartSettings && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="mb-6 sm:mb-8"
            >
              <h2 className="text-lg sm:text-xl md:text-2xl font-semibold text-foreground mb-1">
                {i18n.language?.startsWith("de") ? "Performance‑Einblicke zu diesem Artikel" : "Performance insights for this article"}
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl">
                {i18n.language?.startsWith("de") ? "Visuelle Übersicht zur Performance dieses Themas in Traffic und Engagement." : "Visual overview of this topic’s performance in traffic and engagement."}
              </p>
            </motion.div>
            )}

            {showCharts && chartSettings && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="grid gap-6 sm:gap-8 md:grid-cols-2 mb-10 sm:mb-12"
            >
              {/* Primary chart card */}
              <div className="bg-card border border-border/60 rounded-xl sm:rounded-2xl p-4 sm:p-5 md:p-6 shadow-sm overflow-hidden">
                <div className="mb-3 sm:mb-4">
                  <h3 className="text-sm sm:text-base font-semibold text-foreground">
                    {chartSettings.primaryTitle}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-muted-foreground mt-1">
                    {chartSettings.primarySubtitle}
                  </p>
                </div>

                {chartSettings.primaryType === "line" && (
                  <ChartContainer config={trafficChartConfig} className="w-full h-56 sm:h-64 md:h-72">
                    <LineChart data={(dynamicCharts?.primary?.data as SeriesPoint[]) || []} margin={{ top: 16, left: 0, right: 16, bottom: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                      <YAxis tickLine={false} axisLine={false} tickMargin={8} />
                      <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                      <ChartLegend content={<ChartLegendContent />} />
                      <Line
                        type="monotone"
                        dataKey="clicks"
                        stroke={trafficChartConfig.clicks.color}
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 4 }}
                        isAnimationActive
                        animationDuration={800}
                        animationBegin={100}
                      />
                      <Line
                        type="monotone"
                        dataKey="impressions"
                        stroke={trafficChartConfig.impressions.color}
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 4 }}
                        isAnimationActive
                        animationDuration={800}
                        animationBegin={150}
                      />
                    </LineChart>
                  </ChartContainer>
                )}

                {chartSettings.primaryType === "bar" && (
                  <ChartContainer config={trafficChartConfig} className="w-full h-56 sm:h-64 md:h-72">
                    <BarChart data={(dynamicCharts?.primary?.data as SeriesPoint[]) || []} margin={{ top: 16, left: 0, right: 16, bottom: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                      <YAxis tickLine={false} axisLine={false} tickMargin={8} />
                      <ChartTooltip cursor={{ fill: "hsl(var(--muted))" }} content={<ChartTooltipContent />} />
                      <ChartLegend content={<ChartLegendContent />} />
                      <Bar
                        dataKey="clicks"
                        fill={trafficChartConfig.clicks.color}
                        radius={[6, 6, 0, 0]}
                        isAnimationActive
                        animationDuration={800}
                      />
                      <Bar
                        dataKey="impressions"
                        fill={trafficChartConfig.impressions.color}
                        radius={[6, 6, 0, 0]}
                        isAnimationActive
                        animationDuration={800}
                        animationBegin={120}
                      />
                    </BarChart>
                  </ChartContainer>
                )}
              </div>

              {/* Secondary chart card */}
              <div className="bg-card border border-border/60 rounded-xl sm:rounded-2xl p-4 sm:p-5 md:p-6 shadow-sm overflow-hidden">
                <div className="mb-3 sm:mb-4">
                  <h3 className="text-sm sm:text-base font-semibold text-foreground">
                    {chartSettings.secondaryTitle}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-muted-foreground mt-1">
                    {chartSettings.secondarySubtitle}
                  </p>
                </div>

                {chartSettings.secondaryType === "bar" && (
                  <ChartContainer config={engagementChartConfig} className="w-full h-56 sm:h-64 md:h-72">
                    <BarChart data={(dynamicCharts?.secondary?.data as SeriesPoint[]) || []} margin={{ top: 16, left: 0, right: 16, bottom: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis
                        dataKey="label"
                        tickLine={false}
                        axisLine={false}
                        tickMargin={8}
                      />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        tickMargin={8}
                        tickFormatter={(value) => `${value}%`}
                      />
                      <ChartTooltip
                        cursor={{ fill: "hsl(var(--muted))" }}
                        content={<ChartTooltipContent labelKey="label" />}
                      />
                      <Bar dataKey="value" fill={engagementChartConfig.value.color} radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ChartContainer>
                )}

                {chartSettings.secondaryType === "line" && (
                  <ChartContainer config={trafficChartConfig} className="w-full h-56 sm:h-64 md:h-72">
                    <LineChart data={(dynamicCharts?.secondary?.data as SeriesPoint[]) || []} margin={{ top: 16, left: 0, right: 16, bottom: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                      <YAxis tickLine={false} axisLine={false} tickMargin={8} />
                      <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                      <Line
                        type="monotone"
                        dataKey="clicks"
                        stroke={trafficChartConfig.clicks.color}
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 4 }}
                      />
                    </LineChart>
                  </ChartContainer>
                )}

                {chartSettings.secondaryType === "pie" && (
                  <ChartContainer config={engagementChartConfig} className="w-full h-56 sm:h-64 md:h-72">
                    <PieChart>
                      <Pie
                        data={(dynamicCharts?.secondary?.data as SeriesPoint[]) || []}
                        dataKey="value"
                        nameKey="label"
                        innerRadius={40}
                        outerRadius={70}
                        paddingAngle={4}
                      >
                        {((dynamicCharts?.secondary?.data as SeriesPoint[]) ?? []).map((entry, index) => {
                          const colors = [
                            "#38bdf8", // blue
                            "#facc15", // gold
                            "#60a5fa", // lighter blue
                            "#fbbf24", // lighter gold
                          ];
                          return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                        })}
                      </Pie>
                      <ChartTooltip
                        cursor={{ fill: "hsl(var(--muted))" }}
                        content={<ChartTooltipContent labelKey="label" />}
                      />
                    </PieChart>
                  </ChartContainer>
                )}
              </div>
            </motion.div>
            )}

            

            {/* CTA at bottom */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-12 sm:mt-16 p-6 sm:p-8 md:p-10 lg:p-12 bg-gradient-to-br from-gold/10 via-gold/5 to-transparent border-2 border-gold/30 rounded-xl sm:rounded-2xl text-center relative overflow-hidden group hover:border-gold/50 transition-all duration-300"
            >
              {/* Background animation */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-gold/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              
              <div className="relative z-10">
                <h3 className="text-xl sm:text-2xl md:text-3xl font-bold mb-3 sm:mb-4 text-foreground">
                  {i18n.language?.startsWith("de") ? "Bereit, Ihr Business zu transformieren?" : "Ready to transform your business?"}
                </h3>
                <p className="text-sm sm:text-base md:text-lg text-muted-foreground mb-5 sm:mb-6 max-w-2xl mx-auto leading-relaxed">
                  {i18n.language?.startsWith("de") ? "Buchen Sie eine kostenlose Beratung und erfahren Sie, wie VAs Ihr Wachstum beschleunigen." : "Book a free consultation to see how VAs can accelerate your growth."}
                </p>
                <button className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 bg-gold text-foreground font-semibold text-sm sm:text-base rounded-lg sm:rounded-xl hover:bg-gold/90 transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl">
                  <span className="hidden sm:inline">{i18n.language?.startsWith("de") ? "Kostenlose Beratung buchen →" : "Book a free consultation →"}</span>
                  <span className="sm:hidden">{i18n.language?.startsWith("de") ? "Jetzt starten →" : "Get started →"}</span>
                </button>
              </div>
            </motion.div>

            {/* Related Posts */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="mt-12 sm:mt-16 pt-10 sm:pt-12 border-t border-border"
            >
              <h3 className="text-xl sm:text-2xl font-bold mb-6 sm:mb-8 text-foreground">{i18n.language?.startsWith("de") ? "Weitere Artikel" : "Related Articles"}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                {relatedPosts.map((relatedPost) => (
                  <motion.div
                    key={relatedPost.id}
                    onClick={() => navigate(`/blog/${relatedPost.id}`)}
                    className="group cursor-pointer bg-card border border-border/50 rounded-lg sm:rounded-xl overflow-hidden hover:border-gold/50 hover:shadow-lg hover:shadow-gold/10 transition-all duration-300"
                    whileHover={{ y: -4 }}
                  >
                    <div className="relative overflow-hidden">
                      <img
                        src={relatedPost.image}
                        alt={relatedPost.title}
                        className="w-full h-36 sm:h-40 object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute top-3 left-3">
                        <span className="px-2 py-1 bg-gold text-foreground text-xs font-bold rounded-full">{relatedPost.category}</span>
                      </div>
                    </div>
                    <div className="p-4 sm:p-5">
                      <h4 className="text-base sm:text-lg font-bold mb-2 text-foreground group-hover:text-gold transition-colors line-clamp-2">
                        {relatedPost.title}
                      </h4>
                      <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 leading-relaxed">{relatedPost.excerpt}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </article>
        </div>
      </motion.section>
    </div>
  );
};

export default BlogDetail;
