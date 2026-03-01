import React from 'react'
import Hero from '../components/Hero'
import LatestCollection from '../components/LatestCollection'
import BestSeller from '../components/BestSeller'
import OurPolicy from '../components/OurPolicy'
import NewsletterBox from '../components/NewsletterBox'
import RecommendedProducts from '../components/RecommendedProducts'
import TrendingProducts from '../components/TrendingProducts'
import StyleBasedProducts from '../components/StyleBasedProducts'

const Home = () => {
  return (
    <div>
      <Hero />
      <LatestCollection />
      <RecommendedProducts />
      <BestSeller />
      <TrendingProducts />
      <StyleBasedProducts />
      <OurPolicy />
      <NewsletterBox />
    </div>
  )
}

export default Home
