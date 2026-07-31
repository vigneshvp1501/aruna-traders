import AppRoutes from "./routes/AppRoutes";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";
import { Toaster } from "react-hot-toast";
import { ErrorBoundary } from "./components/ErrorBoundary";

function App() {
    return (
        <ErrorBoundary>
            <AuthProvider>
                <WishlistProvider>
                    <CartProvider>
                        <AppRoutes />
                        <Toaster position="top-right" />
                    </CartProvider>
                </WishlistProvider>
            </AuthProvider>
        </ErrorBoundary>
    );
}

export default App;