"use client";

import { useCallback, useState } from "react";
import Cropper, { type Area, type Point } from "react-easy-crop";
import "react-easy-crop/react-easy-crop.css";

interface ImageCropperProps {
  imageSrc: string;
  aspect: number;
  onCropComplete: (areaPixels: Area) => void;
}

export function ImageCropper({
  imageSrc,
  aspect,
  onCropComplete,
}: ImageCropperProps) {
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState<number>(1);

  const handleCropComplete = useCallback(
    (_croppedArea: Area, croppedAreaPixels: Area) => {
      onCropComplete(croppedAreaPixels);
    },
    [onCropComplete]
  );

  return (
    <div className="space-y-2.5">
      <div className="relative h-64 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-900 sm:h-72">
        <Cropper
          image={imageSrc}
          crop={crop}
          zoom={zoom}
          aspect={aspect > 0 ? aspect : 1}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={handleCropComplete}
          showGrid
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
        <label className="flex flex-1 items-center gap-3 text-xs font-medium text-slate-700">
          <span className="shrink-0">Zoom</span>
          <input
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer accent-[#1D4ED8]"
          />
          <span className="w-10 text-right font-mono text-slate-600">
            {zoom.toFixed(1)}×
          </span>
        </label>

        <button
          type="button"
          onClick={() => {
            setCrop({ x: 0, y: 0 });
            setZoom(1);
          }}
          className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
        >
          Reset View
        </button>
      </div>
    </div>
  );
}
