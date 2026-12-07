import type {Metadata} from 'next';
import './globals.css';
export const metadata:Metadata={title:'CampusPilot AI | Academic command center',description:'Know your attendance risk, simulate decisions and organize study time.'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
