// filename: frontend/src/pages/Checkout.jsx — Complete checkout page with PKR currency and Cash on Delivery
import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeftIcon,
  CreditCardIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  BanknotesIcon
} from '@heroicons/react/24/outline';
import { 
  selectCartItems,
  selectCartTotal,
  selectCartItemsCount,
  clearCart
} from '../features/cart/cartSlice';
import api from '../api/api';

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const cartItems = useSelector(selectCartItems);
  const cartTotal = useSelector(selectCartTotal);
  const itemsCount = useSelector(selectCartItemsCount);
  const { user } = useSelector(state => state.auth);

  // Form state
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    zipCode: '',
    paymentMethod: ''
  });

  // UI state
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPaymentMethods, setShowPaymentMethods] = useState(false);

  // Payment methods - Updated with Cash on Delivery
  const paymentMethods = [
    { id: 'cash-on-delivery', name: 'Cash on Delivery', icon: '💵', description: 'Pay when your order arrives' },
    { id: 'credit-card', name: 'Credit Card', icon: '💳', description: 'Visa, Mastercard, etc.' },
    { id: 'debit-card', name: 'Debit Card', icon: '🏦', description: 'Bank debit card' },
    { id: 'easypaisa', name: 'EasyPaisa', icon: '📱', description: 'Mobile wallet payment' },
    { id: 'jazzcash', name: 'JazzCash', icon: '🎵', description: 'Mobile wallet payment' },
    { id: 'bank-transfer', name: 'Bank Transfer', icon: '🏛️', description: 'Direct bank transfer' }
  ];

  // Calculate totals - Updated for PKR
  const subtotal = cartTotal;
  const taxRate = 0.17; // 17% GST in Pakistan
  const tax = subtotal * taxRate;
  const shipping = subtotal > 5000 ? 0 : 250; // Free shipping over PKR 5000, otherwise PKR 250
  const total = subtotal + tax + shipping;

  // Redirect if cart is empty
  useEffect(() => {
    if (cartItems.length === 0) {
      navigate('/cart');
    }
  }, [cartItems.length, navigate]);

  // Pre-fill user data if logged in
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        firstName: user.name?.split(' ')[0] || '',
        lastName: user.name?.split(' ')[1] || '',
        email: user.email || ''
      }));
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handlePaymentMethodSelect = (methodId) => {
    setFormData(prev => ({
      ...prev,
      paymentMethod: methodId
    }));
    setShowPaymentMethods(false);
    
    // Clear payment method error
    if (errors.paymentMethod) {
      setErrors(prev => ({
        ...prev,
        paymentMethod: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    console.log('Validating form data:', formData);

    // Required field validation
    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    if (!formData.city.trim()) newErrors.city = 'City is required';
    if (!formData.zipCode.trim()) newErrors.zipCode = 'Postal code is required';
    if (!formData.paymentMethod) newErrors.paymentMethod = 'Payment method is required';

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && !emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // More flexible Pakistani phone validation
    const cleanPhone = formData.phone.replace(/[\s\-\(\)]/g, ''); // Remove spaces, dashes, parentheses
    console.log('Clean phone for validation:', cleanPhone);
    
    // Pakistani phone patterns:
    // 03XX-XXXXXXX (11 digits total, starting with 03)
    // +92-3XX-XXXXXXX (international format)
    // 92-3XX-XXXXXXX (without +)
    let phoneRegex;
    if (cleanPhone.startsWith('+92')) {
      phoneRegex = /^\+923[0-9]{9}$/; // +92 + 3XX-XXXXXXX (13 chars total)
    } else if (cleanPhone.startsWith('92')) {
      phoneRegex = /^923[0-9]{9}$/; // 92 + 3XX-XXXXXXX (12 chars total)
    } else if (cleanPhone.startsWith('0')) {
      phoneRegex = /^03[0-9]{9}$/; // 03XX-XXXXXXX (11 chars total)
    } else {
      phoneRegex = /^3[0-9]{9}$/; // 3XX-XXXXXXX (10 chars total)
    }
    
    if (formData.phone && !phoneRegex.test(cleanPhone)) {
      console.log('Phone validation failed for:', cleanPhone);
      console.log('Expected pattern based on prefix');
      console.log('Phone length:', cleanPhone.length);
      
      let phoneError = 'Please enter a valid Pakistani phone number';
      
      if (cleanPhone.startsWith('03') && cleanPhone.length !== 11) {
        phoneError = `Phone number should be 11 digits (current: ${cleanPhone.length}). Example: 0300-1234567`;
      } else if (cleanPhone.startsWith('+92') && cleanPhone.length !== 13) {
        phoneError = `International format should be 13 characters (current: ${cleanPhone.length}). Example: +92-300-1234567`;
      } else if (cleanPhone.startsWith('92') && cleanPhone.length !== 12) {
        phoneError = `Format should be 12 digits (current: ${cleanPhone.length}). Example: 92-300-1234567`;
      } else {
        phoneError = 'Please enter a valid Pakistani phone number (e.g., 0300-1234567, +92-300-1234567)';
      }
      
      newErrors.phone = phoneError;
    }

    // More flexible postal code validation
    const zipRegex = /^\d{4,6}$/; // Allow 4-6 digits for Pakistani postal codes
    if (formData.zipCode && !zipRegex.test(formData.zipCode)) {
      newErrors.zipCode = 'Please enter a valid postal code (4-6 digits)';
    }

    console.log('Validation errors:', newErrors);
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    console.log('Form submitted');
    console.log('Current form data:', formData);
    console.log('Form data details:', {
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      phone: formData.phone,
      address: formData.address,
      city: formData.city,
      zipCode: formData.zipCode,
      paymentMethod: formData.paymentMethod
    });
    
    const isValid = validateForm();
    console.log('Form validation result:', isValid);
    
    if (!isValid) {
      console.log('Validation failed, current errors:', errors);
      // Get the updated errors after validation
      setTimeout(() => {
        const currentErrors = Object.keys(errors);
        if (currentErrors.length > 0) {
          const firstErrorField = currentErrors[0];
          const errorElement = document.querySelector(`[name="${firstErrorField}"]`);
          console.log('Scrolling to error field:', firstErrorField);
          if (errorElement) {
            errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
            errorElement.focus();
          }
        }
      }, 100);
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare order data
      const orderData = {
        items: cartItems.map(item => ({
          product: item.productId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image
        })),
        shipping: {
          name: `${formData.firstName} ${formData.lastName}`,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          zipCode: formData.zipCode
        },
        paymentMethod: formData.paymentMethod,
        subtotal: subtotal,
        tax: tax,
        shippingCost: shipping, // Renamed from 'shipping' to avoid conflict
        total: total,
        currency: 'PKR',
        status: formData.paymentMethod === 'cash-on-delivery' ? 'Pending' : 'Processing'
      };

      console.log('Submitting order:', orderData);

      // Create order
      const response = await api.post('/orders', orderData);
      
      console.log('API Response:', response.data);
      
      if (response.data.success) {
        console.log('Order created successfully:', response.data.order);
        
        // Clear cart
        dispatch(clearCart());
        
        // Navigate to order confirmation
        navigate(`/order-confirmation/${response.data.order._id}`, {
          state: { 
            order: response.data.order,
            paymentMethod: formData.paymentMethod
          }
        });
      } else {
        console.error('Order creation failed - API returned success: false');
        setErrors({
          submit: response.data.message || 'Failed to place order. Please try again.'
        });
      }
    } catch (error) {
      console.error('Order creation failed:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      
      let errorMessage = 'Failed to place order. Please try again.';
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.errors) {
        // Handle validation errors from backend
        const backendErrors = error.response.data.errors;
        if (Array.isArray(backendErrors)) {
          errorMessage = backendErrors.map(err => err.msg || err.message).join(', ');
        } else if (typeof backendErrors === 'object') {
          errorMessage = Object.values(backendErrors).join(', ');
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setErrors({
        submit: errorMessage
      });
      
      // Scroll to error message
      setTimeout(() => {
        const errorElement = document.querySelector('.error-message');
        if (errorElement) {
          errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Updated PKR currency formatter
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  const getSelectedPaymentMethod = () => {
    return paymentMethods.find(method => method.id === formData.paymentMethod);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center mb-8">
          <Link
            to="/cart"
            className="flex items-center text-orange-600 hover:text-orange-700 font-medium"
          >
            <ArrowLeftIcon className="mr-2 h-5 w-5" />
            Back to Cart
          </Link>
          <h1 className="ml-4 text-2xl font-bold text-gray-900">Checkout</h1>
        </div>

        {/* Debug Section - Remove this in production */}
        {process.env.NODE_ENV === 'development' && (
          <div className="mb-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h3 className="text-sm font-medium text-yellow-800 mb-2">Debug Info (Development Only)</h3>
            <div className="text-xs text-yellow-700 space-y-1">
              <div><strong>Form Data:</strong></div>
              <pre className="bg-yellow-100 p-2 rounded text-xs overflow-auto">
                {JSON.stringify(formData, null, 2)}
              </pre>
              <div><strong>Current Errors:</strong></div>
              <pre className="bg-yellow-100 p-2 rounded text-xs overflow-auto">
                {JSON.stringify(errors, null, 2)}
              </pre>
              <div><strong>Cart Items Count:</strong> {cartItems.length}</div>
              <div><strong>Cart Total:</strong> {formatPrice(cartTotal)}</div>
              <div><strong>Is Submitting:</strong> {isSubmitting ? 'Yes' : 'No'}</div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="lg:grid lg:grid-cols-12 lg:gap-x-12 lg:items-start xl:gap-x-16">
            {/* Checkout Form */}
            <div className="lg:col-span-7">
              <div className="space-y-8">
              {/* Shipping Information */}
              <div className="bg-white rounded-lg shadow-sm">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-medium text-gray-900">Shipping Information</h2>
                </div>
                
                <div className="px-6 py-6 space-y-6">
                  {/* Name Fields */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-2">
                        First Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="firstName"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        placeholder="Ahmad"
                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                          errors.firstName ? 'border-red-300' : 'border-gray-300'
                        }`}
                      />
                      {errors.firstName && (
                        <p className="mt-1 text-sm text-red-600">{errors.firstName}</p>
                      )}
                    </div>
                    
                    <div>
                      <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-2">
                        Last Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="lastName"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        placeholder="Khan"
                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                          errors.lastName ? 'border-red-300' : 'border-gray-300'
                        }`}
                      />
                      {errors.lastName && (
                        <p className="mt-1 text-sm text-red-600">{errors.lastName}</p>
                      )}
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="ahmad@example.com"
                      className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                        errors.email ? 'border-red-300' : 'border-gray-300'
                      }`}
                    />
                    {errors.email && (
                      <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                    )}
                  </div>

                  {/* Phone */}
                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="0300-1234567"
                      className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                        errors.phone ? 'border-red-300' : 'border-gray-300'
                      }`}
                    />
                    {errors.phone && (
                      <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
                    )}
                  </div>

                  {/* Address */}
                  <div>
                    <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-2">
                      Complete Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="address"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      placeholder="House No. 123, Street 5, Block A"
                      className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                        errors.address ? 'border-red-300' : 'border-gray-300'
                      }`}
                    />
                    {errors.address && (
                      <p className="mt-1 text-sm text-red-600">{errors.address}</p>
                    )}
                  </div>

                  {/* City and Postal Code */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-2">
                        City <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="city"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        placeholder="Karachi"
                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                          errors.city ? 'border-red-300' : 'border-gray-300'
                        }`}
                      />
                      {errors.city && (
                        <p className="mt-1 text-sm text-red-600">{errors.city}</p>
                      )}
                    </div>
                    
                    <div>
                      <label htmlFor="zipCode" className="block text-sm font-medium text-gray-700 mb-2">
                        Postal Code <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="zipCode"
                        name="zipCode"
                        value={formData.zipCode}
                        onChange={handleInputChange}
                        placeholder="74000"
                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                          errors.zipCode ? 'border-red-300' : 'border-gray-300'
                        }`}
                      />
                      {errors.zipCode && (
                        <p className="mt-1 text-sm text-red-600">{errors.zipCode}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-white rounded-lg shadow-sm">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-medium text-gray-900">Payment Method</h2>
                </div>
                
                <div className="px-6 py-6">
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowPaymentMethods(!showPaymentMethods)}
                      className={`w-full px-3 py-2 border rounded-md text-left focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                        errors.paymentMethod ? 'border-red-300' : 'border-gray-300'
                      } ${!formData.paymentMethod ? 'text-gray-500' : 'text-gray-900'}`}
                    >
                      {formData.paymentMethod ? (
                        <span className="flex items-center justify-between">
                          <span className="flex items-center">
                            <span className="mr-2">{getSelectedPaymentMethod()?.icon}</span>
                            <span>
                              <span className="font-medium">{getSelectedPaymentMethod()?.name}</span>
                              <span className="block text-sm text-gray-500">{getSelectedPaymentMethod()?.description}</span>
                            </span>
                          </span>
                          <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </span>
                      ) : (
                        <span className="flex items-center justify-between">
                          <span>Select payment method</span>
                          <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </span>
                      )}
                    </button>
                    
                    {showPaymentMethods && (
                      <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
                        {paymentMethods.map((method) => (
                          <button
                            key={method.id}
                            type="button"
                            onClick={() => handlePaymentMethodSelect(method.id)}
                            className="w-full px-3 py-3 text-left hover:bg-gray-50 flex items-center first:rounded-t-md last:rounded-b-md border-b last:border-b-0 border-gray-100"
                          >
                            <span className="mr-3 text-lg">{method.icon}</span>
                            <div>
                              <div className="font-medium text-gray-900">{method.name}</div>
                              <div className="text-sm text-gray-500">{method.description}</div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  {errors.paymentMethod && (
                    <p className="mt-1 text-sm text-red-600">{errors.paymentMethod}</p>
                  )}

                  {/* Cash on Delivery Note */}
                  {formData.paymentMethod === 'cash-on-delivery' && (
                    <div className="mt-4 bg-green-50 border border-green-200 rounded-md p-4">
                      <div className="flex">
                        <BanknotesIcon className="h-5 w-5 text-green-400 mt-0.5" />
                        <div className="ml-3">
                          <h3 className="text-sm font-medium text-green-800">Cash on Delivery Selected</h3>
                          <p className="text-sm text-green-700 mt-1">
                            Please keep exact change ready. Our delivery person will collect {formatPrice(total)} when your order arrives.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Submit Error */}
              {errors.submit && (
                <div className="bg-red-50 border border-red-200 rounded-md p-4 error-message">
                  <div className="flex">
                    <ExclamationCircleIcon className="h-5 w-5 text-red-400" />
                    <div className="ml-3">
                      <p className="text-sm text-red-800">{errors.submit}</p>
                    </div>
                  </div>
                </div>
              )}
              </div>
            </div>

            {/* Order Summary */}
            <div className="mt-10 lg:mt-0 lg:col-span-5">
            <div className="bg-white rounded-lg shadow-sm sticky top-4">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900">Order Summary</h2>
              </div>
              
              <div className="px-6 py-4">
                {/* Cart Items */}
                <div className="space-y-4 mb-6 max-h-64 overflow-y-auto">
                  {cartItems.map((item) => (
                    <div key={item.productId} className="flex items-center space-x-4">
                      <div className="flex-shrink-0 w-16 h-16">
                        <img
                          className="w-16 h-16 rounded-md object-cover bg-gray-200"
                          src={item.image || '/api/placeholder/64/64'}
                          alt={item.name}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-medium text-gray-900">{item.name}</h3>
                        <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                      </div>
                      <div className="text-sm font-medium text-gray-900">
                        {formatPrice(item.price * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Order Totals */}
                <div className="border-t border-gray-200 pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-medium">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">GST (17%)</span>
                    <span className="font-medium">{formatPrice(tax)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Delivery Charges</span>
                    <span className="font-medium">
                      {shipping === 0 ? 'Free' : formatPrice(shipping)}
                    </span>
                  </div>
                  {shipping === 0 && (
                    <p className="text-xs text-green-600">✓ Free delivery on orders over PKR 5,000</p>
                  )}
                  <div className="border-t border-gray-200 pt-2">
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total</span>
                      <span className="text-orange-600">{formatPrice(total)}</span>
                    </div>
                  </div>
                </div>

                {/* Place Order Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full mt-6 bg-orange-600 text-white py-3 px-4 rounded-md font-medium hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Processing Order...
                    </>
                  ) : (
                    <>
                      {formData.paymentMethod === 'cash-on-delivery' ? (
                        <BanknotesIcon className="h-5 w-5 mr-2" />
                      ) : (
                        <CreditCardIcon className="h-5 w-5 mr-2" />
                      )}
                      Place Order - {formatPrice(total)}
                    </>
                  )}
                </button>

                {/* Security Note */}
                <p className="text-xs text-gray-500 text-center mt-3">
                  🔒 Your information is secure and encrypted
                </p>
              </div>
            </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Checkout; 