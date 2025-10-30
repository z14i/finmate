import {NextConfig} from 'next';
// import createNextIntlPlugin from 'next-intl/plugin';
const createNextIntlSplitPlugin = require('next-intl-split/plugin');
const withNextIntlSplitPlugin = createNextIntlSplitPlugin(
  './src/messages', // Path to your messages folder
);

const nextConfig: NextConfig = {
    images:{
        remotePatterns:[
            {
                protocol: 'https',
                hostname: 'tailark.com',
            }
        ]
    },
    async rewrites() {
        return [
            {
                source: '/api/:path*',
                destination: 'http://142.93.219.70:3000/api/:path*',
                has: [
                    {
                        type: 'header',
                        key: 'host',
                    },
                ],
            }
        ];
    }
};
module.exports = withNextIntlSplitPlugin(nextConfig);
// const withNextIntl = createNextIntlPlugin();
// export default withNextIntl(nextConfig);