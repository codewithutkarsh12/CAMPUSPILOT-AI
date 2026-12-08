import type {Metadata} from 'next';
import './globals.css';
import './design-v6.css';
const origin='https://campuspilot-ai-ten.vercel.app';
export const metadata:Metadata={metadataBase:new URL(origin),title:{default:'CampusPilot AI — Your semester, in your control',template:'%s | CampusPilot AI'},description:'Know your attendance risk, simulate decisions and organize study time with CampusPilot AI.',alternates:{canonical:'/'},openGraph:{type:'website',siteName:'CampusPilot AI',title:'Your semester, in your control.',description:'Track attendance, compare missed-class scenarios, and create a study plan.',url:origin},twitter:{card:'summary_large_image'}};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
