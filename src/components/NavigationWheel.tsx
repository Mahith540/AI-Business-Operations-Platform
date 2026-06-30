'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { NavigationItem, NAVIGATION_ITEMS } from '../lib/navigationConfig';
import { ChevronRight } from 'lucide-react';

interface NavigationWheelProps {
  currentView: string;
  onViewChange: (viewKey: string) => void;
}

export default function NavigationWheel({ currentView, onViewChange }: NavigationWheelProps) {
  // Find initial active index of the parent menu item
  const getParentIndex = (viewKey: string): number => {
    const mainIndex = NAVIGATION_ITEMS.findIndex(item => item.key === viewKey);
    if (mainIndex !== -1) return mainIndex;

    // Check if it is a child
    const childParentIndex = NAVIGATION_ITEMS.findIndex(item => 
      item.children?.some(child => child.key === viewKey)
    );
    return childParentIndex !== -1 ? childParentIndex : 0;
  };

  const [activeIndex, setActiveIndex] = useState<number>(getParentIndex(currentView));
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const touchStartY = useRef<number | null>(null);

  // Synchronize activeIndex when external view changes
  useEffect(() => {
    setActiveIndex(getParentIndex(currentView));
  }, [currentView]);

  // Handle snapping rotation
  const handleScroll = (deltaY: number) => {
    setActiveIndex(prev => {
      let next = prev + (deltaY > 0 ? 1 : -1);
      if (next < 0) next = 0;
      if (next >= NAVIGATION_ITEMS.length) next = NAVIGATION_ITEMS.length - 1;
      return next;
    });
  };

  // Wheel listener
  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    if (scrollTimeoutRef.current) return;
    handleScroll(e.deltaY);
    // Throttle scrolling to prevent jumping multiple items rapidly
    scrollTimeoutRef.current = setTimeout(() => {
      scrollTimeoutRef.current = null;
    }, 150);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex(prev => Math.min(NAVIGATION_ITEMS.length - 1, prev + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex(prev => Math.max(0, prev - 1));
      } else if (e.key === 'Enter') {
        const item = NAVIGATION_ITEMS[activeIndex];
        if (item) {
          onViewChange(item.key);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, onViewChange]);

  const activeItem = NAVIGATION_ITEMS[activeIndex];

  // Circle layout configuration
  const R = 280; // Radius
  const spacingAngle = 0.26; // Radians separation (~15 degrees)

  return (
    <div 
      ref={containerRef}
      className="nav-wheel-container"
      onWheel={onWheel}
      style={{
        position: 'fixed',
        left: 0,
        top: 0,
        width: '300px',
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        zIndex: 50,
        pointerEvents: 'none'
      }}
    >
      {/* Scroll wheel active area */}
      <div 
        style={{
          position: 'absolute',
          left: '-140px',
          width: '320px',
          height: '500px',
          borderRadius: '50%',
          pointerEvents: 'auto',
          cursor: 'grab'
        }}
      />

      {/* Radial Wheel Arc */}
      <div style={{ position: 'relative', width: '100%', height: '100%', pointerEvents: 'none' }}>
        {NAVIGATION_ITEMS.map((item, index) => {
          const distance = index - activeIndex;
          const angle = distance * spacingAngle;
          
          // Math layout: Curve around circular arc
          const x = R * Math.cos(angle) - R + 130; 
          const y = R * Math.sin(angle);
          
          // Fade/Scale/Blur logic based on distance
          const absDist = Math.abs(distance);
          const opacity = Math.max(0.1, 1 - absDist * 0.22);
          const scale = Math.max(0.65, 1 - absDist * 0.08);
          const blur = Math.min(3, absDist * 0.8);
          const isSelected = absDist === 0;

          // Only render visible items
          if (absDist > 5) return null;

          return (
            <motion.div
              key={item.key}
              onClick={() => {
                setActiveIndex(index);
                onViewChange(item.key);
              }}
              animate={{
                x,
                y: `calc(50vh + ${y}px - 20px)`,
                scale,
                opacity,
                filter: `blur(${blur}px)`
              }}
              transition={{
                type: 'spring',
                stiffness: 110,
                damping: 18,
                mass: 0.8
              }}
              style={{
                position: 'absolute',
                left: 0,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                pointerEvents: 'auto',
                userSelect: 'none',
                fontFamily: 'Outfit, Inter, sans-serif'
              }}
            >
              {/* Highlight dash */}
              <motion.div 
                animate={{
                  width: isSelected ? '18px' : '0px',
                  opacity: isSelected ? 1 : 0
                }}
                style={{
                  height: '2px',
                  background: '#ffffff',
                  borderRadius: '1px'
                }}
              />
              
              <span 
                style={{
                  fontSize: isSelected ? '1.05rem' : '0.875rem',
                  fontWeight: isSelected ? 600 : 400,
                  color: isSelected ? '#ffffff' : '#a1a1a6',
                  transition: 'color 0.2s ease',
                  letterSpacing: '0.02em',
                  whiteSpace: 'nowrap'
                }}
              >
                {item.label}
              </span>

              {item.children && isSelected && (
                <ChevronRight size={14} style={{ color: '#a1a1a6' }} />
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Floating Expandable Child Navigation Panel */}
      <AnimatePresence>
        {activeItem?.children && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            style={{
              position: 'absolute',
              left: '180px',
              top: '50%',
              transform: 'translateY(-50%)',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              padding: '12px',
              borderRadius: '12px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              background: 'rgba(0, 0, 0, 0.85)',
              backdropFilter: 'blur(16px)',
              pointerEvents: 'auto',
              minWidth: '140px',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)'
            }}
          >
            <div 
              style={{
                fontSize: '0.6875rem',
                fontWeight: 600,
                color: '#636366',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: '4px',
                paddingLeft: '6px'
              }}
            >
              Subpages
            </div>
            {activeItem.children.map(child => {
              const isChildSelected = currentView === child.key;
              return (
                <button
                  key={child.key}
                  onClick={() => onViewChange(child.key)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '6px 8px',
                    borderRadius: '6px',
                    background: isChildSelected ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
                    border: 'none',
                    color: isChildSelected ? '#ffffff' : '#8e8e93',
                    textAlign: 'left',
                    fontSize: '0.78rem',
                    fontWeight: isChildSelected ? 500 : 400,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                  onMouseEnter={(e) => {
                    if (!isChildSelected) e.currentTarget.style.color = '#ffffff';
                  }}
                  onMouseLeave={(e) => {
                    if (!isChildSelected) e.currentTarget.style.color = '#8e8e93';
                  }}
                >
                  {child.label}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
