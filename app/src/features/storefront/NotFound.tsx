import { Link } from "react-router-dom";
import { buttonClass } from "../../components/ui/Button";

export function NotFound() {
  return (
    <div className="mx-auto max-w-[1160px] px-5 py-24 text-center">
      <div className="text-sm font-bold tracking-widest text-accent-ink">404</div>
      <h1 className="mt-2 text-3xl">Page not found</h1>
      <p className="mt-2 text-muted">The page you're looking for doesn't exist in this demo.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2.5">
        <Link to="/" className={buttonClass("primary")}>Back to storefront</Link>
        <Link to="/shop" className={buttonClass()}>Browse batteries</Link>
      </div>
    </div>
  );
}
