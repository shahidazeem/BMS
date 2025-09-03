// filename: frontend/src/components/ProductCard.jsx — Reusable product card component with Golden Crust design
import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Star, Heart, ShoppingCart } from 'lucide-react';
import { addItem } from '../features/cart/cartSlice';
import { toggleFavorite, selectIsFavorited } from '../features/favorites/favoritesSlice';

const ProductCard = ({ product, showDiscount = true, viewMode = 'grid' }) => {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector(state => state.auth);
  const isFavorited = useSelector(state => selectIsFavorited(state, product._id));

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(addItem({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.images?.[0] || null
    }));
  };

  const handleToggleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isAuthenticated) {
      dispatch(toggleFavorite(product._id));
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  const getDiscountedPrice = (price) => {
    return showDiscount ? price * 0.85 : price; // 15% off when showing discount
  };

  const discountedPrice = getDiscountedPrice(product.price);
  const discountPercent = showDiscount ? Math.round(((product.price - discountedPrice) / product.price) * 100) : 0;

  // Generate random but consistent rating based on product ID
  const generateRating = (productId) => {
    const hash = productId.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    return 4 + (Math.abs(hash) % 2); // Returns 4 or 5
  };

  const rating = generateRating(product._id);
  const reviewCount = 50 + (Math.abs(product._id.charCodeAt(0)) % 200); // Random review count

  if (viewMode === 'list') {
    return (
      <div className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden">
        <Link to={`/products/${product._id}`}>
          <div className="flex">
            {/* Product Image */}
            <div className="relative w-48 h-48 bg-gray-100 overflow-hidden flex-shrink-0">
              {product.images && product.images[0] ? (
                <img 
                  src={`http://localhost:5000/uploads/${product.images[0]}`}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSI0OCIgZmlsbD0iIzlmYTZiNyIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPvCfj6A8L3RleHQ+PC9zdmc+';
                  }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-4xl text-gray-400 bg-gray-100">
                  🍰
                </div>
              )}
              
              {/* Badges */}
              <div className="absolute top-2 left-2 flex flex-col gap-1">
                {showDiscount && discountPercent > 0 && (
                  <div className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
                    {discountPercent}% OFF
                  </div>
                )}
                <div className={`text-white text-xs font-bold px-2 py-1 rounded ${
                  product.stock > 10 ? 'bg-green-500' : 
                  product.stock > 0 ? 'bg-orange-500' : 'bg-red-500'
                }`}>
                  {product.stock > 10 ? 'In Stock' : 
                   product.stock > 0 ? 'Low Stock' : 'Sold Out'}
                </div>
              </div>
            </div>

            {/* Product Info */}
            <div className="flex-1 p-6 flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2 hover:text-orange-600 transition-colors">
                  {product.name}
                </h3>
                
                {/* Rating */}
                <div className="flex items-center mb-3">
                  <div className="flex text-yellow-400">
                    {[...Array(5)].map((_, i) => (
                      <Star 
                        key={i} 
                        className={`w-4 h-4 ${i < rating ? 'fill-current' : ''}`} 
                      />
                    ))}
                  </div>
                  <span className="text-gray-500 text-sm ml-2">({reviewCount})</span>
                </div>

                {/* Description (truncated) */}
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {product.description || 'Delicious baked goods made with premium ingredients.'}
                </p>
              </div>

              <div className="flex items-center justify-between">
                {/* Price */}
                <div className="flex items-center space-x-2">
                  <span className="text-2xl font-bold text-orange-600">
                    {formatPrice(discountedPrice)}
                  </span>
                  {showDiscount && discountPercent > 0 && (
                    <span className="text-lg text-gray-500 line-through">
                      {formatPrice(product.price)}
                    </span>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center space-x-2">
                  {isAuthenticated && (
                    <button
                      onClick={handleToggleFavorite}
                      className={`p-2 rounded-full transition-all ${
                        isFavorited 
                          ? 'bg-red-500 text-white' 
                          : 'bg-gray-100 text-gray-400 hover:text-red-500 hover:bg-red-50'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
                    </button>
                  )}
                  <button
                    onClick={handleAddToCart}
                    disabled={product.stock === 0}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                      product.stock > 0
                        ? 'bg-orange-500 text-white hover:bg-orange-600'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>{product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden group">
      <Link to={`/products/${product._id}`}>
        {/* Product Image */}
        <div className="relative aspect-square bg-gray-100 overflow-hidden">
          {product.images && product.images[0] ? (
            <img 
              src={`http://localhost:5000/uploads/${product.images[0]}`}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={(e) => {
                e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSI0OCIgZmlsbD0iIzlmYTZiNyIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPvCfj6A8L3RleHQ+PC9zdmc+';
              }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-4xl text-gray-400 bg-gray-100">
              🍰
            </div>
          )}
          
          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {showDiscount && discountPercent > 0 && (
              <div className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
                {discountPercent}% OFF
              </div>
            )}
            <div className={`text-white text-xs font-bold px-2 py-1 rounded ${
              product.stock > 10 ? 'bg-green-500' : 
              product.stock > 0 ? 'bg-orange-500' : 'bg-red-500'
            }`}>
              {product.stock > 10 ? 'In Stock' : 
               product.stock > 0 ? 'Low Stock' : 'Sold Out'}
            </div>
          </div>

          {/* Favorite Heart */}
          {isAuthenticated && (
            <button
              onClick={handleToggleFavorite}
              className={`absolute top-2 right-2 p-2 rounded-full transition-all duration-200 ${
                isFavorited 
                  ? 'bg-red-500 text-white shadow-md' 
                  : 'bg-white text-gray-400 hover:text-red-500 hover:bg-red-50'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
            </button>
          )}

          {/* Quick Add to Cart on Hover */}
          {product.stock > 0 && (
            <button
              onClick={handleAddToCart}
              className="absolute bottom-2 left-1/2 transform -translate-x-1/2 bg-orange-500 text-white px-4 py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-orange-600 flex items-center space-x-2"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="text-sm font-medium">Quick Add</span>
            </button>
          )}
        </div>

        {/* Product Info */}
        <div className="p-4">
          <h3 className="font-semibold text-gray-900 mb-2 hover:text-orange-600 transition-colors line-clamp-2">
            {product.name}
          </h3>
          
          {/* Rating */}
          <div className="flex items-center mb-2">
            <div className="flex text-yellow-400">
              {[...Array(5)].map((_, i) => (
                <Star 
                  key={i} 
                  className={`w-4 h-4 ${i < rating ? 'fill-current' : ''}`} 
                />
              ))}
            </div>
            <span className="text-gray-500 text-sm ml-1">({reviewCount})</span>
          </div>

          {/* Price */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <span className="text-lg font-bold text-orange-600">
                {formatPrice(discountedPrice)}
              </span>
              {showDiscount && discountPercent > 0 && (
                <span className="text-sm text-gray-500 line-through">
                  {formatPrice(product.price)}
                </span>
              )}
            </div>
          </div>

          {/* Add to Cart Button */}
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className={`w-full py-2 px-4 rounded-lg font-medium transition-colors ${
              product.stock > 0
                ? 'bg-orange-500 text-white hover:bg-orange-600 active:bg-orange-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
          </button>
        </div>
      </Link>
    </div>
  );
};

export default ProductCard; 