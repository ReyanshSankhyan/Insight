import React from 'react';
import { motion } from 'motion/react';
import { Check, ArrowRight, Sparkles, Heart, Coffee, Sun, Moon, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

export default function LandingPage() {
  const navigate = useNavigate();
  const { signInWithGoogle, user } = useAuth();

  const handleSignIn = async () => {
    if (user) {
      navigate('/dashboard');
    } else {
      await signInWithGoogle();
      if (user) navigate('/dashboard');
    }
  };

  React.useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const testimonials = [
    "This app feels like a warm hug for my productivity. It's so gentle yet effective.",
    "I finally found a habit tracker that doesn't make me feel guilty. It's beautiful.",
    "The design is just stunning. I actually look forward to opening it every morning.",
    "Simple, cozy, and distraction-free. Exactly what I needed to focus.",
    "It helps me be kind to myself while still making progress. A rare find.",
    "The journaling feature is wonderful. It's become my daily ritual.",
  ];

  return (
    <div className="min-h-screen bg-cream-50 font-sans text-stone-800 selection:bg-stone-200 selection:text-stone-900">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 w-full border-b border-stone-100 bg-cream-50/80 backdrop-blur-md">
        <div className="container mx-auto flex h-20 items-center justify-between px-6 md:px-12">
          <div className="flex items-center gap-2 font-bold text-2xl tracking-tight font-display text-stone-900">
            <Coffee className="h-6 w-6 text-stone-600" />
            <span>Insight</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-base font-medium text-stone-600">
            <a href="#features" className="hover:text-stone-900 transition-colors">Journal</a>
            <a href="#pricing" className="hover:text-stone-900 transition-colors">Membership</a>
            <a href="#stories" className="hover:text-stone-900 transition-colors">Stories</a>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={handleSignIn} className="hidden sm:inline-flex font-medium text-stone-600 hover:text-stone-900 hover:bg-cream-100">
              Log in
            </Button>
            <Button onClick={handleSignIn} className="bg-stone-800 hover:bg-stone-700 text-cream-50 font-medium px-6 rounded-full transition-all hover:shadow-lg hover:shadow-stone-200">
              Begin Journey
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-24 pb-20 md:pt-32 md:pb-32">
        <div className="container mx-auto px-6 md:px-12 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="mx-auto max-w-4xl space-y-8"
          >
            <div className="inline-flex items-center rounded-full border border-stone-200 bg-white/50 px-4 py-1.5 text-sm font-medium text-stone-600 shadow-sm backdrop-blur-sm">
              <Sparkles className="mr-2 h-3.5 w-3.5 text-amber-500" />
              <span>A gentler approach to growth</span>
            </div>
            <h1 className="font-display text-5xl font-medium tracking-tight sm:text-6xl md:text-7xl lg:text-8xl text-stone-900 leading-[1.1]">
              Nurture your habits, <br className="hidden md:block" />
              <span className="italic text-stone-600">bloom at your own pace.</span>
            </h1>
            <p className="mx-auto max-w-2xl text-lg text-stone-600 md:text-xl leading-relaxed font-light">
              Disconnect from the hustle. Reconnect with yourself. A habit tracker designed to bring peace, clarity, and intention to your daily life.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
              <Button size="lg" onClick={handleSignIn} className="h-14 px-10 text-lg bg-stone-800 hover:bg-stone-700 text-cream-50 rounded-full shadow-xl shadow-stone-200 transition-all hover:-translate-y-1">
                Start for free <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Visual Features Section */}
      <section id="features" className="py-24 bg-cream-100">
        <div className="container mx-auto px-6 md:px-12">
          <div className="text-center max-w-3xl mx-auto mb-20 space-y-4">
            <h2 className="font-display text-4xl font-medium tracking-tight sm:text-5xl text-stone-900">Designed for tranquility</h2>
            <p className="text-xl text-stone-600 font-light">Tools that help you focus on what truly matters.</p>
          </div>

          <div className="space-y-24">
            {/* Feature 1 */}
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="order-2 md:order-1 space-y-6">
                <div className="h-12 w-12 rounded-2xl bg-amber-100 flex items-center justify-center">
                  <Sun className="h-6 w-6 text-amber-700" />
                </div>
                <h3 className="font-display text-3xl font-medium text-stone-900">Morning Rituals</h3>
                <p className="text-lg text-stone-600 leading-relaxed font-light">
                  Start your day with intention. Create a sequence of calming habits—meditation, reading, or simply drinking water—to ground yourself before the world wakes up.
                </p>
              </div>
              <div className="order-1 md:order-2 rounded-3xl overflow-hidden shadow-2xl shadow-stone-200/50 rotate-2 hover:rotate-0 transition-transform duration-700">
                <img 
                  src="https://picsum.photos/seed/morning/800/600" 
                  alt="Peaceful morning routine with coffee and journal" 
                  className="w-full h-auto object-cover hover:scale-105 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>

            {/* Feature 2 */}
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="rounded-3xl overflow-hidden shadow-2xl shadow-stone-200/50 -rotate-2 hover:rotate-0 transition-transform duration-700">
                <img 
                  src="https://picsum.photos/seed/journal/800/600" 
                  alt="Writing in a journal" 
                  className="w-full h-auto object-cover hover:scale-105 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="space-y-6">
                <div className="h-12 w-12 rounded-2xl bg-stone-200 flex items-center justify-center">
                  <BookOpen className="h-6 w-6 text-stone-700" />
                </div>
                <h3 className="font-display text-3xl font-medium text-stone-900">Reflective Journaling</h3>
                <p className="text-lg text-stone-600 leading-relaxed font-light">
                  Capture your thoughts as they arise. Attach notes to your habits to understand *why* you feel a certain way, not just *what* you did.
                </p>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="order-2 md:order-1 space-y-6">
                <div className="h-12 w-12 rounded-2xl bg-indigo-100 flex items-center justify-center">
                  <Moon className="h-6 w-6 text-indigo-700" />
                </div>
                <h3 className="font-display text-3xl font-medium text-stone-900">Evening Wind-down</h3>
                <p className="text-lg text-stone-600 leading-relaxed font-light">
                  Prepare for rest with a structured evening routine. Disconnect from screens, reflect on gratitude, and set yourself up for deep, restorative sleep.
                </p>
              </div>
              <div className="order-1 md:order-2 rounded-3xl overflow-hidden shadow-2xl shadow-stone-200/50 rotate-2 hover:rotate-0 transition-transform duration-700">
                <img 
                  src="https://picsum.photos/seed/night/800/600" 
                  alt="Cozy evening atmosphere" 
                  className="w-full h-auto object-cover hover:scale-105 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Scrolling Testimonials */}
      <section id="stories" className="py-24 overflow-hidden bg-cream-50">
        <div className="container mx-auto px-6 md:px-12 mb-12 text-center">
           <p className="text-sm font-sans font-medium text-stone-500 uppercase tracking-widest">Kind Words from our Community</p>
        </div>
        <div className="relative flex overflow-x-hidden group">
          <div className="animate-marquee whitespace-nowrap flex gap-8 py-4">
            {[...testimonials, ...testimonials].map((text, i) => (
              <div key={i} className="inline-block w-[450px] flex-shrink-0 rounded-2xl border border-stone-100 bg-white p-8 shadow-sm mx-4 whitespace-normal">
                <div className="flex gap-1 mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Heart key={star} className="h-4 w-4 text-rose-300 fill-current" />
                  ))}
                </div>
                <p className="text-lg font-light text-stone-700 leading-relaxed font-sans">"{text}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 bg-white border-t border-stone-100">
        <div className="container mx-auto px-6 md:px-12">
          <div className="text-center max-w-3xl mx-auto mb-20 space-y-6">
            <h2 className="font-display text-4xl font-medium tracking-tight sm:text-5xl text-stone-900">Membership</h2>
            <p className="text-xl text-stone-600 font-light">Join a community dedicated to mindful living.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Free Plan */}
            <Card className="flex flex-col border border-stone-200 shadow-none hover:border-stone-300 transition-colors duration-300 bg-cream-50 rounded-3xl p-2">
              <CardContent className="p-8 flex flex-col h-full">
                <p className="text-stone-500 mb-6 font-light">Plant the seeds of change.</p>
                <div className="mb-8 flex items-baseline text-stone-900">
                  <span className="font-display text-4xl font-medium tracking-tight">Free</span>
                </div>
                <ul className="space-y-4 text-stone-600 mb-8 flex-1">
                  <li className="flex items-center"><Check className="mr-3 h-5 w-5 text-stone-400" /> 3 Daily Habits</li>
                  <li className="flex items-center"><Check className="mr-3 h-5 w-5 text-stone-400" /> Basic Journaling</li>
                  <li className="flex items-center"><Check className="mr-3 h-5 w-5 text-stone-400" /> 7-day History</li>
                </ul>
                <Button variant="outline" className="w-full h-12 text-base font-medium rounded-xl border-stone-300 hover:bg-stone-100 hover:text-stone-900" onClick={handleSignIn}>Begin for Free</Button>
              </CardContent>
            </Card>

            {/* Middle Plan */}
            <Card className="flex flex-col border border-stone-200 shadow-xl shadow-stone-200/50 hover:border-stone-300 transition-colors duration-300 bg-white rounded-3xl p-2 relative">
               <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-amber-100 text-amber-800 text-xs font-bold px-4 py-1 rounded-full uppercase tracking-wide border border-amber-200">Most Popular</div>
              <CardContent className="p-8 flex flex-col h-full">
                <p className="text-stone-500 mb-6 font-light">Nurture your growth.</p>
                <div className="mb-8 flex items-baseline text-stone-900">
                  <span className="font-display text-4xl font-medium tracking-tight">$5</span>
                  <span className="ml-2 text-base font-medium text-stone-400">/month</span>
                </div>
                <ul className="space-y-4 text-stone-600 mb-8 flex-1">
                  <li className="flex items-center"><Check className="mr-3 h-5 w-5 text-amber-500" /> Unlimited Habits</li>
                  <li className="flex items-center"><Check className="mr-3 h-5 w-5 text-amber-500" /> Advanced Journaling</li>
                  <li className="flex items-center"><Check className="mr-3 h-5 w-5 text-amber-500" /> Monthly Insights</li>
                  <li className="flex items-center"><Check className="mr-3 h-5 w-5 text-amber-500" /> Unlimited History</li>
                </ul>
                <Button className="w-full h-12 text-base font-medium bg-stone-800 text-cream-50 hover:bg-stone-700 rounded-xl" onClick={handleSignIn}>Start Trial</Button>
              </CardContent>
            </Card>

            {/* Paid Plan */}
            <Card className="flex flex-col border-none bg-stone-900 text-cream-50 shadow-2xl shadow-stone-200 rounded-3xl p-2 relative overflow-hidden">
              <CardContent className="p-8 flex flex-col h-full relative z-10">
                <p className="text-stone-400 mb-6 font-light">Everything you need to flourish.</p>
                <div className="mb-8 flex items-baseline text-white">
                  <span className="font-display text-4xl font-medium tracking-tight">$9</span>
                  <span className="ml-2 text-base font-medium text-stone-400">/month</span>
                </div>
                <ul className="space-y-4 text-stone-300 mb-8 flex-1">
                  <li className="flex items-center"><Check className="mr-3 h-5 w-5 text-amber-200" /> Everything in Middle Tier</li>
                  <li className="flex items-center"><Check className="mr-3 h-5 w-5 text-amber-200" /> AI Coaching</li>
                  <li className="flex items-center"><Check className="mr-3 h-5 w-5 text-amber-200" /> Data Export</li>
                  <li className="flex items-center"><Check className="mr-3 h-5 w-5 text-amber-200" /> Priority Support</li>
                </ul>
                <Button className="w-full h-12 text-base font-medium bg-cream-50 text-stone-900 hover:bg-cream-100 rounded-xl" onClick={handleSignIn}>Start 14-Day Trial</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-cream-50 text-stone-500 py-16 border-t border-stone-100">
        <div className="container mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-2 font-bold text-xl text-stone-900 font-display">
              <Coffee className="h-6 w-6 text-stone-600" />
              <span>Insight</span>
            </div>
            <div className="flex gap-8 text-sm font-medium">
              <span className="cursor-not-allowed opacity-50">Privacy</span>
              <span className="cursor-not-allowed opacity-50">Terms</span>
              <span className="cursor-not-allowed opacity-50">Contact</span>
            </div>
            <p className="text-sm">© 2024 Insight Inc.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
