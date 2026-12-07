import type {MetadataRoute} from 'next';
export default function robots():MetadataRoute.Robots{return {rules:{userAgent:'*',allow:'/',disallow:'/api/'},sitemap:'https://campuspilot-ai-ten.vercel.app/sitemap.xml'}}
