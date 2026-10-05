import { Link } from "react-router-dom";
import PageBanner from "../components/PageBanner";

export default function NotFound() {
  return (
    <>
      <PageBanner title="Page Not Found" />
      <section className="section">
        <div className="container">
          <p>That page does not exist or has moved.</p>
          <Link to="/" className="btn">
            Back to home
          </Link>
        </div>
      </section>
    </>
  );
}
