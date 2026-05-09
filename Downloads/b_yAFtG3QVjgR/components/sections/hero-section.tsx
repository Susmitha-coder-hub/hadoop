"use client"

import { useRef } from "react"
import { motion, useScroll, useTransform } from "framer-motion"
import { TypeAnimation } from "react-type-animation"
import { ArrowDown, Download, Mail, Github, Linkedin, Code2 } from "lucide-react"
import { GlowButton } from "@/components/glow-button"
import { socialLinks } from "@/data/projects"
import Image from "next/image"

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null)

  // Parallax scroll tracking
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  })

  // Parallax transforms: orbs move at different rates than content
  const parallaxY1 = useTransform(scrollYProgress, [0, 1], ["0%", "-40%"])
  const parallaxY2 = useTransform(scrollYProgress, [0, 1], ["0%", "-25%"])
  const parallaxY3 = useTransform(scrollYProgress, [0, 1], ["0%", "30%"])

  const scrollToProjects = () => {
    const element = document.getElementById("projects")
    if (element) {
      element.scrollIntoView({ behavior: "smooth" })
    }
  }

  const scrollToContact = () => {
    const element = document.getElementById("contact")
    if (element) {
      element.scrollIntoView({ behavior: "smooth" })
    }
  }

  return (
    <section ref={sectionRef} id="home" className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Parallax gradient orbs — move at different speeds for depth effect */}
      <motion.div
        style={{ y: parallaxY1 }}
        className="absolute top-1/4 -left-32 w-96 h-96 bg-primary/20 rounded-full blur-[128px] animate-pulse pointer-events-none"
      />
      <motion.div
        style={{ y: parallaxY2 }}
        className="absolute bottom-1/4 -right-32 w-96 h-96 bg-accent/20 rounded-full blur-[128px] animate-pulse pointer-events-none"
        // animationDelay is handled by motion.div so we keep style separate
      />
      {/* Extra parallax layer: subtle star/glow in middle-right — moves slowest */}
      <motion.div
        style={{ y: parallaxY3 }}
        className="absolute top-1/2 right-1/4 w-64 h-64 bg-primary/10 rounded-full blur-[100px] pointer-events-none"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 py-20 grid lg:grid-cols-2 gap-12 items-center">
        {/* Left side - Content */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center lg:text-left"
        >
          {/* Pre-heading */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mb-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20"
          >
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-sm text-primary">Available for opportunities</span>
          </motion.div>

          {/* Name */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-3xl md:text-4xl font-bold text-foreground mb-2"
          >
            Nandhigramam Lakshmi Susmitha
          </motion.h1>

          {/* Main heading */}
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6"
          >
            <span className="text-foreground">I Build </span>
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Scalable Backend Systems
            </span>
          </motion.h2>

          {/* Typing animation */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="h-8 mb-6"
          >
            <span className="text-xl text-muted-foreground">
              <TypeAnimation
                sequence={[
                  "Backend Engineer",
                  2000,
                  "Software Developer",
                  2000,
                  "Distributed Systems Builder",
                  2000,
                  "API Architect",
                  2000,
                  "Problem Solver",
                  2000,
                ]}
                wrapper="span"
                speed={50}
                repeat={Infinity}
                cursor={true}
                className="text-primary"
              />
            </span>
          </motion.div>

          {/* Subtext */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto lg:mx-0 leading-relaxed"
          >
            Computer Science undergraduate focused on backend engineering, distributed systems, 
            scalable APIs, and high-performance applications.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="flex flex-wrap gap-4 justify-center lg:justify-start mb-8"
          >
            <GlowButton variant="primary" onClick={scrollToProjects}>
              View Projects
              <ArrowDown className="w-4 h-4" />
            </GlowButton>
            <GlowButton variant="outline" href="/resume.pdf" download="Susmitha_Resume.pdf">
              <Download className="w-4 h-4" />
              Download Resume
            </GlowButton>
            <GlowButton variant="secondary" onClick={scrollToContact}>
              <Mail className="w-4 h-4" />
              Contact Me
            </GlowButton>
          </motion.div>

          {/* Social Links */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="flex gap-4 justify-center lg:justify-start"
          >
            {[
              { icon: Github, href: socialLinks.github, label: "GitHub" },
              { icon: Linkedin, href: socialLinks.linkedin, label: "LinkedIn" },
              { icon: Code2, href: socialLinks.leetcode, label: "LeetCode" },
            ].map(({ icon: Icon, href, label }) => (
              <motion.a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                whileHover={{ scale: 1.1, y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="p-3 rounded-lg bg-secondary/50 text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
              >
                <Icon className="w-5 h-5" />
              </motion.a>
            ))}
          </motion.div>
        </motion.div>

        {/* Right side - Profile Image */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="relative hidden lg:flex items-center justify-center"
        >
          {/* Profile image container with decorative elements */}
          <div className="relative">
            {/* Outer glow ring */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="absolute -inset-4 rounded-full border-2 border-dashed border-primary/30"
            />
            
            {/* Inner glow ring */}
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
              className="absolute -inset-8 rounded-full border border-accent/20"
            />

            {/* Gradient background glow */}
            <div className="absolute -inset-4 bg-gradient-to-br from-primary/20 via-transparent to-accent/20 rounded-full blur-2xl" />

            {/* Profile image */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300 }}
              className="relative w-72 h-72 md:w-80 md:h-80 rounded-full overflow-hidden border-4 border-primary/50 shadow-[0_0_40px_rgba(34,211,238,0.3)]"
            >
              <Image
                src="/images/profile.jpeg"
                alt="Nandhigramam Lakshmi Susmitha"
                fill
                className="object-cover object-top"
                priority
              />
            </motion.div>

            {/* Floating accent dots - using fixed positions to avoid hydration mismatch */}
            {[
              { top: "2.5%", left: "97.5%" },
              { top: "50%", left: "102.5%" },
              { top: "97.5%", left: "97.5%" },
              { top: "97.5%", left: "2.5%" },
              { top: "50%", left: "-2.5%" },
              { top: "2.5%", left: "2.5%" },
            ].map((pos, i) => (
              <motion.div
                key={i}
                className="absolute w-3 h-3 rounded-full bg-primary/80"
                style={{
                  top: pos.top,
                  left: pos.left,
                }}
                animate={{
                  scale: [1, 1.3, 1],
                  opacity: [0.6, 1, 0.6],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  delay: i * 0.3,
                }}
              />
            ))}
          </div>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="flex flex-col items-center gap-2 text-muted-foreground"
        >
          <span className="text-xs tracking-widest uppercase">Scroll</span>
          <ArrowDown className="w-4 h-4" />
        </motion.div>
      </motion.div>
    </section>
  )
}
