'use client'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import { ThemeProvider } from '@/context/ThemeContext'
import { Navbar, Hero, StatsBar, HowItWorks } from '@/components/landing/TopSections'
import { Features, WhoIsItFor, Testimonials, Pricing, LoginCards, Footer } from '@/components/landing/BottomSections'

function LandingContent() {
  const router = useRouter()
  const { isAuthenticated, user, isLoading } = useAuth()

  useEffect(() => {
    if (!isLoading && isAuthenticated && user) {
      if (user.role === 'student') router.push('/student/dashboard')
      else if (user.role === 'leader') router.push('/leader/dashboard')
      else if (user.role === 'teacher') router.push('/teacher/dashboard')
      else if (user.role === 'admin') router.push('/admin/dashboard')
    }
  }, [isAuthenticated, user, isLoading, router])

  return (
    <div style={{ scrollBehavior: 'smooth' }}>
      <Navbar />
      <Hero />
      <StatsBar />
      <HowItWorks />
      <Features />
      <WhoIsItFor />
      <Testimonials />
      <Pricing />
      <LoginCards />
      <Footer />
    </div>
  )
}

export default function Home() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <LandingContent />
      </AuthProvider>
    </ThemeProvider>
  )
}
