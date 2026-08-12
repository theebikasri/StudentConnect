import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState, useEffect } from "react";
import {
  FiArrowRight,
  FiStar,
  FiCalendar,
  FiCheckCircle,
  FiUsers,
  FiUserPlus,
  FiClock,
  FiMessageSquare,
  FiShield,
  FiChevronDown,
  FiBell,
} from "react-icons/fi";
import Button from "../components/ui/Button";
import styles from "./Landing.module.css";

const Landing = () => {
  const { isAuthenticated, loading } = useAuth();
  const [animatedStats, setAnimatedStats] = useState({ students: 0, reports: 0, reps: 0 });

  useEffect(() => {
    const duration = 2000;
    const steps = 60;
    const targets = { students: 500, reports: 1200, reps: 25 };
    let step = 0;

    const timer = setInterval(() => {
      step++;
      const progress = step / steps;
      setAnimatedStats({
        students: Math.floor(targets.students * progress),
        reports: Math.floor(targets.reports * progress),
        reps: Math.floor(targets.reps * progress),
      });
      if (step >= steps) clearInterval(timer);
    }, duration / steps);

    return () => clearInterval(timer);
  }, []);

  if (loading) return null;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const featureHighlights = [
    {
      icon: FiMessageSquare,
      title: "REPORT & CONNECT",
      description: "Raise concerns and connect with the right campus representative.",
      color: "#10B981",
    },
    {
      icon: FiCheckCircle,
      title: "TRACK YOUR COMPLAINTS",
      description: "Follow complaint status and continue conversations with representatives.",
      color: "#3B82F6",
    },
    {
      icon: FiShield,
      title: "STUDENT SERVICES",
      description: "Access feedback, information and student services from one dashboard.",
      color: "#8B5CF6",
    },
  ];

  const howItWorks = [
    {
      step: "01",
      title: "CREATE ACCOUNT",
      description: "Sign up with your college email and join the StudentConnect campus community.",
      icon: FiUserPlus,
    },
    {
      step: "02",
      title: "SUBMIT CONCERNS",
      description: "Report concerns with the right category, details, photos, and optional anonymous submission.",
      icon: FiMessageSquare,
    },
    {
      step: "03",
      title: "REP CONNECTION",
      description: "Connect with the appropriate Mess, Cleanliness, Discipline, or Student Representative.",
      icon: FiShield,
    },
    {
      step: "04",
      title: "TRACK STATUS",
      description: "Receive updates, follow real-time responses, and monitor the progress of your concern.",
      icon: FiClock,
    },
    {
      step: "05",
      title: "GET RESOLUTION",
      description: "Receive responses and solutions from the appropriate representative and follow your concern until it is resolved.",
      icon: FiCheckCircle,
    },
    {
      step: "06",
      title: "SHARE FEEDBACK",
      description: "Rate your experience and share feedback after resolution to help improve student support.",
      icon: FiStar,
    },
  ];

  const faqs = [
    {
      question: "Is StudentConnect free for students?",
      answer: "Yes! StudentConnect is completely free for all campus students to raise concerns and communicate with representatives.",
    },
    {
      question: "How do anonymous submissions work?",
      answer: "When you select 'Submit Anonymously', your identity is masked on the backend. Representatives can respond without seeing your personal details.",
    },
    {
      question: "Who reviews my reported issues?",
      answer: "Issues are routed directly to the assigned department representative (Mess Rep, Cleanliness Rep, Discipline Rep, or General Secretary).",
    },
    {
      question: "Can I track the progress of my issue?",
      answer: "Yes! Your dashboard displays real-time status updates (Pending, In Progress, Resolved) and allows interactive message replies.",
    },
  ];

  return (
    <div className={styles.landing}>
      {/* Navigation */}
      <header className={styles.header}>
        <nav className={styles.nav}>
          <div className={styles.logo}>
            <FiShield className={styles.logoIcon} style={{ color: "#10b981", fontSize: "1.5rem" }} />
            <span className={styles.logoText}>StudentConnect</span>
          </div>
          <div className={styles.navLinks}>
            <a href="#features" className={styles.navLink}>Features</a>
            <a href="#how-it-works" className={styles.navLink}>How It Works</a>
            <a href="#faq" className={styles.navLink}>FAQ</a>
            <Link to="/login">
              <Button variant="ghost" size="small">Login</Button>
            </Link>
            <Link to="/register">
              <Button variant="primary" size="small">Get Started</Button>
            </Link>
          </div>
          <button className={styles.mobileMenuBtn}>
            <span></span>
            <span></span>
            <span></span>
          </button>
        </nav>
      </header>

      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.heroBackground}>
          <div className={styles.heroBubble1}></div>
          <div className={styles.heroBubble2}></div>
          <div className={styles.heroBubble3}></div>
        </div>

        <div className={styles.heroContent}>
          <div className={styles.heroText}>
            <div className={styles.badge}>
              <FiCheckCircle /> StudentConnect Platform
            </div>
            <h1 className={styles.heroTitle}>
              One Platform.
              <br />
              <span className={styles.highlight}>Every Student Need.</span>
            </h1>
            <p className={styles.heroSubtitle}>
              Connect with your campus community, raise concerns, access important information, and stay connected with your representatives — all in one place.
            </p>
            <div className={styles.heroCta}>
              <Link to="/register">
                <Button size="large" icon={FiArrowRight} iconPosition="right">
                  Get Started →
                </Button>
              </Link>
              <a href="#features">
                <Button variant="outline" size="large">
                  Explore Features
                </Button>
              </a>
            </div>
            <p className={styles.heroSupportText}>Built for a better student experience</p>
          </div>

          <div className={styles.heroVisual}>
            <div className={styles.campusCardVisual}>
              <div className={styles.visualHeader}>
                <div className={styles.visualDotGroup}>
                  <span className={styles.dotRed}></span>
                  <span className={styles.dotYellow}></span>
                  <span className={styles.dotGreen}></span>
                </div>
                <span className={styles.visualTitle}>StudentConnect Portal</span>
              </div>
              <div className={styles.visualBody}>
                <div className={styles.previewCard}>
                  <div className={styles.previewBadgeGreen}><FiBell size={14} style={{ marginRight: '4px' }} /> Notice</div>
                  <h4>Campus Facilities & Announcements</h4>
                  <p>Check active updates from representative leaders.</p>
                </div>
                <div className={styles.previewCard}>
                  <div className={styles.previewBadgeBlue}>💬 Direct Support</div>
                  <h4>Interactive Representative Thread</h4>
                  <p>Communicate directly with assigned representatives.</p>
                </div>
                <div className={styles.previewCard}>
                  <div className={styles.previewBadgePurple}>⚡ Live Tracking</div>
                  <h4>Real-Time Resolution Progress</h4>
                  <p>Monitor concern statuses from pending to resolved.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <a href="#features" className={styles.scrollDown}>
          <FiChevronDown />
        </a>
      </section>

      {/* Feature Highlight Area */}
      <section id="features" className={styles.features}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionBadge}>StudentConnect Services</span>
          <h2 className={styles.sectionTitle}>Everything Students Need</h2>
          <p className={styles.sectionSubtitle}>
            One place to report concerns, connect with representatives, and stay informed.
          </p>
        </div>
        <div className={styles.featureGrid}>
          {featureHighlights.map((feature, index) => (
            <div key={index} className={styles.featureCard}>
              <div className={styles.featureIcon} style={{ background: `${feature.color}15`, color: feature.color }}>
                <feature.icon />
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className={styles.howItWorks}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionBadge}>Simple Process</span>
          <h2 className={styles.sectionTitle}>How StudentConnect Works</h2>
          <p className={styles.sectionSubtitle}>
            From raising a concern to getting it resolved.
          </p>
        </div>
        <div className={styles.stepsGrid}>
          {howItWorks.map((step, index) => (
            <div key={index} className={styles.stepCard}>
              <div className={styles.stepNumber}>{step.step}</div>
              <div className={styles.stepIcon}>
                <step.icon />
              </div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className={styles.faq}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionBadge}>FAQ</span>
          <h2 className={styles.sectionTitle}>Common Questions</h2>
          <p className={styles.sectionSubtitle}>
            Quick answers to help you get started
          </p>
        </div>
        <div className={styles.faqGrid}>
          {faqs.map((faq, index) => (
            <div key={index} className={styles.faqCard}>
              <div className={styles.faqQuestion}>
                <FiMessageSquare />
                {faq.question}
              </div>
              <p className={styles.faqAnswer}>{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA Section */}
      <section className={styles.finalCta}>
        <div className={styles.ctaContent}>
          <h2>Ready to Connect with Your Campus?</h2>
          <p>Join students who use StudentConnect for seamless communication and concern tracking.</p>
          <div className={styles.ctaButtons}>
            <Link to="/register">
              <Button size="large" icon={FiArrowRight} iconPosition="right">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerContent}>
          <div className={styles.footerBrand}>
            <div className={styles.logo}>
              <FiShield className={styles.logoIcon} style={{ color: "#10b981", fontSize: "1.5rem" }} />
              <span className={styles.logoText}>StudentConnect</span>
            </div>
            <p>Connecting students with campus representatives and services.</p>
          </div>
          <div className={styles.footerLinks}>
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#faq">FAQ</a>
            <Link to="/login">Login</Link>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <p>© 2026 StudentConnect. Built for a better campus community.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
