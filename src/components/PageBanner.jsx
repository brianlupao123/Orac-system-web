import Breadcrumbs from "./Breadcrumbs";
import { IMG } from "../data/content";

// Banner at the top of every inner page: a photo with the page title over it.
export default function PageBanner({ title, subtitle, image = IMG.projectOSP004 }) {
  return (
    <>
      <div className="page-banner" style={{ backgroundImage: `url("${image}")` }}>
        <div className="container">
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>
      <Breadcrumbs current={title} />
    </>
  );
}
