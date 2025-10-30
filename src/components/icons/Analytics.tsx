
function Analytics(props: React.SVGProps<SVGSVGElement>) {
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
            d="M.889 8.444a6.667 6.667 0 0 1 5.75-6.602.42.42 0 0 1 .472.427v6.62l4.347 4.347a.419.419 0 0 1-.041.642A6.667 6.667 0 0 1 .889 8.445Z"
            opacity={0.4}
        />
        <path d="M14.65 7.556H8.444V1.35c0-.25.195-.461.445-.461A6.223 6.223 0 0 1 15.11 7.11c0 .25-.211.445-.461.445Zm.861 1.333c.259 0 .461.217.428.472a6.644 6.644 0 0 1-2.053 3.953.422.422 0 0 1-.589-.02L8.89 8.89h6.622Z" />
        </g>
        <defs>
        <clipPath id="a">
            <path fill="#fff" d="M0 0h16v16H0z" />
        </clipPath>
        </defs>
    </svg>  
    )
}

export default Analytics