// filename: frontend/src/components/Footer.jsx — Enhanced footer matching Golden Crust design
import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, Facebook, Twitter, Instagram } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-orange-900 text-white">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center">
                <span className="text-xl text-white font-bold">🍰</span>
              </div>
              <div>
                <div className="text-xl font-bold">Sweet Delights Bakery</div>
                <div className="text-orange-200 text-sm">Fresh Bakery</div>
              </div>
            </div>
            <p className="text-orange-100 text-sm leading-relaxed">
              Fresh baked goods made with love and traditional techniques since 1994. 
              Quality ingredients, exceptional taste.
            </p>
            
            {/* Social Media */}
            <div className="flex space-x-3 pt-2">
              <a href="#" className="w-8 h-8 bg-orange-700 rounded-full flex items-center justify-center hover:bg-orange-600 transition-colors">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 bg-orange-700 rounded-full flex items-center justify-center hover:bg-orange-600 transition-colors">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 bg-orange-700 rounded-full flex items-center justify-center hover:bg-orange-600 transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Quick Links</h3>
            <div className="space-y-2">
              <Link to="/" className="block text-orange-100 hover:text-white transition-colors text-sm">
                Home
              </Link>
              <Link to="/products" className="block text-orange-100 hover:text-white transition-colors text-sm">
                All Products
              </Link>
              <Link to="/about" className="block text-orange-100 hover:text-white transition-colors text-sm">
                About Us
              </Link>
              <Link to="/contact" className="block text-orange-100 hover:text-white transition-colors text-sm">
                Contact
              </Link>
              <Link to="/cart" className="block text-orange-100 hover:text-white transition-colors text-sm">
                Cart
              </Link>
            </div>
          </div>

          {/* Categories */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Categories</h3>
            <div className="space-y-2">
              <Link to="/products?category=breads" className="block text-orange-100 hover:text-white transition-colors text-sm">
                Breads
              </Link>
              <Link to="/products?category=pastries" className="block text-orange-100 hover:text-white transition-colors text-sm">
                Pastries
              </Link>
              <Link to="/products?category=desserts" className="block text-orange-100 hover:text-white transition-colors text-sm">
                Desserts
              </Link>
              <Link to="/products?category=cookies" className="block text-orange-100 hover:text-white transition-colors text-sm">
                Cookies
              </Link>
              <Link to="/products?category=cakes" className="block text-orange-100 hover:text-white transition-colors text-sm">
                Cakes
              </Link>
            </div>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Contact Info</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-start space-x-3">
                <Phone className="w-4 h-4 text-orange-300 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="text-white font-medium">(555) 123-4567</div>
                  <div className="text-orange-100">Call us anytime</div>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <Mail className="w-4 h-4 text-orange-300 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="text-white font-medium">info@sweetdelights.com</div>
                  <div className="text-orange-100">Send us an email</div>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <MapPin className="w-4 h-4 text-orange-300 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="text-white font-medium">123 Bakery Street</div>
                  <div className="text-orange-100">Downtown, Sweet City, SC 12345</div>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <Clock className="w-4 h-4 text-orange-300 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="text-white font-medium">Mon - Sun: 6AM - 8PM</div>
                  <div className="text-orange-100">Fresh baked daily</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-orange-800 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-center md:text-left">
              <p className="text-orange-100 text-sm">
                &copy; 2024 Sweet Delights Bakery. All rights reserved.
              </p>
            </div>
            <div className="flex space-x-6 text-sm">
              <Link to="/privacy" className="text-orange-100 hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms" className="text-orange-100 hover:text-white transition-colors">
                Terms of Service
              </Link>
              <Link to="/shipping" className="text-orange-100 hover:text-white transition-colors">
                Shipping Info
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer; 