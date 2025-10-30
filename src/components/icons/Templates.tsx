
function Templates(props: React.SVGProps<SVGSVGElement>) {
  return (
 <svg
    xmlns="http://www.w3.org/2000/svg"
    width={16}
    height={16}
    fill="none"
    {...props}
  >
    <g fill="currentColor" clipPath="url(#a)">
      <path
        d="M0 4.222v7.556c0 .37.297.666.667.666.37 0 .666-.297.666-.666V4.222a.665.665 0 0 0-.666-.666.665.665 0 0 0-.667.666ZM2.667 2.89V13.11c0 .37.297.667.666.667.37 0 .667-.297.667-.667V2.89a.665.665 0 0 0-.667-.667.665.665 0 0 0-.666.667Z"
        opacity={0.4}
      />
      <path d="M5.333 2.667c0-.98.798-1.778 1.778-1.778h7.111c.98 0 1.778.797 1.778 1.778v10.666a1.78 1.78 0 0 1-1.778 1.778h-7.11a1.78 1.78 0 0 1-1.779-1.778V2.667Z" />
    </g>
    <defs>
      <clipPath id="a">
        <path fill="#fff" d="M0 0h16v16H0z" />
      </clipPath>
    </defs>
  </svg>
)
}

export default Templates