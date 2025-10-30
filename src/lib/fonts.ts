import {Alexandria, Geist} from "next/font/google";


export const alexandriaFont = Alexandria({
    subsets: ['latin'],
    style: 'normal',
    weight:["400", "500", "600", "700"],
    variable: "--font-alexandria",
});


export const giestFont = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
    weight:["400", "500", "600", "700"],
    style: 'normal',
});