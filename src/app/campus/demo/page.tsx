import CampusDashboard from '../dashboard';
import {demoData} from '../../../lib/campus-dashboard';
import '../campus.css';
export const metadata={title:'Campus dashboard demo',robots:{index:false,follow:false}};
export default function Demo(){return <CampusDashboard initial={demoData('admin')}/>}
