import desktopLogo from '../../assets/nutrilens-logo-desktop.png'
import mobileLogo from '../../assets/nutrilens-logo-mobile.png'
import { cn } from '../../utils/cn'

interface BrandLogoProps {
  desktopClassName?: string
  mobileClassName?: string
}

export function BrandLogo({
  desktopClassName = 'h-10 w-auto object-contain',
  mobileClassName = 'h-10 w-auto object-contain',
}: BrandLogoProps) {
  return (
    <>
      <img
        src={desktopLogo}
        alt="NutriLens AI — Smart Nutrition System"
        className={cn('hidden sm:block', desktopClassName)}
      />
      <img
        src={mobileLogo}
        alt="NutriLens AI — Smart Nutrition System"
        className={cn('block sm:hidden', mobileClassName)}
      />
    </>
  )
}
