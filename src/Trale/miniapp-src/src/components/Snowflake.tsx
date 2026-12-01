import React from 'react'

/** Снежинка заморозки серии — тот же рисунок, что у приза «Заморозка» в подарке дня, без кружка. */
export function Snowflake({ size = 14, color = '#1B5FB0' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <path d="M12 3 V21 M4.200 7.500 L19.800 16.500 M4.200 16.500 L19.800 7.500" stroke={color} strokeWidth="2.200" strokeLinecap="round" />
      <path d="M9.500 4.500 L12 7 L14.500 4.500 M9.500 19.500 L12 17 L14.500 19.500" stroke={color} strokeWidth="1.800" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default Snowflake
