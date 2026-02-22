import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Star, Shield, Truck, Phone, Sparkles, ArrowRight, Heart, Award, Users, PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const Index = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isVisible, setIsVisible] = useState({});
  const sectionsRef = useRef<{ [key: string]: HTMLElement | null }>({});

  const heroSlides = [
    {
      id: 1,
      title: "پر��ه‌های تاریک برای خواب بهتر",
      subtitle: "کنترل کامل نور و حریم خصوصی",
      image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
      cta: "کشف کالکشن",
      accent: "from-purple-600 to-blue-600"
    },
    {
      id: 2,
      title: "پرده‌های شفاف و مدرن",
      subtitle: "نور طبیعی با طراحی زیبا",
      image: "https://images.unsplash.com/photo-1631889993959-41b4802bea8c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
      cta: "خرید فوری",
      accent: "from-emerald-600 to-teal-600"
    },
    {
      id: 3,
      title: "پرده‌های سفارشی",
      subtitle: "طراحی منحصر به فرد برای شما",
      image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
      cta: "مشاوره رایگان",
      accent: "from-orange-600 to-red-600"
    }
  ];

  const categories = [
    {
      id: 1,
      name: "پرده‌های تاریک",
      description: "بلاک‌اوت کامل برای خواب راحت",
      image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
      count: "۵۰+ محصول",
      color: "from-purple-500 to-indigo-600",
      icon: "🌙"
    },
    {
      id: 2,
      name: "پرده‌های شفاف",
      description: "نور ملایم و طراحی مدرن",
      image: "https://images.unsplash.com/photo-1631889993959-41b4802bea8c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
      count: "۳۰+ محصول",
      color: "from-emerald-500 to-teal-600",
      icon: "☀️"
    },
    {
      id: 3,
      name: "پرده‌های کلاسیک",
      description: "سنتی و شیک برای فضاهای کلاسیک",
      image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
      count: "۲۵+ محصول",
      color: "from-amber-500 to-orange-600",
      icon: "👑"
    },
    {
      id: 4,
      name: "پرده‌های مدرن",
      description: "طراحی‌های معاصر و کاربردی",
      image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
      count: "۴۰+ محصول",
      color: "from-rose-500 to-pink-600",
      icon: "✨"
    }
  ];

  const features = [
    {
      icon: Shield,
      title: "کیفیت تضمینی",
      description: "۲ سال گارانتی کیفیت",
      color: "from-blue-500 to-cyan-500",
      stat: "۹۹.۸%"
    },
    {
      icon: Truck,
      title: "ارسال رایگان",
      description: "برای خریدهای بالای ۵۰۰ هزار تومان",
      color: "from-green-500 to-emerald-500",
      stat: "۲۴ساعت"
    },
    {
      icon: Phone,
      title: "مشاوره رایگان",
      description: "۲۴ ساعته در خدمت شما",
      color: "from-purple-500 to-violet-500",
      stat: "۲۴/۷"
    },
    {
      icon: Star,
      title: "نصب تخصصی",
      description: "نصب توسط کارشناس مجرب",
      color: "from-orange-500 to-red-500",
      stat: "۱۰۰%"
    }
  ];

  const testimonials = [
    {
      name: "سارا احمدی",
      rating: 5,
      comment: "کیفیت عالی و خدمات بی‌نظیر. کاملاً راضی هستم!",
      avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80"
    },
    {
      name: "علی محمدی",
      rating: 5,
      comment: "بهترین انتخاب برای تغییر دکوراسیون خانه",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80"
    },
    {
      name: "مریم رضایی",
      rating: 5,
      comment: "طراحی زیبا و قیمت مناسب. توصیه می‌کنم!",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80"
    }
  ];

  const stats = [
    { value: "۱۰,۰۰۰+", label: "مشتری راضی", icon: Users },
    { value: "۵+", label: "سال تجربه", icon: Award },
    { value: "۱۰۰%", label: "کیفیت تضمینی", icon: Shield },
    { value: "۲۴/۷", label: "پشتیبانی", icon: Phone }
  ];

  // Intersection Observer for animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setIsVisible(prev => ({
            ...prev,
            [entry.target.id]: entry.isIntersecting
          }));
        });
      },
      { threshold: 0.1 }
    );

    Object.values(sectionsRef.current).forEach(ref => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, []);

  // Mouse movement effect
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  return (
    <div className="min-h-screen overflow-hidden">
      {/* Floating Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div 
          className="absolute w-96 h-96 bg-gradient-to-r from-purple-400/10 to-pink-400/10 rounded-full blur-3xl"
          style={{
            left: mousePosition.x - 200,
            top: mousePosition.y - 200,
            transition: 'all 0.3s ease-out'
          }}
        />
        <div className="absolute top-20 right-20 w-64 h-64 bg-gradient-to-r from-blue-400/5 to-cyan-400/5 rounded-full blur-2xl animate-pulse" />
        <div className="absolute bottom-20 left-20 w-80 h-80 bg-gradient-to-r from-emerald-400/5 to-teal-400/5 rounded-full blur-2xl animate-pulse delay-700" />
      </div>

      {/* Hero Section */}
      <section className="relative h-screen overflow-hidden">
        {heroSlides.map((slide, index) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-all duration-1000 ${
              index === currentSlide ? "opacity-100 scale-100" : "opacity-0 scale-105"
            }`}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-black/60 via-black/40 to-transparent z-10" />
            <img
              src={slide.image}
              alt={slide.title}
              className="w-full h-full object-cover"
            />
            
            {/* Hero Content */}
            <div className="absolute inset-0 flex items-center justify-center text-center text-white z-20">
              <div className="max-w-4xl px-4">
                <div className={`bg-gradient-to-r ${slide.accent} p-1 rounded-2xl mb-6 inline-block`}>
                  <div className="bg-black/20 backdrop-blur-sm px-4 py-2 rounded-xl">
                    <span className="text-sm font-medium flex items-center gap-2">
                      <Sparkles className="w-4 h-4" />
                      کالکشن جدید ۲۰۲۴
                    </span>
                  </div>
                </div>
                
                <h1 className="text-5xl md:text-7xl font-bold mb-6 persian leading-tight">
                  <span className="block opacity-0 animate-fade-in-up" style={{ animationDelay: '0.2s', animationFillMode: 'forwards' }}>
                    {slide.title.split(' ').slice(0, 2).join(' ')}
                  </span>
                  <span className={`block bg-gradient-to-r ${slide.accent} bg-clip-text text-transparent opacity-0 animate-fade-in-up`} 
                        style={{ animationDelay: '0.4s', animationFillMode: 'forwards' }}>
                    {slide.title.split(' ').slice(2).join(' ')}
                  </span>
                </h1>
                
                <p className="text-xl md:text-2xl mb-8 persian opacity-0 animate-fade-in-up max-w-2xl mx-auto" 
                   style={{ animationDelay: '0.6s', animationFillMode: 'forwards' }}>
                  {slide.subtitle}
                </p>
                
                <div className="flex flex-col sm:flex-row gap-4 justify-center opacity-0 animate-fade-in-up"
                     style={{ animationDelay: '0.8s', animationFillMode: 'forwards' }}>
                  <Link to="/products">
                    <Button size="lg" className={`persian text-lg px-8 py-6 bg-gradient-to-r ${slide.accent} hover:shadow-2xl transform hover:scale-105 transition-all duration-300 relative overflow-hidden group`}>
                      <span className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                      <span className="relative flex items-center gap-2">
                        {slide.cta}
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      </span>
                    </Button>
                  </Link>
                  <Button size="lg" variant="outline" className="persian text-lg px-8 py-6 border-white/50 text-white hover:bg-white/10 backdrop-blur-sm">
                    <PlayCircle className="w-5 h-5 mr-2" />
                    مشاهده ویدیو
                  </Button>
                </div>
              </div>
            </div>

            {/* Animated Background Elements */}
            <div className="absolute inset-0 z-5">
              <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-white/30 rounded-full animate-ping" style={{ animationDelay: '1s' }} />
              <div className="absolute top-1/3 right-1/3 w-1 h-1 bg-white/40 rounded-full animate-ping" style={{ animationDelay: '2s' }} />
              <div className="absolute bottom-1/4 left-1/3 w-1.5 h-1.5 bg-white/20 rounded-full animate-ping" style={{ animationDelay: '1.5s' }} />
            </div>
          </div>
        ))}

        {/* Modern Navigation */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30">
          <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md rounded-full px-6 py-3">
            <button
              onClick={prevSlide}
              className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-all duration-300 hover:scale-110"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            
            <div className="flex space-x-2">
              {heroSlides.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`transition-all duration-300 ${
                    index === currentSlide 
                      ? "w-8 h-2 bg-white rounded-full" 
                      : "w-2 h-2 bg-white/50 rounded-full hover:bg-white/70"
                  }`}
                />
              ))}
            </div>
            
            <button
              onClick={nextSlide}
              className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-all duration-300 hover:scale-110"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section 
        id="stats"
        ref={el => sectionsRef.current.stats = el}
        className="py-20 bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 text-white relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 to-blue-600/10" />
        <div className="container relative z-10">
          <div className={`grid grid-cols-2 lg:grid-cols-4 gap-8 ${isVisible.stats ? 'animate-fade-in-up' : 'opacity-0'}`}>
            {stats.map((stat, index) => (
              <div 
                key={index} 
                className="text-center group hover:scale-105 transition-transform duration-300"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:shadow-2xl group-hover:shadow-purple-500/50 transition-all duration-300">
                  <stat.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                  {stat.value}
                </h3>
                <p className="text-gray-300 persian text-sm md:text-base">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section 
        id="categories"
        ref={el => sectionsRef.current.categories = el}
        className="py-24 bg-gradient-to-br from-gray-50 to-white relative overflow-hidden"
      >
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-72 h-72 bg-purple-200/30 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-200/30 rounded-full blur-3xl" />
        </div>
        
        <div className="container relative z-10">
          <div className={`text-center mb-16 ${isVisible.categories ? 'animate-fade-in-up' : 'opacity-0'}`}>
            <Badge className="mb-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white">
              کالکشن‌های ویژه
            </Badge>
            <h2 className="text-4xl md:text-6xl font-bold mb-6 persian bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
              دسته‌بندی محصولات
            </h2>
            <p className="text-xl text-gray-600 persian max-w-2xl mx-auto">
              انتخاب کنید از میان بهترین کالکشن‌های پرده با طراحی‌های منحصر به فرد
            </p>
          </div>

          <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 ${isVisible.categories ? 'animate-fade-in-up' : 'opacity-0'}`}>
            {categories.map((category, index) => (
              <Link key={category.id} to="/products">
                <Card className="group relative overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:scale-105 bg-white/80 backdrop-blur-sm">
                  <div className="relative h-64 overflow-hidden">
                    <img
                      src={category.image}
                      alt={category.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className={`absolute inset-0 bg-gradient-to-t ${category.color} opacity-60 group-hover:opacity-80 transition-opacity`} />
                    
                    {/* Floating Icon */}
                    <div className="absolute top-4 right-4 w-12 h-12 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center text-2xl transform group-hover:scale-110 transition-transform">
                      {category.icon}
                    </div>
                    
                    {/* Count Badge */}
                    <div className="absolute bottom-4 left-4">
                      <Badge className="bg-white/20 backdrop-blur-sm text-white border-white/30 hover:bg-white/30 transition-colors">
                        {category.count}
                      </Badge>
                    </div>
                  </div>
                  
                  <CardContent className="p-6 relative">
                    <div className={`absolute -top-3 left-6 w-6 h-6 bg-gradient-to-r ${category.color} rounded-full`} />
                    <h3 className="font-bold text-xl mb-3 persian text-gray-900">
                      {category.name}
                    </h3>
                    <p className="text-gray-600 persian text-sm leading-relaxed">
                      {category.description}
                    </p>
                    <div className="mt-4 flex items-center text-purple-600 group-hover:text-purple-700 transition-colors">
                      <span className="text-sm font-medium persian">مشاهده همه</span>
                      <ArrowRight className="w-4 h-4 mr-2 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section 
        id="features"
        ref={el => sectionsRef.current.features = el}
        className="py-24 bg-gradient-to-br from-slate-50 to-gray-100 relative overflow-hidden"
      >
        <div className="container relative z-10">
          <div className={`text-center mb-16 ${isVisible.features ? 'animate-fade-in-up' : 'opacity-0'}`}>
            <h2 className="text-4xl md:text-6xl font-bold mb-6 persian">
              <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                چرا پرده‌سرا؟
              </span>
            </h2>
            <p className="text-xl text-gray-600 persian max-w-2xl mx-auto">
              مزایای منحصر به فرد که تجربه خرید شما را بی‌نظیر می‌کند
            </p>
          </div>

          <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 ${isVisible.features ? 'animate-fade-in-up' : 'opacity-0'}`}>
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="group relative"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <Card className="h-full p-8 text-center border-0 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 bg-white/80 backdrop-blur-sm relative overflow-hidden">
                  {/* Background Gradient */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-5 transition-opacity duration-500`} />
                  
                  {/* Icon */}
                  <div className={`w-20 h-20 bg-gradient-to-r ${feature.color} rounded-3xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 group-hover:shadow-2xl transition-all duration-300 relative`}>
                    <feature.icon className="w-10 h-10 text-white" />
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-white rounded-full flex items-center justify-center text-xs font-bold text-gray-800">
                      {feature.stat}
                    </div>
                  </div>
                  
                  <h3 className="font-bold text-xl mb-4 persian text-gray-900">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 persian leading-relaxed">
                    {feature.description}
                  </p>
                  
                  {/* Hover Effect */}
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-blue-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
                </Card>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section 
        id="testimonials"
        ref={el => sectionsRef.current.testimonials = el}
        className="py-24 bg-gradient-to-br from-purple-900 to-blue-900 text-white relative overflow-hidden"
      >
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        </div>
        
        <div className="container relative z-10">
          <div className={`text-center mb-16 ${isVisible.testimonials ? 'animate-fade-in-up' : 'opacity-0'}`}>
            <h2 className="text-4xl md:text-6xl font-bold mb-6 persian">
              نظرات مشتریان
            </h2>
            <p className="text-xl text-purple-200 persian max-w-2xl mx-auto">
              داستان‌های موفقیت و رضایت مشتریان عزیز ما
            </p>
          </div>

          <div className={`grid grid-cols-1 md:grid-cols-3 gap-8 ${isVisible.testimonials ? 'animate-fade-in-up' : 'opacity-0'}`}>
            {testimonials.map((testimonial, index) => (
              <Card 
                key={index} 
                className="p-8 bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/20 transition-all duration-300 transform hover:scale-105"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex items-center mb-6">
                  <img 
                    src={testimonial.avatar} 
                    alt={testimonial.name}
                    className="w-16 h-16 rounded-full border-4 border-white/30 mr-4"
                  />
                  <div>
                    <h4 className="font-bold text-lg persian text-white">{testimonial.name}</h4>
                    <div className="flex gap-1 mt-2">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-purple-100 persian leading-relaxed italic">
                  "{testimonial.comment}"
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-r from-purple-600 via-blue-600 to-teal-600 text-white relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>
        
        <div className="container text-center relative z-10">
          <div className="max-w-4xl mx-auto">
            <div className="mb-8">
              <Badge className="bg-white/20 text-white border-white/30 mb-6">
                <Heart className="w-4 h-4 mr-2" />
                بیش از ۱۰,۰۰۰ مشتری راضی
              </Badge>
              <h2 className="text-4xl md:text-6xl font-bold mb-6 persian leading-tight">
                آماده تحول خانه‌تان هستید؟
              </h2>
              <p className="text-xl md:text-2xl mb-8 persian text-purple-100 max-w-3xl mx-auto leading-relaxed">
                همین حالا با ما مشورت کنید و بهترین انتخاب را برای فضای زندگی خود داشته باشید
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <Link to="/products">
                <Button size="lg" className="persian text-lg px-10 py-6 bg-white text-purple-600 hover:bg-gray-100 transform hover:scale-105 transition-all duration-300 shadow-2xl">
                  <Sparkles className="w-5 h-5 mr-2" />
                  کشف محصولات
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="persian text-lg px-10 py-6 border-white/50 text-white hover:bg-white/10 backdrop-blur-sm transform hover:scale-105 transition-all duration-300">
                <Phone className="w-5 h-5 mr-2" />
                مشاوره رایگان
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
