import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  Stethoscope,
  Calendar,
  Users,
  Shield,
  CheckCircle,
  Star,
  ArrowRight,
  Heart,
  Clock,
  Award
} from 'lucide-react';
import homeBg from '../../assets/images/home.png';

const Home = () => {
  const { isAuthenticated, user } = useAuth();

  const features = [
    {
      icon: Calendar,
      title: 'Easy Appointment Booking',
      description: 'Schedule appointments with top doctors in just a few clicks. Choose your preferred time and doctor.'
    },
    {
      icon: Users,
      title: 'Expert Doctors',
      description: 'Connect with experienced healthcare professionals across various specialties.'
    },
    {
      icon: Shield,
      title: 'Secure & Private',
      description: 'Your health information is protected with enterprise-grade security and privacy measures.'
    },
    {
      icon: Heart,
      title: 'Quality Care',
      description: 'Receive personalized healthcare services tailored to your specific needs.'
    }
  ];

  const stats = [
    { number: '500+', label: 'Expert Doctors' },
    { number: '10K+', label: 'Happy Patients' },
    { number: '24/7', label: 'Support Available' },
    { number: '98%', label: 'Satisfaction Rate' }
  ];

  return (
    <div className="min-h-screen">
      <header className="w-full bg-white/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2">
            <Stethoscope className="h-6 w-6 text-primary-600" />
            <span className="text-lg font-bold text-secondary-900">AB MedicalCare</span>
          </Link>

          <nav className="hidden md:flex items-center space-x-6">
            <a href="#about" className="text-secondary-700 hover:text-primary-600">About Us</a>
            <a href="#services" className="text-secondary-700 hover:text-primary-600">Services</a>
            <a href="#contact" className="text-secondary-700 hover:text-primary-600">Contact</a>
          </nav>

          <div className="hidden md:flex items-center space-x-3">
            <Link to="/login" className="text-secondary-700 hover:text-primary-600">Sign In</Link>
          </div>

          <button className="md:hidden p-2 rounded-md text-secondary-700 hover:bg-secondary-100">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </header>
      {/* Hero Section */}
      <section
        id="about"
        className="relative bg-cover bg-center"
        style={{ backgroundImage: `url(${homeBg})` }}
      >
        <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0,0,0,0.35)' }} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">
          <div className="text-center">
            <h1 className="text-4xl sm:text-6xl font-bold text-white mb-6">
              Your Health, Our
              <span className="text-primary-200"> Priority</span>
            </h1>
            <p className="text-xl text-primary-100 mb-8 max-w-3xl mx-auto">
              Experience world-class healthcare with our comprehensive medical platform.
              Connect with expert doctors, manage appointments, and take control of your health journey.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {isAuthenticated ? (
                <Link
                  to={`/${user.role}/dashboard`}
                  className="btn-primary text-lg px-8 py-4 flex items-center justify-center"
                >
                  Go to Dashboard
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="btn-secondary text-lg px-8 py-4 flex items-center justify-center group transform transition-all duration-200 hover:scale-105 hover:bg-primary-600 hover:text-white hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    <span className="inline-flex items-center">
                      Get Started
                      <ArrowRight className="ml-2 h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
                    </span>
                  </Link>
                  <Link
                    to="/login"
                    className="btn-secondary text-lg px-8 py-4 flex items-center justify-center group transform transition-all duration-200 hover:scale-105 hover:bg-primary-600 hover:text-white hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    <span className="inline-flex items-center">
                      Sign In
                      <ArrowRight className="ml-2 h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
                    </span>
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Hero Image Placeholder */}
          <div className="mt-16 flex justify-center">
            <div className="w-full max-w-4xl h-64 bg-gradient-to-r from-primary-100 to-secondary-100 rounded-2xl flex items-center justify-center transition-transform duration-300 transform hover:scale-105 hover:shadow-2xl hover:ring-4 hover:ring-primary-300 hover:ring-opacity-40 hover:cursor-pointer group">
              <Stethoscope className="h-44 w-44 text-primary-800 transition-transform duration-300 group-hover:scale-110 group-hover:text-primary-600 stethoscope-anim shadow-xl color-#3eeef7" />
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl sm:text-4xl font-bold text-primary-600 mb-2">
                  {stat.number}
                </div>
                <div className="text-secondary-600 font-medium">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="services" className="py-20 bg-secondary-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-secondary-900 mb-4">
              Why Choose AB MedicalCare?
            </h2>
            <p className="text-xl text-secondary-600 max-w-2xl mx-auto">
              We provide comprehensive healthcare solutions designed to make managing your health simple and effective.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={index}
                  className="card text-center transform transition-all duration-300 hover:-translate-y-2 hover:shadow-lg hover:cursor-pointer hover:scale-105 hover:bg-white/5 group"
                >
                  <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4 transition-colors duration-300 group-hover:bg-primary-600">
                    <Icon className="h-8 w-8 text-primary-600 group-hover:text-white transition-colors duration-300" />
                  </div>
                  <h3 className="text-xl font-semibold text-secondary-900 mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-secondary-600">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-secondary-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-secondary-600">
              Getting healthcare has never been easier
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center mx-auto mb-6 text-white font-bold text-xl">
                1
              </div>
              <h3 className="text-xl font-semibold text-secondary-900 mb-3">
                Create Account
              </h3>
              <p className="text-secondary-600">
                Sign up and complete your profile to get started with personalized healthcare services.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center mx-auto mb-6 text-white font-bold text-xl">
                2
              </div>
              <h3 className="text-xl font-semibold text-secondary-900 mb-3">
                Book Appointment
              </h3>
              <p className="text-secondary-600">
                Choose your doctor, select a convenient time, and book your appointment instantly.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center mx-auto mb-6 text-white font-bold text-xl">
                3
              </div>
              <h3 className="text-xl font-semibold text-secondary-900 mb-3">
                Get Care
              </h3>
              <p className="text-secondary-600">
                Attend your appointment and receive quality healthcare from experienced professionals.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Ready to Take Control of Your Health?
          </h2>
          <p className="text-xl text-primary-100 mb-8">
            Join thousands of patients who trust AB MedicalCare for their healthcare needs.
          </p>

          {!isAuthenticated && (
            <Link
              to="/register"
              className="inline-flex items-center bg-white text-primary-600 font-semibold px-8 py-4 rounded-lg hover:bg-secondary-50 transition-colors duration-200"
            >
              Start Your Journey
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-secondary-900 text-secondary-300 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <Stethoscope className="h-8 w-10 text-primary-500" />
                <span className="text-2xl font-bold text-white">MedicalCare</span>
              </div>
              <p className="text-secondary-400 mb-4">
                Providing quality healthcare services with compassion and excellence.
              </p>
            </div>

            <div>
              <h3 className="text-white font-semibold mb-4">Services</h3>
              <ul className="space-y-2">
                <li>General Medicine</li>
                <li>Specialized Care</li>
                <li>Emergency Services</li>
                <li>Telemedicine</li>
              </ul>
            </div>

            <div>
              <h3 className="text-white font-semibold mb-4">Contact</h3>
              <ul className="space-y-2">
                <li>support@ABmedicalcare.com</li>
                <li>+251 (911) 862282</li>
                <li>24/7 Support</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-secondary-700 mt-8 pt-8 text-center">
            <p>&copy; 2025 AB MedicalCare. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
