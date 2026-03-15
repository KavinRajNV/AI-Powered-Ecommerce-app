import React, { useContext } from 'react';
import { Routes, Route } from 'react-router-dom';
import './i18n';

import Home from './pages/Home';
import About from './pages/About';
import Cart from './pages/Cart';
import Collection from './pages/Collection';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Orders from './pages/Orders';
import PlaceOrder from './pages/PlaceOrder';
import Product from './pages/Product';
import Personalized from './pages/Personalized';
import Personalization from './pages/Personalization';
import Feedback from './pages/Feedback';
import Policy from './pages/Policy';
import Delivery from './pages/Delivery';
import Careers from './pages/Careers';
import Profile from './pages/Profile';
import Navbar from './components/Navbar';
import BackendNotice from './components/BackendNotice';
import Footer from './components/Footer';
import SearchBar from './components/SearchBar';
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Verify from './pages/Verify';
import { ShopContext } from './context/ShopContext';
import AIAssistant from './components/AIAssistant';

const App = () => {
  return (
    <div className='px-4 sm:px-[5vw] md:px-[7vw] lg:px-[9vw] min-h-screen overflow-x-hidden'>

      <Navbar />
      <BackendNotice />
      <SearchBar />

      <ToastContainer
        position="top-center"
        autoClose={2000}
        hideProgressBar={false}
        closeOnClick
        pauseOnHover
        theme="light"
      />

      <Routes>

        <Route path='/' element={<Home />} />
        <Route path='/about' element={<About />} />
        <Route path='/cart' element={<Cart />} />
        <Route path='/collection' element={<Collection />} />
        <Route path='/contact' element={<Contact />} />
        <Route path='/login' element={<Login />} />
        <Route path='/orders' element={<Orders />} />
        <Route path='/placeorder' element={<PlaceOrder />} />
        <Route path='/profile' element={<Profile />} />

        <Route path='/product/:productId' element={<Product />} />
        <Route path='/personalized' element={<Personalized />} />
        <Route path='/personalization' element={<Personalization />} />
        <Route path='/feedback/:orderId' element={<Feedback />} />
        <Route path='/policy' element={<Policy />} />
        <Route path='/delivery' element={<Delivery />} />
        <Route path='/careers' element={<Careers />} />
        <Route path='/verify' element={<Verify />} />
      </Routes>

      <Footer />
      <AIAssistant />
    </div>
  );
};

export default App;
