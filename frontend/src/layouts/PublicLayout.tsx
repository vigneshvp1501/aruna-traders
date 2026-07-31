import { Outlet } from "react-router-dom";
import Header from "../components/Header";
import CartSidebar from "../components/CartSidebar";

export default function PublicLayout() {
    return (
        <div className="min-h-screen bg-slate-100">
            <Header />

            <main>
                <Outlet />
            </main>

            {/* Footer */}
            <CartSidebar />
        </div>
    );
}