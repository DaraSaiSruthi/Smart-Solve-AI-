import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

const Layout = () => {
    return (
        <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
            <Sidebar />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', marginLeft: 'var(--sidebar-width)' }}>
                <Header />
                <main style={{ flex: 1, overflowY: 'auto', padding: '24px', backgroundColor: 'var(--bg-white)' }}>
                    {/* Main content background is usually white or gray. 
                Task description says "Main Content Area... White background" but usually dashboard backgrounds are gray 
                to make white cards pop. The description says "Light gray card backgrounds"??
                Wait: "rounded corners everywhere... Light gray card backgrounds".
                "Main Content Area... White background".
                If cards are light gray, then background must be white?
                Or background is white and cards are gray.
                Let's follow: "Main Content Area - White background".
                "Rounded corners everywhere... Light gray card backgrounds".
                So white page, gray cards.
             */}
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default Layout;
