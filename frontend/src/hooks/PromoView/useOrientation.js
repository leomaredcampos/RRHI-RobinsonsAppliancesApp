// useOrientation.js - Custom hook for screen orientation and size detection

import { useState, useEffect } from "react";

// Screen size constants
export const SCREEN_SIZES = {
  SMALL_PHONE: 'small-phone',
  REGULAR_PHONE: 'regular-phone',
  SMALL_TABLET: 'small-tablet',
  LARGE_TABLET: 'large-tablet'
};

export default function useOrientation() {
  const [isPortrait, setIsPortrait] = useState(window.innerHeight > window.innerWidth);
  const [screenSize, setScreenSize] = useState(getScreenSize());

  // Helper function to determine screen size category
  function getScreenSize() {
    const width = window.innerWidth;
    if (width < 380) return SCREEN_SIZES.SMALL_PHONE;
    if (width >= 380 && width < 600) return SCREEN_SIZES.REGULAR_PHONE;
    if (width >= 600 && width < 900) return SCREEN_SIZES.SMALL_TABLET;
    return SCREEN_SIZES.LARGE_TABLET;
  }

  // Helper function to get responsive values based on screen size
  const getResponsiveValue = (smallPhone, regularPhone, smallTablet, largeTablet) => {
    if (screenSize === SCREEN_SIZES.SMALL_PHONE) return smallPhone;
    if (screenSize === SCREEN_SIZES.REGULAR_PHONE) return regularPhone;
    if (screenSize === SCREEN_SIZES.SMALL_TABLET) return smallTablet;
    return largeTablet;
  };

  // Helper function to get responsive padding/margin based on orientation and screen size
  const getResponsiveSpacing = (portraitValues, landscapeValues) => {
    if (isPortrait) {
      return getResponsiveValue(
        portraitValues.smallPhone,
        portraitValues.regularPhone,
        portraitValues.smallTablet,
        portraitValues.largeTablet
      );
    } else {
      return landscapeValues;
    }
  };

  // Helper function to get responsive font size
  const getResponsiveFontSize = (type = 'normal') => {
    if (isPortrait) {
      if (type === 'label') {
        return getResponsiveValue('9px', '10px', '13px', '15px');
      } else if (type === 'header') {
        return getResponsiveValue('11px', '12px', '16px', '18px');
      } else {
        return getResponsiveValue('10px', '11px', '14px', '16px');
      }
    } else {
      if (type === 'label') return '10px';
      if (type === 'header') return '12px';
      return '11px';
    }
  };

  // Helper function to get responsive height for inputs/buttons
  const getResponsiveHeight = () => {
    if (isPortrait) {
      return getResponsiveValue('24px', '26px', '34px', '40px');
    } else {
      return '40px';
    }
  };

  // Helper function to get responsive select height
  const getSelectHeight = () => {
    if (isPortrait) {
      return getResponsiveValue('20px', '22px', '30px', '36px');
    }
    return '25px';
  };

  // Helper function to get responsive padding for cards
  const getCardPadding = () => {
    return getResponsiveValue('6px', '8px', '12px', '16px');
  };

  // Helper function to get responsive margin
  const getResponsiveMargin = () => {
    return getResponsiveValue('1px', '2px', '4px', '6px');
  };

  // Listen for orientation and resize changes
  useEffect(() => {
    const handleResize = () => {
      setIsPortrait(window.innerHeight > window.innerWidth);
      setScreenSize(getScreenSize());
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Expose all the values and helper functions
  return {
    // Core values
    isPortrait,
    screenSize,
    
    // Screen size constants (for reference)
    SCREEN_SIZES,
    
    // Helper functions
    getResponsiveValue,
    getResponsiveSpacing,
    getResponsiveFontSize,
    getResponsiveHeight,
    getSelectHeight,
    getCardPadding,
    getResponsiveMargin
  };
}