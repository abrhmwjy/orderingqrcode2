import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import HowItWorks from '../components/HowItWorks';
import MenuSection from '../components/MenuSection';
import AboutSection from '../components/AboutSection';
import ReviewsSection from '../components/ReviewsSection';
import OrdersSection from '../components/OrdersSection';
import Footer from '../components/Footer';
import CartDrawer from '../components/CartDrawer';
import CheckoutSheet from '../components/CheckoutSheet';
import MidtransPayModal from '../components/MidtransPayModal';
import OrderSuccess from '../components/OrderSuccess';
import QRModal from '../components/QRModal';
import TrackModal from '../components/TrackModal';
import ChatButton from '../components/ChatButton';
import ScrollTop from '../components/ScrollTop';

export default function CustomerPage() {
  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <main>
        <Hero />
        <HowItWorks />
        <MenuSection />
        <AboutSection />
        <ReviewsSection />
        <OrdersSection />
      </main>
      <Footer />
      <CartDrawer />
      <CheckoutSheet />
      <MidtransPayModal />
      <OrderSuccess />
      <QRModal />
      <TrackModal />
      <ChatButton />
      <ScrollTop />
    </div>
  );
}
