import { useState } from "react";
import {
  ArrowRight, Menu, X, Search, ShieldCheck, Wallet, FileText,
  ScanLine, Image as ImageIcon, CreditCard, Landmark, GraduationCap,
  Tractor, Users, ClipboardList, ChevronRight, Sparkles, Headset,
  LockKeyhole, Zap, Globe2
} from "lucide-react";

const services = [
  { name: "PAN Card Services", desc: "PAN application and correction assistance", icon: CreditCard, tag: "Popular" },
  { name: "Voter ID Services", desc: "Voter services and application guidance", icon: Users },
  { name: "Aadhaar Assistance", desc: "Guidance for authorised Aadhaar services", icon: ShieldCheck },
  { name: "Bihar RTPS Services", desc: "Caste, income and residence applications", icon: FileText, tag: "Bihar" },
  { name: "Ration Card Services", desc: "Application support and document help", icon: ClipboardList },
  { name: "Farmer Services", desc: "Agriculture schemes and farmer assistance", icon: Tractor },
  { name: "Education Services", desc: "Scholarship and student application support", icon: GraduationCap },
  { name: "Banking & Payments", desc: "Access enabled banking and bill-pay services", icon: Landmark },
  { name: "Driving Licence & RC", desc: "Transport service application assistance", icon: FileText },
  { name: "Passport Services", desc: "Passport application preparation support", icon: Globe2 },
  { name: "Photo & Print Studio", desc: "Prepare photos and print-ready layouts", icon: ImageIcon },
  { name: "PDF & Document Tools", desc: "Resize, organise and prepare documents", icon: ScanLine },
];

const tools = [
  { name: "Passport Photo Maker", desc: "Create clean passport-size photo sheets", icon: ImageIcon },
  { name: "PDF Tools", desc: "Merge, split and organise PDF files", icon: FileText },
  { name: "Document Scanner", desc: "Prepare clear document scans", icon: ScanLine },
  { name: "Photo Resize", desc: "Resize photos to required dimensions", icon: Sparkles },
];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const filtered = services.filter((service) =>
    (service.name + " " + service.desc).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="app-shell">
      <div className="top-strip"><span><ShieldCheck size={14} /> Built for Digital Service Operators</span><span>One Portal. Multiple Services. Smarter Work.</span></div>
      <header className="header">
        <a className="brand" href="#"><span className="brand-mark"><Zap size={23} fill="currentColor" /></span><span><b>VLE <em>SmartDesk</em></b><small>ALL-IN-ONE SERVICE PORTAL</small></span></a>
        <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? <X /> : <Menu />}</button>
        <nav className={menuOpen ? "nav nav-open" : "nav"}>
          <a href="#services" onClick={() => setMenuOpen(false)}>Services</a>
          <a href="#tools" onClick={() => setMenuOpen(false)}>Free Tools</a>
          <a href="#how" onClick={() => setMenuOpen(false)}>How It Works</a>
          <a href="#support" onClick={() => setMenuOpen(false)}>Support</a>
          <button className="login-btn" onClick={() => alert("Operator login will be enabled in the next development phase.")}>Operator Login <ArrowRight size={16} /></button>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div className="hero-glow glow-one" /><div className="hero-glow glow-two" />
          <div className="hero-content">
            <div className="eyebrow"><span className="pulse" /> YOUR DIGITAL WORKSPACE</div>
            <h1>Every Service.<br /><span>One Smart Desk.</span></h1>
            <p className="hero-copy">A smarter workspace for CSC operators, cyber cafes and digital service centres. Manage services, prepare documents and simplify your daily work — all in one place.</p>
            <div className="hero-actions"><a className="primary-btn" href="#services">Explore Services <ArrowRight size={18} /></a><a className="secondary-btn" href="#tools">Explore Free Tools</a></div>
            <div className="trust-row"><span><ShieldCheck size={16} /> Operator-focused</span><span><LockKeyhole size={16} /> Secure-by-design</span><span><Zap size={16} /> Easy workflow</span></div>
          </div>
          <div className="hero-visual">
            <div className="dashboard-card">
              <div className="dash-top"><div><span className="dash-dot" /><span className="dash-dot" /><span className="dash-dot" /></div><span>SMARTDESK OVERVIEW</span><span className="live-label">PREVIEW</span></div>
              <div className="dash-welcome"><div><small>OPERATOR WORKSPACE</small><h3>Your work, organised.</h3></div><div className="avatar">V</div></div>
              <div className="dash-stats"><div><span className="stat-icon blue"><Wallet /></span><small>Wallet</small><b>₹ — — —</b><em>Connect to get started</em></div><div><span className="stat-icon mint"><ClipboardList /></span><small>Service Orders</small><b>— —</b><em>Track your activity</em></div></div>
              <div className="dash-section-title">QUICK ACCESS <span>View all</span></div>
              <div className="quick-grid"><div><CreditCard /><span>PAN Services</span></div><div><FileText /><span>Certificates</span></div><div><ImageIcon /><span>Photo Studio</span></div><div><ScanLine /><span>PDF Tools</span></div></div>
              <div className="dash-foot"><ShieldCheck size={15} /> Your digital service workspace</div>
            </div>
            <div className="float-card float-left"><span className="float-icon"><FileText /></span><span><b>Service Hub</b><small>Multiple categories</small></span></div>
            <div className="float-card float-right"><span className="float-icon mint-bg"><Sparkles /></span><span><b>Smart Tools</b><small>Ready when you are</small></span></div>
          </div>
          <div className="hero-bottom"><span>DESIGNED FOR INDIA'S DIGITAL SERVICE NETWORK</span><div><i /> SIMPLE <i /> PRACTICAL <i /> OPERATOR-FIRST</div></div>
        </section>

        <section className="benefit-bar">
          <div><span className="benefit-icon"><Wallet /></span><span><b>Wallet & Transactions</b><small>One place to track activity</small></span></div>
          <div><span className="benefit-icon"><FileText /></span><span><b>Service Management</b><small>Organised service categories</small></span></div>
          <div><span className="benefit-icon"><ScanLine /></span><span><b>Document Tools</b><small>Useful everyday utilities</small></span></div>
          <div><span className="benefit-icon"><Headset /></span><span><b>Operator Support</b><small>Help when you need it</small></span></div>
        </section>

        <section className="section services-section" id="services">
          <div className="section-heading"><div><div className="section-kicker">SERVICE DIRECTORY</div><h2>Services at your fingertips</h2><p>Explore popular digital service categories from one organised workspace.</p></div><a href="#services" className="text-link">Browse categories <ArrowRight size={16} /></a></div>
          <div className="search-box"><Search size={19} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search services — PAN, voter ID, certificates..." /><span>{filtered.length} categories</span></div>
          <div className="service-grid">{filtered.map((service) => { const Icon = service.icon; return <article className="service-card" key={service.name}><div className="service-card-top"><span className="service-icon"><Icon size={22} /></span>{service.tag && <span className="tag">{service.tag}</span>}</div><h3>{service.name}</h3><p>{service.desc}</p><a href="#how">Explore service <ChevronRight size={16} /></a></article>; })}</div>
          {filtered.length === 0 && <div className="empty-state">No matching service found. Try another search.</div>}
          <p className="disclaimer">Availability depends on authorised providers, applicable rules and service eligibility. VLE SmartDesk is an independent operator workspace, not a government website.</p>
        </section>

        <section className="tools-section" id="tools"><div className="section"><div className="section-heading"><div><div className="section-kicker">EVERYDAY UTILITIES</div><h2>Useful tools. Less hassle.</h2><p>Quick document and photo utilities for your daily work.</p></div><span className="free-pill">OPERATOR TOOLKIT</span></div><div className="tool-grid">{tools.map((tool) => { const Icon = tool.icon; return <article className="tool-card" key={tool.name}><span className="tool-icon"><Icon /></span><div><h3>{tool.name}</h3><p>{tool.desc}</p></div><button aria-label={"Open " + tool.name} onClick={() => alert("This tool will be activated in the tools development phase.")}><ArrowRight /></button></article>; })}</div></div></section>

        <section className="how-section section" id="how"><div className="section-heading centered"><div className="section-kicker">SIMPLE WORKFLOW</div><h2>Made for the way operators work</h2><p>A clear path from sign-in to service management.</p></div><div className="steps"><div><span>01</span><h3>Create your workspace</h3><p>Register as an operator and set up your profile.</p></div><div><span>02</span><h3>Access your services</h3><p>Explore available categories and everyday tools.</p></div><div><span>03</span><h3>Manage your activity</h3><p>Track orders, wallet entries and service history.</p></div></div></section>

        <section className="cta-section" id="support"><div><div className="section-kicker">VLE SMARTDESK</div><h2>Your work deserves a smarter desk.</h2><p>One organised workspace for your digital service journey.</p></div><a href="mailto:support@vlesmartdesk.in" className="cta-btn">Contact Support <ArrowRight size={17} /></a></section>
      </main>
      <footer><a className="brand footer-brand" href="#"><span className="brand-mark"><Zap size={21} fill="currentColor" /></span><span><b>VLE <em>SmartDesk</em></b><small>ALL-IN-ONE SERVICE PORTAL</small></span></a><p>Independent digital service workspace for operators across India.</p><div className="footer-bottom"><span>© {new Date().getFullYear()} VLE SmartDesk. All rights reserved.</span><span>Not affiliated with any government department.</span></div></footer>
    </div>
  );
}

export default App;