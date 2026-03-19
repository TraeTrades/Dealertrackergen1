import { useLocation } from "wouter";

export function BottomNavigation() {
  const [location, setLocation] = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border">
      <div className="flex max-w-none mx-auto">
        <button 
          className={`nav-item flex-1 py-4 lg:py-6 px-6 lg:px-8 text-center transition-all duration-300 ${
            location === "/make-ready" || location === "/" ? "active text-white" : "text-muted-foreground hover:text-foreground"
          }`}
          onClick={() => setLocation("/make-ready")}
        >
          <i className="fas fa-clipboard-check text-xl lg:text-2xl xl:text-3xl mb-1 block"></i>
          <span className="text-xs lg:text-sm xl:text-base font-medium">Make Ready</span>
        </button>
        <button 
          className={`nav-item flex-1 py-4 lg:py-6 px-6 lg:px-8 text-center transition-all duration-300 ${
            location === "/service" ? "active text-white" : "text-muted-foreground hover:text-foreground"
          }`}
          onClick={() => setLocation("/service")}
        >
          <i className="fas fa-wrench text-xl lg:text-2xl xl:text-3xl mb-1 block"></i>
          <span className="text-xs lg:text-sm xl:text-base font-medium">Service</span>
        </button>
      </div>
    </nav>
  );
}
