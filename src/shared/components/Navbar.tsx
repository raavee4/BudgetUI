import { Link } from "react-router-dom";
import { useAppSelector } from "../../app/store/hooks";
import { selectIsAuthenticated } from "../../features/auth/authSlice";

const Navbar = () => {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  return (
    <div className="flex flex-row bg-(--color-brand-green) h-12">
      <nav className="flex justify-between items-center w-full text-lg">
        <div className="ml-4">
          <Link to="#" className="text-[#f06292]">
            Features
          </Link>
        </div>
        {isAuthenticated ? (
          <div className="flex gap-4 mr-4">
            <Link to="/dashboard">Dashboard</Link>
            <a>Logout</a>
          </div>
        ) : (
          <div className="flex gap-4 mr-4">
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </div>
        )}
      </nav>
    </div>
  );
};

export default Navbar;
