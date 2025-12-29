import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { BookOpen, Users, Award, Calendar, MapPin, Phone, Mail, Menu, X, LogIn, ChevronDown, Briefcase, Shield, ScanLine } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import logo from "figma:asset/3b2e29454b5de3085d58e72a621f9daaf163f265.png";

interface LandingPageProps {
  onVisitorClick: () => void;
  onEmployeeLogin: () => void;
  onAdminLogin: () => void;
  onSecurityLogin: () => void;
  onDfdClick?: () => void;
  onErdClick?: () => void;
}

export function LandingPage({ onVisitorClick, onEmployeeLogin, onAdminLogin, onSecurityLogin, onDfdClick, onErdClick }: LandingPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });
  
  const homeRef = useRef<HTMLAnchorElement>(null);
  const aboutRef = useRef<HTMLAnchorElement>(null);
  const contactRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      const sections = ["home", "about", "contact"];
      const scrollPosition = window.scrollY + window.innerHeight / 2; // Middle of viewport

      // Check from bottom to top
      for (let i = sections.length - 1; i >= 0; i--) {
        const section = sections[i];
        const element = document.getElementById(section);
        if (element) {
          const offsetTop = element.offsetTop;
          const offsetBottom = offsetTop + element.offsetHeight;
          
          // Check if middle of viewport is within this section
          if (scrollPosition >= offsetTop && scrollPosition < offsetBottom) {
            setActiveSection(section);
            return;
          }
        }
      }
      
      // Fallback: if we're near the bottom of the page, activate contact
      const scrollHeight = document.documentElement.scrollHeight;
      const clientHeight = window.innerHeight;
      const scrollTop = window.scrollY;
      
      if (scrollTop + clientHeight >= scrollHeight - 100) {
        setActiveSection("contact");
      }
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll(); // Initial check

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    // Update indicator position based on active section
    const updateIndicator = () => {
      let activeRef: HTMLAnchorElement | null = null;
      
      if (activeSection === "home" && homeRef.current) {
        activeRef = homeRef.current;
      } else if (activeSection === "about" && aboutRef.current) {
        activeRef = aboutRef.current;
      } else if (activeSection === "contact" && contactRef.current) {
        activeRef = contactRef.current;
      }

      if (activeRef) {
        const navContainer = activeRef.parentElement;
        if (navContainer) {
          const containerRect = navContainer.getBoundingClientRect();
          const linkRect = activeRef.getBoundingClientRect();
          
          setIndicatorStyle(prev => {
            const newLeft = linkRect.left - containerRect.left;
            const newWidth = linkRect.width;
            
            // Only update if values changed
            if (prev.left !== newLeft || prev.width !== newWidth) {
              return { left: newLeft, width: newWidth };
            }
            return prev;
          });
        }
      }
    };

    // Use requestAnimationFrame to prevent excessive updates
    const handleResize = () => {
      requestAnimationFrame(updateIndicator);
    };

    updateIndicator();
    window.addEventListener("resize", handleResize);
    
    return () => window.removeEventListener("resize", handleResize);
  }, [activeSection]);

  return (
    <div className="min-h-screen bg-white">
      {/* Header/Navigation */}
      <header className="sticky top-0 z-50 bg-white shadow-md">
        <nav className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img 
                src={logo} 
                alt="Initao College Logo" 
                className="w-12 h-12" 
              />
              <div>
                <h1 className="text-orange-600">Initao College</h1>
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-6">
              <div className="relative flex gap-6">
                <a 
                  href="#home" 
                  className={`py-2 transition-colors ${activeSection === "home" ? "text-orange-600" : "text-gray-700 hover:text-orange-600"}`}
                  ref={homeRef}
                >
                  Home
                </a>
                <a 
                  href="#about" 
                  className={`py-2 transition-colors ${activeSection === "about" ? "text-orange-600" : "text-gray-700 hover:text-orange-600"}`}
                  ref={aboutRef}
                >
                  About
                </a>
                <a 
                  href="#contact" 
                  className={`py-2 transition-colors ${activeSection === "contact" ? "text-orange-600" : "text-gray-700 hover:text-orange-600"}`}
                  ref={contactRef}
                >
                  Contact
                </a>
                
                {/* Sliding Orange Indicator */}
                <div 
                  className="absolute bottom-0 h-0.5 bg-orange-600 transition-all duration-300 ease-in-out"
                  style={{
                    width: `${indicatorStyle.width}px`,
                    left: `${indicatorStyle.left}px`,
                  }}
                />
              </div>
              
              {/* Employee Login Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="border-orange-600 text-orange-600 hover:bg-orange-50">
                    <LogIn className="w-4 h-4 mr-2" />
                    Login as Employee
                    <ChevronDown className="w-4 h-4 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem onClick={onEmployeeLogin} className="cursor-pointer">
                    <Briefcase className="w-4 h-4 mr-2" />
                    <span>Employee Gate Pass</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={onAdminLogin} className="cursor-pointer">
                    <Shield className="w-4 h-4 mr-2" />
                    <span>Admin Portal</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={onSecurityLogin} className="cursor-pointer">
                    <ScanLine className="w-4 h-4 mr-2" />
                    <span>Security Guard</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden text-gray-700"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <div className="md:hidden mt-4 pb-4 space-y-3">
              <a 
                href="#home" 
                className="block text-gray-700 hover:text-orange-600 transition-colors py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Home
              </a>
              <a 
                href="#about" 
                className="block text-gray-700 hover:text-orange-600 transition-colors py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                About
              </a>
              <a 
                href="#contact" 
                className="block text-gray-700 hover:text-orange-600 transition-colors py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Contact
              </a>
              <div className="pt-3 border-t border-gray-200 space-y-2">
                <p className="text-sm text-gray-500 mb-3">Login as Employee</p>
                <Button 
                  onClick={() => {
                    onEmployeeLogin();
                    setMobileMenuOpen(false);
                  }} 
                  variant="outline" 
                  className="w-full justify-start border-orange-600 text-orange-600 hover:bg-orange-50"
                >
                  <Briefcase className="w-4 h-4 mr-2" />
                  Employee Gate Pass
                </Button>
                <Button 
                  onClick={() => {
                    onAdminLogin();
                    setMobileMenuOpen(false);
                  }} 
                  variant="outline" 
                  className="w-full justify-start border-orange-600 text-orange-600 hover:bg-orange-50"
                >
                  <Shield className="w-4 h-4 mr-2" />
                  Admin Portal
                </Button>
                <Button 
                  onClick={() => {
                    onSecurityLogin();
                    setMobileMenuOpen(false);
                  }} 
                  variant="outline" 
                  className="w-full justify-start border-orange-600 text-orange-600 hover:bg-orange-50"
                >
                  <ScanLine className="w-4 h-4 mr-2" />
                  Security Guard
                </Button>
              </div>
            </div>
          )}
        </nav>
      </header>

      {/* Hero Section - Visitor Appointment Booking */}
      <section id="home" className="relative bg-gradient-to-br from-orange-50 to-orange-100 py-20 md:py-32">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="inline-block bg-orange-600 text-white px-4 py-2 rounded-full text-sm">
                Visitor Pass System
              </div>
              <h1 className="text-4xl md:text-6xl text-gray-900">
                Welcome to <span className="text-orange-600">Initao College</span>
              </h1>
              <p className="text-lg text-gray-700">
                Planning to visit our campus? Book your visitor appointment online for a seamless and secure campus visit experience.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  onClick={onVisitorClick}
                  className="bg-orange-600 hover:bg-orange-700 text-lg px-8 py-6"
                >
                  <Calendar className="w-5 h-5 mr-2" />
                  Book Visitor Appointment
                </Button>
              </div>
              
              {/* Features List */}
              <div className="pt-6 space-y-3">
                <div className="flex items-center gap-3 text-gray-700">
                  <div className="w-6 h-6 bg-orange-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-xs">✓</span>
                  </div>
                  <span>Quick and easy online booking</span>
                </div>
                <div className="flex items-center gap-3 text-gray-700">
                  <div className="w-6 h-6 bg-orange-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-xs">✓</span>
                  </div>
                  <span>Automatic approval for low-risk visits</span>
                </div>
                <div className="flex items-center gap-3 text-gray-700">
                  <div className="w-6 h-6 bg-orange-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-xs">✓</span>
                  </div>
                  <span>Secure QR code pass generation</span>
                </div>
              </div>
            </div>
            <div className="relative">
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb2xsZWdlJTIwY2FtcHVzfGVufDF8fHx8MTczMzc2MjQwMHww&ixlib=rb-4.1.0&q=80&w=1080"
                alt="Initao College Campus"
                className="rounded-lg shadow-2xl"
              />
              <div className="absolute -bottom-6 -left-6 bg-orange-600 text-white p-6 rounded-lg shadow-lg">
                <p className="text-3xl">24/7</p>
                <p className="text-sm">Online Booking</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl text-gray-900 mb-4">About Initao College</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              A legacy of academic excellence and character formation since 1975
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="p-8 text-center border-t-4 border-orange-600 hover:shadow-lg transition-shadow">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-100 rounded-full mb-4">
                <BookOpen className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="text-xl mb-3">Academic Excellence</h3>
              <p className="text-gray-600">
                Comprehensive programs designed to prepare students for success in their chosen fields
              </p>
            </Card>

            <Card className="p-8 text-center border-t-4 border-orange-600 hover:shadow-lg transition-shadow">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-100 rounded-full mb-4">
                <Users className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="text-xl mb-3">Community Focused</h3>
              <p className="text-gray-600">
                Building strong relationships and fostering a supportive learning environment
              </p>
            </Card>

            <Card className="p-8 text-center border-t-4 border-orange-600 hover:shadow-lg transition-shadow">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-100 rounded-full mb-4">
                <Award className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="text-xl mb-3">Proven Success</h3>
              <p className="text-gray-600">
                Our graduates excel in their careers and make meaningful contributions to society
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-gradient-to-br from-orange-600 to-orange-700 text-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl mb-4">Get in Touch</h2>
              <p className="text-lg text-orange-100">
                Have questions? We're here to help you find the answers.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-white/20 rounded-full mb-4">
                  <MapPin className="w-6 h-6" />
                </div>
                <h3 className="mb-2">Visit Us</h3>
                <p className="text-orange-100">Initao, Misamis Oriental<br />Philippines</p>
              </div>

              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-white/20 rounded-full mb-4">
                  <Phone className="w-6 h-6" />
                </div>
                <h3 className="mb-2">Call Us</h3>
                <p className="text-orange-100">(088) 123-4567<br />Mon-Fri 8AM-5PM</p>
              </div>

              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-white/20 rounded-full mb-4">
                  <Mail className="w-6 h-6" />
                </div>
                <h3 className="mb-2">Email Us</h3>
                <p className="text-orange-100">info@initaocollege.edu.ph<br />admissions@initaocollege.edu.ph</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <img src={logo} alt="Initao College Logo" className="w-10 h-10" />
                <div>
                  <p className="text-white">Initao College</p>
                </div>
              </div>
              <p className="text-sm text-gray-400">
                Empowering students to achieve their dreams since 1975.
              </p>
            </div>

            <div>
              <h4 className="text-white mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#about" className="hover:text-orange-500 transition-colors">About Us</a></li>
                <li><a href="#contact" className="hover:text-orange-500 transition-colors">Contact</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white mb-4">Resources</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-orange-500 transition-colors">Student Portal</a></li>
                <li><a href="#" className="hover:text-orange-500 transition-colors">Faculty Portal</a></li>
                <li><a href="#" className="hover:text-orange-500 transition-colors">Library</a></li>
                <li><a href="#" className="hover:text-orange-500 transition-colors">Campus Map</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white mb-4">Contact Us</h4>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0 text-orange-500" />
                  <span className="text-gray-400">Initao, Misamis Oriental, Philippines</span>
                </li>
                <li className="flex items-start gap-2">
                  <Phone className="w-4 h-4 mt-0.5 flex-shrink-0 text-orange-500" />
                  <a href="tel:+6388123456" className="text-gray-400 hover:text-orange-500 transition-colors">(088) 123-4567</a>
                </li>
                <li className="flex items-start gap-2">
                  <Mail className="w-4 h-4 mt-0.5 flex-shrink-0 text-orange-500" />
                  <a href="mailto:info@initaocollege.edu.ph" className="text-gray-400 hover:text-orange-500 transition-colors">info@initaocollege.edu.ph</a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2025 Initao College. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}