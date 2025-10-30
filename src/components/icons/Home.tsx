
function Home(props: React.SVGProps<SVGSVGElement>) {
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
        d="M1.778 8.403C3.853 6.589 5.925 4.775 8 2.958l6.225 5.448.011 5.591c0 .614-.497 1.114-1.11 1.114h-2.237A1.11 1.11 0 0 1 9.778 14v-2.453a.888.888 0 0 0-.89-.889H7.112a.888.888 0 0 0-.889.89V14a1.11 1.11 0 0 1-1.11 1.111h-2.22A1.11 1.11 0 0 1 1.78 14l-.003-5.597Z"
        opacity={0.4}
      />
      <path d="M7.414 1.108a.895.895 0 0 1 1.172 0l7.111 6.223c.37.322.406.886.084 1.255a.891.891 0 0 1-1.256.083L8 2.96l-6.525 5.71A.889.889 0 1 1 .303 7.33l7.11-6.222Z" />
    </g>
    <defs>
      <clipPath id="a">
        <path fill="#fff" d="M0 0h16v16H0z" />
      </clipPath>
    </defs>
  </svg>
  )
}

export default Home