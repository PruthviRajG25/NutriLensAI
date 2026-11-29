import desktopLogoDark from '../../assets/nutrilens-logo-desktop-dark.png'
import desktopLogoLight from '../../assets/nutrilens-logo-desktop.png'
import mobileLogoDark from '../../assets/nutrilens-logo-mobile-dark.png'
import mobileLogoLight from '../../assets/nutrilens-logo-mobile.png'
import { useTheme } from '../../hooks/useTheme'
import { cn } from '../../utils/cn'

interface BrandLogoProps {
  desktopClassName?: string
  mobileClassName?: string
  forceDark?: boolean
}

export function BrandLogo({
  desktopClassName = 'h-14 w-auto object-contain',
  mobileClassName = 'h-14 w-auto object-contain',
  forceDark = false,
}: BrandLogoProps) {
  const { theme } = useTheme()
  const useDark = forceDark || theme === 'dark'

  return (
    <>
      <img
        src={useDark ? desktopLogoDark : desktopLogoLight}
        alt="NutriLens AI — Smart Nutrition System"
        className={cn('hidden sm:block', desktopClassName)}
      />
      <img
        src={useDark ? mobileLogoDark : mobileLogoLight}
        alt="NutriLens AI — Smart Nutrition System"
        className={cn('block sm:hidden', mobileClassName)}
      />
    </>
  )
}
