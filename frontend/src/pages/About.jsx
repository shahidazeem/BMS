// filename: frontend/src/pages/About.jsx — About Us page with Pakistani context
import React from 'react';
import { 
  Users, 
  Award, 
  Heart, 
  Clock, 
  ChefHat, 
  Leaf,
  Star,
  MapPin,
  Calendar
} from 'lucide-react';

const About = () => {
  const values = [
    {
      icon: <Heart className="w-8 h-8 text-red-500" />,
      title: "Family Tradition",
      description: "Rooted in generations of Pakistani baking traditions, passed down through loving hands."
    },
    {
      icon: <Leaf className="w-8 h-8 text-green-500" />,
      title: "Fresh & Halal",
      description: "100% Halal ingredients sourced locally from trusted Pakistani suppliers."
    },
    {
      icon: <ChefHat className="w-8 h-8 text-orange-500" />,
      title: "Master Craftsmanship",
      description: "Our Ustad bakers blend traditional Pakistani recipes with modern techniques."
    },
    {
      icon: <Users className="w-8 h-8 text-blue-500" />,
      title: "Community First",
      description: "Proudly serving the people of Karachi with warmth and Pakistani hospitality."
    }
  ];

  const team = [
    {
      name: "Muhammad Asif",
      role: "Head Baker & Founder",
      experience: "25+ years",
      specialty: "Traditional Pakistani sweets & breads",
      image: "👨‍🍳"
    },
    {
      name: "Fatima Sheikh",
      role: "Pastry Chef",
      experience: "15+ years",
      specialty: "Modern fusion desserts",
      image: "👩‍🍳"
    },
    {
      name: "Ali Hassan",
      role: "Production Manager",
      experience: "12+ years",
      specialty: "Quality control & operations",
      image: "👨‍💼"
    },
    {
      name: "Ayesha Khan",
      role: "Customer Relations",
      experience: "8+ years",
      specialty: "Custom orders & events",
      image: "👩‍💼"
    }
  ];

  const milestones = [
    {
      year: "1995",
      title: "The Beginning",
      description: "Started as a small neighborhood bakery in Gulshan-e-Iqbal with just 2 employees and traditional tandoor."
    },
    {
      year: "2005",
      title: "Expansion",
      description: "Opened second location in Defence and introduced modern baking equipment while maintaining traditional recipes."
    },
    {
      year: "2015",
      title: "Recognition",
      description: "Won 'Best Bakery in Karachi' award and started supplying to major hotels and restaurants."
    },
    {
      year: "2020",
      title: "Digital Transformation",
      description: "Launched online ordering and delivery service during pandemic, serving customers across Karachi."
    },
    {
      year: "2024",
      title: "Golden Crust Today",
      description: "Now serving 1000+ customers daily with 50+ employees and commitment to quality that never wavers."
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-orange-600 to-orange-700 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-6">About Golden Crust Bakery</h1>
          <p className="text-xl text-orange-100 max-w-3xl mx-auto leading-relaxed">
            For over 25 years, we've been Karachi's beloved neighborhood bakery, 
            crafting authentic Pakistani flavors with love, tradition, and the finest Halal ingredients.
          </p>
          <div className="flex items-center justify-center space-x-8 mt-8">
            <div className="text-center">
              <div className="text-3xl font-bold">29</div>
              <div className="text-orange-200">Years of Service</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold">50+</div>
              <div className="text-orange-200">Team Members</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold">1000+</div>
              <div className="text-orange-200">Daily Customers</div>
            </div>
          </div>
        </div>
      </div>

      {/* Our Story Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">Our Story</h2>
              <div className="w-24 h-1 bg-orange-500 mx-auto"></div>
            </div>
            
            <div className="prose prose-lg max-w-none text-gray-600 leading-relaxed">
              <p className="text-xl mb-8">
                Golden Crust Bakery began in 1995 when <strong>Muhammad Asif</strong>, a passionate baker from Lahore, 
                moved to Karachi with a dream and his grandmother's handwritten recipes. Starting from a small 
                shop in Gulshan-e-Iqbal with just a traditional tandoor and unwavering determination, 
                he began serving the local community with authentic Pakistani baked goods.
              </p>
              
              <p className="mb-6">
                Our founder believed that food is not just sustenance—it's a bridge that connects hearts, 
                families, and communities. This philosophy, deeply rooted in Pakistani culture of 
                <em>"Mehman Nawazi"</em> (hospitality), became the foundation of everything we do. 
                Every product we create carries the warmth of Pakistani tradition and the promise of quality.
              </p>
              
              <p className="mb-6">
                Today, Golden Crust Bakery is more than just a bakery—we're a part of Karachi's fabric. 
                From Eid celebrations to birthday parties, from morning chai biscuits to late-night sweet cravings, 
                we've been privileged to be part of countless precious moments in our customers' lives.
              </p>
              
              <p className="text-lg font-medium text-orange-700">
                "Quality mein koi compromise nahi" (No compromise on quality) - this remains our motto, 
                and every day we strive to honor the trust our community has placed in us.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Our Values</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              The principles that guide us every day, inspired by Pakistani culture and Islamic values
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <div key={index} className="bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="mb-4">{value.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{value.title}</h3>
                <p className="text-gray-600">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Our Journey</h2>
            <p className="text-xl text-gray-600">Milestones that shaped Golden Crust Bakery</p>
          </div>
          
          <div className="max-w-4xl mx-auto">
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-orange-200"></div>
              
              <div className="space-y-12">
                {milestones.map((milestone, index) => (
                  <div key={index} className="relative flex items-start">
                    {/* Timeline dot */}
                    <div className="flex items-center justify-center w-16 h-16 bg-orange-500 text-white rounded-full font-bold text-sm flex-shrink-0 relative z-10">
                      {milestone.year}
                    </div>
                    
                    {/* Content */}
                    <div className="ml-8 bg-gray-50 rounded-lg p-6 flex-1">
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">{milestone.title}</h3>
                      <p className="text-gray-600">{milestone.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Meet Our Team</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              The passionate individuals who bring love and expertise to every product we create
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member, index) => (
              <div key={index} className="bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow text-center">
                <div className="text-6xl mb-4">{member.image}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-1">{member.name}</h3>
                <p className="text-orange-600 font-medium mb-2">{member.role}</p>
                <p className="text-sm text-gray-600 mb-2">{member.experience}</p>
                <p className="text-sm text-gray-500 italic">{member.specialty}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Commitment Section */}
      <section className="py-16 bg-orange-600 text-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-4xl font-bold mb-6">Our Commitment to You</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
              <div className="text-center">
                <Award className="w-12 h-12 mx-auto mb-4 text-orange-200" />
                <h3 className="text-xl font-semibold mb-2">Premium Quality</h3>
                <p className="text-orange-100">
                  Every ingredient is carefully selected and every product is made with precision and love.
                </p>
              </div>
              
              <div className="text-center">
                <Clock className="w-12 h-12 mx-auto mb-4 text-orange-200" />
                <h3 className="text-xl font-semibold mb-2">Fresh Daily</h3>
                <p className="text-orange-100">
                  We start baking at 5 AM every day to ensure you get the freshest products possible.
                </p>
              </div>
              
              <div className="text-center">
                <Heart className="w-12 h-12 mx-auto mb-4 text-orange-200" />
                <h3 className="text-xl font-semibold mb-2">Community Love</h3>
                <p className="text-orange-100">
                  Your satisfaction and happiness is our greatest reward and driving force.
                </p>
              </div>
            </div>
            
            <div className="mt-12 p-8 bg-white bg-opacity-10 rounded-lg">
              <p className="text-xl italic">
                "At Golden Crust Bakery, we don't just bake products - we create moments of joy, 
                preserve traditions, and build lasting relationships with every customer who walks through our doors."
              </p>
              <p className="mt-4 font-medium">- Muhammad Asif, Founder</p>
            </div>
          </div>
        </div>
      </section>

      {/* Visit Us Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">Visit Our Bakery</h2>
            <p className="text-xl text-gray-600 mb-12">
              Experience the warmth of Pakistani hospitality and the aroma of fresh baked goods
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
              <div className="text-left space-y-6">
                <div className="flex items-start space-x-4">
                  <MapPin className="w-6 h-6 text-orange-600 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Main Location</h3>
                    <p className="text-gray-600">
                      Shop #12, Main Market, Block A<br />
                      Gulshan-e-Iqbal, Karachi, Pakistan
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <Clock className="w-6 h-6 text-orange-600 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Business Hours</h3>
                    <p className="text-gray-600">
                      Monday - Saturday: 7:00 AM - 10:00 PM<br />
                      Sunday: 8:00 AM - 9:00 PM
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <Calendar className="w-6 h-6 text-orange-600 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Special Hours</h3>
                    <p className="text-gray-600">
                      Extended hours during Ramadan & Eid<br />
                      Custom orders available 24/7 notice
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="bg-gradient-to-br from-orange-100 to-orange-200 rounded-lg p-8 text-center">
                <div className="text-6xl mb-4">🏪</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Come Taste the Difference</h3>
                <p className="text-gray-700 mb-6">
                  Step into our bakery and experience the authentic flavors, warm atmosphere, 
                  and friendly service that has made us Karachi's favorite bakery for decades.
                </p>
                <div className="flex items-center justify-center space-x-1 text-yellow-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-6 h-6 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  4.9/5 rating from 2000+ happy customers
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
