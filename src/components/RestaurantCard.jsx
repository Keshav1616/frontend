// src/components/RestaurantCard.jsx
import { useNavigate } from "react-router-dom";
import { useApp } from "../hooks/useApp";

export default function RestaurantCard({
  restaurant,
  onClick,        // Home se aa raha onClick (login guard ke saath)
  className = "",
}) {
  const navigate = useNavigate();
  const app = useApp();

  // id normalise
  const id = restaurant.id || restaurant.restaurantId || restaurant._id;

  const isFavorite = app.favorites?.some((f) => f.id === id);

  const handleCardClick = () => {
    // Agar parent ne onClick diya hai (Home.jsx se), use hi chalao
    if (onClick) {
      onClick();
      return;
    }

    // Fallback: yahan bhi login check rakh deta hu
    if (!app.isLoggedIn) {
      if (window.showAuthModal) {
        window.showAuthModal("login");
      } else {
        alert("Please login / signup first!");
      }
      return;
    }

    navigate(`/restaurant/${id}`);
  };

  const handleToggleFavorite = (e) => {
    e.stopPropagation();
    e.preventDefault();

    app.toggleFavorite({
      ...restaurant,
      id, // ensure id set
    });
  };

  const rating = restaurant.rating ?? 4.2;
  const costForTwo = restaurant.costfortwo ?? restaurant.cost_for_two ?? 299;
  const deliveryText =
    restaurant.deliverytime?.text ||
    restaurant.delivery_time?.text ||
    restaurant.deliverytime ||
    restaurant.delivery_time ||
    "30-40 mins";

  return (
    <div
      onClick={handleCardClick}
      className={
        className +
        " group bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden hover:border-emerald-500 hover:shadow-emerald-500/40 hover:shadow-xl transition-all cursor-pointer"
      }
    >
      {/* Image section */}
      <div className="relative h-40 w-full overflow-hidden">
        <img
          src={
            restaurant.bannerimage ||
            restaurant.image ||
            "https://via.placeholder.com/400x200?text=Restaurant"
          }
          alt={restaurant.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            e.target.src =
              "https://via.placeholder.com/400x200?text=Restaurant";
          }}
        />

        {/* Favourite heart */}
        <button
          onClick={handleToggleFavorite}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/70 flex items-center justify-center text-sm shadow-lg hover:bg-black/90"
        >
          <span className={isFavorite ? "text-red-400" : "text-slate-300"}>
            {isFavorite ? "♥" : "♡"}
          </span>
        </button>
      </div>

      {/* Content */}
      <div className="p-4 space-y-2">
        <h3 className="font-bold text-lg text-slate-100 line-clamp-1">
          {restaurant.name}
        </h3>

        {/* Rating + delivery + cost */}
        <div className="flex items-center justify-between text-xs">
          <span className="px-2 py-0.5 rounded-md bg-emerald-500 text-black font-semibold flex items-center gap-1">
            ⭐ {rating}
          </span>
          <span className="text-slate-400">{deliveryText}</span>
          <span className="text-slate-400">
            ₹{costForTwo?.toLocaleString?.("en-IN", { maximumFractionDigits: 0 }) || costForTwo}{" "}
            for two
          </span>
        </div>

        {/* Cuisines */}
        <div className="text-[11px] text-slate-500 line-clamp-1">
          {Array.isArray(restaurant.cuisines)
            ? restaurant.cuisines.join(", ")
            : restaurant.cuisines}
        </div>

        {/* Hover hint */}
        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 text-xs text-emerald-400 mt-1">
          <span>Order Now</span>
          <span className="w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
        </div>
      </div>
    </div>
  );
}
