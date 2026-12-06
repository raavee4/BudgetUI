import { Link } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../app/store/hooks";
import { logout, selectIsAuthenticated } from "../../features/auth/authSlice";
import { useNavigate } from "react-router-dom";
import { logoutUser } from "../../app/api/authApi";
const Navbar = () => {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const handleLogout = async () => {
    try {
      await logoutUser();
    } finally {
      dispatch(logout());
      navigate("/login");
    }
  };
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
            <button onClick={handleLogout}>Logout</button>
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
