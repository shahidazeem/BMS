// filename: frontend/src/pages/Home.jsx — Home page with Golden Crust design and full functionality
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { 
  ChevronLeft, 
  ChevronRight, 
  Truck, 
  Clock, 
  Shield, 
  Award
} from 'lucide-react';
import { fetchFeaturedProducts } from '../features/products/productSlice';
import { fetchCategories } from '../features/categories/categorySlice';
import ProductCard from '../components/ProductCard';

const Home = () => {
  const dispatch = useDispatch();
  const [currentSlide, setCurrentSlide] = useState(0);
  const { featuredProducts, isLoading } = useSelector(state => state.products);
  const { categories } = useSelector(state => state.categories);

  // Hero slides data
  const heroSlides = [
    {
      title: "Fresh Artisan Breads",
      subtitle: "Baked daily with traditional methods",
      buttonText: "Shop Breads",
      buttonLink: "/category/breads",
      background: "bg-gradient-to-r from-amber-900 to-amber-700"
    },
    {
      title: "Delicious Cakes & Pastries",
      subtitle: "Made with premium ingredients",
      buttonText: "Shop Cakes",
      buttonLink: "/category/cakes",
      background: "bg-gradient-to-r from-pink-800 to-pink-600"
    },
    {
      title: "Fresh Daily Cookies",
      subtitle: "Traditional recipes, modern taste",
      buttonText: "Shop Cookies",
      buttonLink: "/category/cookies",
      background: "bg-gradient-to-r from-orange-800 to-orange-600"
    }
  ];

  useEffect(() => {
    dispatch(fetchFeaturedProducts());
    dispatch(fetchCategories());
  }, [dispatch]);

  // Auto-advance carousel
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  return (
    <div className="min-h-screen">
      {/* Hero Carousel Section */}
      <section className="relative h-96 overflow-hidden">
        <div className="relative h-full">
          {heroSlides.map((slide, index) => (
            <div
              key={index}
              className={`absolute inset-0 transition-opacity duration-500 ${
                index === currentSlide ? 'opacity-100' : 'opacity-0'
              } ${slide.background}`}
            >
              <div className="h-full flex items-center justify-center text-center text-white">
                <div className="max-w-2xl mx-auto px-4">
                  <h1 className="text-5xl font-bold mb-4">{slide.title}</h1>
                  <p className="text-xl mb-8">{slide.subtitle}</p>
                  <Link
                    to={slide.buttonLink}
                    className="bg-orange-500 text-white px-8 py-3 rounded-lg text-lg font-medium hover:bg-orange-600 transition-colors inline-block"
                  >
                    {slide.buttonText}
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Navigation Arrows */}
        <button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-all"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-all"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        {/* Slide Indicators */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
          {heroSlides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-3 h-3 rounded-full transition-all ${
                index === currentSlide ? 'bg-white' : 'bg-white bg-opacity-50'
              }`}
            />
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="flex items-center space-x-4 text-center md:text-left">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Truck className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Free Delivery</h3>
                <p className="text-gray-600 text-sm">On orders over $50</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4 text-center md:text-left">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Fresh Daily</h3>
                <p className="text-gray-600 text-sm">Baked every morning</p>
              </div>
            </div>

            <div className="flex items-center space-x-4 text-center md:text-left">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Shield className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Quality Assured</h3>
                <p className="text-gray-600 text-sm">Premium ingredients</p>
              </div>
            </div>

            <div className="flex items-center space-x-4 text-center md:text-left">
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Award className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Award Winning</h3>
                <p className="text-gray-600 text-sm">30+ years experience</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Featured Products</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Discover our most popular items, crafted with the finest ingredients and traditional techniques.
            </p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-gray-200 rounded-lg h-80 animate-pulse"></div>
              ))}
            </div>
          ) : featuredProducts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {featuredProducts.slice(0, 4).map((product) => (
                <ProductCard key={product._id} product={product} showDiscount={true} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-600">No featured products available</p>
            </div>
          )}
        </div>
      </section>

      {/* Shop by Category Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Shop by Category</h2>
            <p className="text-lg text-gray-600">
              Explore our wide range of fresh baked goods
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {categories.length > 0 ? categories.map((category, index) => {
              // Define icons and colors for each category
              const categoryStyles = {
                'breads': { icon: '🍞', color: 'bg-orange-100 hover:bg-orange-200' },
                'pastries': { icon: '🥐', color: 'bg-yellow-100 hover:bg-yellow-200' },
                'desserts': { icon: '🍰', color: 'bg-pink-100 hover:bg-pink-200' },
                'cookies': { icon: '🍪', color: 'bg-blue-100 hover:bg-blue-200' },
                'cakes': { icon: '🎂', color: 'bg-purple-100 hover:bg-purple-200' },
                'muffins': { icon: '🧁', color: 'bg-green-100 hover:bg-green-200' },
              };
              
              const style = categoryStyles[category.slug] || { 
                icon: '🥖', 
                color: 'bg-gray-100 hover:bg-gray-200' 
              };
              
              return (
                <Link
                  key={category._id}
                  to={`/category/${category.slug}`}
                  className={`${style.color} rounded-lg p-6 text-center transition-all duration-200 hover:shadow-md group`}
                >
                  <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">
                    {style.icon}
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">{category.name}</h3>
                  <p className="text-sm text-gray-600">{category.productCount || 0} items</p>
                </Link>
              );
            }) : (
              // Loading skeleton
              [...Array(6)].map((_, index) => (
                <div key={index} className="bg-gray-100 rounded-lg p-6 text-center animate-pulse">
                  <div className="w-12 h-12 bg-gray-200 rounded-full mx-auto mb-3"></div>
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-16 mx-auto"></div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home; 