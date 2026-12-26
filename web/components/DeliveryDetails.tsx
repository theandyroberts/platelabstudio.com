import type { CatalogPlate as Plate } from "@/lib/catalogPreview";
import {PlateActions} from "./PlateActions";

export function DeliveryDetails({ plate }: { plate: Plate }) {
  const minutes = plate.media.durationSec / 60;
  return (
    <div className="side-card price">
      <h2>License this plate</h2>
      <span className="mono block-label">Single-production · worldwide</span>
      <div className="price-rows">
        <div className="row">
          <span>Runtime</span>
          <span>
            {minutes < 1
              ? `${Math.round(plate.media.durationSec)}s`
              : `${minutes.toFixed(2)} min`}
          </span>
        </div>
        <div className="row">
          <span>{plate.composite ? "Finishing / master delivery" : "Stitched 360×180 master"}</span>
          <span>{plate.composite ? "confirm delivery scope" : "included"}</span>
        </div>
        <div className="row">
          <span>{plate.composite ? "Camera originals" : "9× R3D camera originals"}</span>
          <span>on request</span>
        </div>
        <div className="row">
          <span>GPS / IMU telemetry files</span>
          <span>{plate.imu.collected ? "included" : "availability pending"}</span>
        </div>
      </div>
      <div className="cta-stack">
        <PlateActions sku={plate.sku} resumeAction={false}/>
      </div>
      <p className="custom-note">
        Each plate is delivered{" "}
        <a href={`mailto:plates@theplatelab.com?subject=Custom delivery ${plate.sku}`}>
          custom built for your target stage
        </a>{" "}
        — re-projected, re-graded, and tiled to your stage geometry.
      </p>
    </div>
  );
}
