import { Outlet } from "react-router-dom";
import Header from "../components/Header";
import CartSidebar from "../components/CartSidebar";

export default function CustomerLayout() {
    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <Header />
            <main className="flex-1 w-full bg-gray-50 flex flex-col">
                <Outlet />
            </main>
            <CartSidebar />
        </div>
    );
}
